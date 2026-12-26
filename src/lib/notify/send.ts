// Sends notifications: Telegram through the company's bot, e-mail through the company's Microsoft 365 mailbox
// (Microsoft Graph, over HTTPS: hosting providers often block mail ports). Never throws: what it reports is
// already saved, and every attempt is written into notify_log for the owner's page.
import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { getSecret } from "@/lib/admin/secrets";
import { notifySettings } from "@/lib/admin/settings";
import { EVENTS, isEmail, type NotifyEvent, type NotifySettings, type Recipient } from "./types";

// A relay abroad can stand in for api.telegram.org where it is blocked (TELEGRAM_API_BASE).
const TG = process.env.TELEGRAM_API_BASE?.replace(/\/$/, "") || "https://api.telegram.org";
type Sent = { ok: true } | { ok: false; error: string };

/** Telegram's answers, in words a manager can act on. */
function tgError(status: number, description = ""): string {
  const d = description.toLowerCase();
  if (status === 401 || status === 404) return "Telegram не принял токен бота: проверьте его в @BotFather.";
  if (d.includes("chat not found")) return "Бот не видит этот чат: добавьте бота в группу или попросите человека написать боту /start.";
  if (d.includes("blocked")) return "Человек заблокировал бота.";
  if (d.includes("kicked") || d.includes("not a member")) return "Бота удалили из этой группы или канала.";
  if (d.includes("not enough rights") || d.includes("have no rights")) return "У бота нет права писать в этот чат: в канале его нужно сделать администратором.";
  if (d.includes("upgraded to a supergroup")) return "Группа стала супергруппой и сменила номер: найдите чат заново.";
  if (status === 429) return "Telegram просит подождать: слишком много сообщений.";
  return `Telegram ответил ошибкой ${status}${description ? `: ${description}` : ""}.`;
}

async function tgCall<T>(token: string, method: string, body: Record<string, unknown> = {}): Promise<{ ok: true; result: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${TG}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
    if (!res.ok || !data.ok) return { ok: false, error: tgError(res.status, data.description) };
    return { ok: true, result: data.result as T };
  } catch {
    return { ok: false, error: "Telegram не ответил: нет связи с api.telegram.org." };
  }
}

export async function telegramBot(token: string) {
  const r = await tgCall<{ username: string; first_name: string }>(token, "getMe");
  return r.ok ? { ok: true as const, username: r.result.username, name: r.result.first_name } : r;
}

export interface FoundChat { id: string; title: string; kind: string }

/** Chats that wrote to the bot or added it in the last 24 hours (Telegram keeps updates that long). */
export async function telegramChats(token: string): Promise<{ ok: true; chats: FoundChat[] } | { ok: false; error: string }> {
  type Chat = { id: number; type: string; title?: string; first_name?: string; last_name?: string; username?: string };
  type Update = Record<string, { chat?: Chat } | undefined>;
  const r = await tgCall<Update[]>(token, "getUpdates", { limit: 100, allowed_updates: ["message", "channel_post", "my_chat_member"] });
  if (!r.ok) return r.error.includes("409") ? { ok: false, error: "У бота настроен вебхук другой программы: она забирает сообщения раньше нас." } : r;
  const kinds: Record<string, string> = { private: "Человек", group: "Группа", supergroup: "Группа", channel: "Канал" };
  const seen = new Map<string, FoundChat>();
  for (const u of r.result) {
    for (const part of Object.values(u)) {
      const c = part && typeof part === "object" ? part.chat : undefined;
      if (!c) continue;
      const title = c.title ?? ([c.first_name, c.last_name].filter(Boolean).join(" ") || (c.username ? `@${c.username}` : String(c.id)));
      seen.set(String(c.id), { id: String(c.id), title: title.slice(0, 80), kind: kinds[c.type] ?? c.type });
    }
  }
  return { ok: true, chats: [...seen.values()].reverse() };
}

async function sendTelegram(token: string, chat: string, text: string): Promise<Sent> {
  const r = await tgCall(token, "sendMessage", { chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: true });
  return r.ok ? { ok: true } : r;
}

/** Mail settings with the hosting's variables as a fallback. */
function mailConfig(s: NotifySettings["mail"]) {
  return {
    tenant: s.tenant || process.env.M365_TENANT_ID || "",
    clientId: s.clientId || process.env.M365_CLIENT_ID || "",
    from: s.from || process.env.M365_FROM || "",
  };
}

function msError(text: string, status: number): string {
  if (/AADSTS7000215|AADSTS7000222|invalid_client/i.test(text)) return "Microsoft не принял секрет приложения: он неверный или истёк. Создайте новый в Entra.";
  if (/AADSTS700016/i.test(text)) return "Приложение с таким Client ID не найдено в этой организации Microsoft 365.";
  if (/AADSTS90002|AADSTS900023/i.test(text)) return "Организация (Tenant ID) не найдена.";
  if (/ErrorAccessDenied|Access is denied|Authorization_RequestDenied/i.test(text)) return "У приложения нет права Mail.Send на этот ящик, или права ещё не одобрены администратором.";
  if (/ErrorInvalidUser|ResourceNotFound|MailboxNotEnabledForRESTAPI|not found/i.test(text)) return "Ящик отправителя не найден в Microsoft 365.";
  if (/ErrorInvalidRecipients/i.test(text)) return "Адрес получателя неверный.";
  return `Microsoft ответил ошибкой ${status}.`;
}

const tokens = new Map<string, { token: string; until: number }>();

async function graphToken(tenant: string, clientId: string, secret: string): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const key = `${tenant}|${clientId}|${createHash("sha256").update(secret).digest("hex")}`;
  const cached = tokens.get(key);
  if (cached && cached.until > Date.now()) return { ok: true, token: cached.token };
  try {
    const res = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, client_secret: secret, scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials" }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) return { ok: false, error: msError(text, res.status) };
    const data = JSON.parse(text) as { access_token: string; expires_in: number };
    tokens.set(key, { token: data.access_token, until: Date.now() + (data.expires_in - 120) * 1000 });
    return { ok: true, token: data.access_token };
  } catch {
    return { ok: false, error: "Microsoft не ответил: нет связи с login.microsoftonline.com." };
  }
}

/** Checks the mailbox settings without sending anything: Microsoft gives a token only for a right ID and secret. */
export async function checkMail(): Promise<Sent> {
  const s = await notifySettings();
  const { tenant, clientId, from } = mailConfig(s.mail);
  const secret = await getSecret("m365_secret");
  if (!tenant || !clientId || !from || !secret) return { ok: false, error: "Почта не настроена: нужны Tenant ID, Client ID, ящик отправителя и секрет." };
  const t = await graphToken(tenant, clientId, secret);
  return t.ok ? { ok: true } : t;
}

async function sendEmail(mail: NotifySettings["mail"], to: string, subject: string, text: string): Promise<Sent> {
  const { tenant, clientId, from } = mailConfig(mail);
  const secret = await getSecret("m365_secret");
  if (!tenant || !clientId || !from || !secret) return { ok: false, error: "Почта не настроена: блок «Почта» на странице уведомлений." };
  const t = await graphToken(tenant, clientId, secret);
  if (!t.ok) return t;
  try {
    const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${t.token}` },
      body: JSON.stringify({
        message: { subject: subject.slice(0, 200), body: { contentType: "Text", content: text }, toRecipients: [{ emailAddress: { address: to } }] },
        saveToSentItems: false,
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    if (res.status === 202 || res.ok) return { ok: true };
    return { ok: false, error: msError(await res.text(), res.status) };
  } catch {
    return { ok: false, error: "Microsoft не ответил: нет связи с graph.microsoft.com." };
  }
}

async function log(event: string, r: Pick<Recipient, "channel" | "address">, sent: Sent) {
  try {
    const sql = await db();
    await sql`insert into notify_log (event, channel, address, ok, error) values (${event}, ${r.channel}, ${r.address}, ${sent.ok}, ${sent.ok ? null : sent.error})`;
    if (Math.random() < 0.02) await sql`delete from notify_log where at < now() - interval '90 days'`;
  } catch (err) {
    console.error("notify_log", err);
  }
}

async function deliver(s: NotifySettings, token: string | null, r: Pick<Recipient, "channel" | "address">, subject: string, text: string): Promise<Sent> {
  if (r.channel === "telegram") {
    if (!token) return { ok: false, error: "Нет токена Telegram-бота: блок «Telegram-бот» на странице уведомлений." };
    return sendTelegram(token, r.address, `${subject}\n\n${text}`);
  }
  return sendEmail(s.mail, r.address, subject, text);
}

/** Who gets this event: the recipients ticked for it, or, while none are set up, the hosting's lead chat and mailboxes. */
export function recipientsFor(s: NotifySettings, event: NotifyEvent): Pick<Recipient, "channel" | "address">[] {
  if (s.recipients.length || event !== "lead") return s.recipients.filter((r) => r.on && r.events.includes(event));
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  const mails = (process.env.LEAD_MAIL_TO ?? "").split(/[\s,;]+/).filter(isEmail);
  return [
    ...(chat ? [{ channel: "telegram" as const, address: chat }] : []),
    ...mails.map((address) => ({ channel: "email" as const, address })),
  ];
}

/** Sends one event to everyone who gets it. Returns how many got it. */
export async function notify(event: NotifyEvent, subject: string, text: string): Promise<{ sent: number; failed: number }> {
  try {
    const s = await notifySettings();
    const to = recipientsFor(s, event);
    if (!to.length) return { sent: 0, failed: 0 };
    const token = to.some((r) => r.channel === "telegram") ? await getSecret("telegram_token") : null;
    const results = await Promise.all(
      to.map(async (r) => {
        const sent = await deliver(s, token, r, subject, text);
        await log(event, r, sent);
        return sent.ok;
      }),
    );
    const sent = results.filter(Boolean).length;
    return { sent, failed: results.length - sent };
  } catch (err) {
    console.error("notify", event, err);
    return { sent: 0, failed: 1 };
  }
}

/** A test message to one recipient, saying what it will get. */
export async function notifyTest(r: Recipient): Promise<Sent> {
  const s = await notifySettings();
  const token = r.channel === "telegram" ? await getSecret("telegram_token") : null;
  const what = EVENTS.filter((e) => r.events.includes(e.id)).map((e) => e.name.toLowerCase());
  const sent = await deliver(
    s,
    token,
    r,
    "Проверка уведомлений AZPO",
    what.length ? `Сюда будут приходить: ${what.join(", ")}.` : "Этот получатель пока ничего не получает: отметьте, что ему присылать.",
  );
  await log("test", r, sent);
  return sent;
}

// Sends notifications: Telegram through the company's bot, e-mail through the company's Microsoft 365 mailbox
// (Microsoft Graph, over HTTPS: hosting providers often block mail ports). Never throws: what it reports is
// already saved, and every attempt is written into notify_log for the owner's page.
import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { getSecret } from "@/lib/admin/secrets";
import { notifySettings } from "@/lib/admin/settings";
import type { Card } from "@/lib/lead-card";
import { JOBS_EMAIL } from "@/lib/careers";
import { CONTACTS } from "@/lib/contacts";
import { sendCard, sendTelegram, type SentCard } from "./telegram";
import { EVENTS, isEmail, type NotifyEvent, type NotifySettings, type Recipient } from "./types";

type Sent = { ok: true; card?: SentCard } | { ok: false; error: string };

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

/** html: the text is a page; unsubscribe: the address behind the mail program's own «Отписаться». */
interface Extra { html?: boolean; replyTo?: string; unsubscribe?: string }

async function sendEmail(mail: NotifySettings["mail"], to: string, subject: string, text: string, extra: Extra = {}): Promise<Sent> {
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
        message: {
          subject: subject.slice(0, 200),
          body: { contentType: extra.html ? "HTML" : "Text", content: text },
          toRecipients: [{ emailAddress: { address: to } }],
          ...(extra.replyTo && { replyTo: [{ emailAddress: { address: extra.replyTo } }] }),
          // The List-Unsubscribe header: Graph takes only x-… names as headers, this one goes as a property.
          ...(extra.unsubscribe && { singleValueExtendedProperties: [{ id: "String 0x1045", value: `<${extra.unsubscribe}>` }] }),
        },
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

/** A letter to one person who asked for it: answers go to the company's mailbox. log: its name in «Последние отправки». */
export async function sendMail(m: { to: string; subject: string; html: string; unsubscribe?: string; log?: string }): Promise<Sent> {
  const s = await notifySettings();
  const sent = await sendEmail(s.mail, m.to, m.subject, m.html, { html: true, replyTo: CONTACTS.email, unsubscribe: m.unsubscribe });
  if (m.log) await log(m.log, { channel: "email", address: m.to }, sent);
  return sent;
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

/** What Telegram gets instead of the text: a card, or a shorter text without personal data. */
interface ForTelegram { card?: Card; short?: string }

async function deliver(s: NotifySettings, token: string | null, r: Pick<Recipient, "channel" | "address">, subject: string, text: string, tg: ForTelegram = {}): Promise<Sent> {
  if (r.channel === "telegram") {
    if (!token) return { ok: false, error: "Нет токена Telegram-бота: блок «Telegram-бот» на странице уведомлений." };
    if (tg.card) return sendCard(token, r.address, tg.card);
    return sendTelegram(token, r.address, `${subject}\n\n${tg.short ?? text}`);
  }
  return sendEmail(s.mail, r.address, subject, text);
}

/**
 * Who gets this event: the recipients ticked for it, or, while none are set up, the hosting's lead chat and mailboxes.
 * Applications for a job with nobody ticked go to the company's mailbox for them, never to a chat by themselves.
 */
export function recipientsFor(s: NotifySettings, event: NotifyEvent): Pick<Recipient, "channel" | "address">[] {
  const ticked = s.recipients.filter((r) => r.on && r.events.includes(event));
  if (event === "job" && !ticked.length) return [{ channel: "email", address: JOBS_EMAIL }];
  if (s.recipients.length || event !== "lead") return ticked;
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  const mails = (process.env.LEAD_MAIL_TO ?? "").split(/[\s,;]+/).filter(isEmail);
  return [
    ...(chat ? [{ channel: "telegram" as const, address: chat }] : []),
    ...mails.map((address) => ({ channel: "email" as const, address })),
  ];
}

/** Sends one event to everyone who gets it. tg: what Telegram gets, when it is not the same text. Returns how many got it. */
export async function notify(event: NotifyEvent, subject: string, text: string, tg?: ForTelegram): Promise<{ sent: number; failed: number; cards: SentCard[] }> {
  try {
    const s = await notifySettings();
    const to = recipientsFor(s, event);
    if (!to.length) return { sent: 0, failed: 0, cards: [] };
    const token = to.some((r) => r.channel === "telegram") ? await getSecret("telegram_token") : null;
    const results = await Promise.all(
      to.map(async (r) => {
        const sent = await deliver(s, token, r, subject, text, tg);
        await log(event, r, sent);
        return sent;
      }),
    );
    const sent = results.filter((r) => r.ok).length;
    return { sent, failed: results.length - sent, cards: results.flatMap((r) => (r.ok && r.card ? [r.card] : [])) };
  } catch (err) {
    console.error("notify", event, err);
    return { sent: 0, failed: 1, cards: [] };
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

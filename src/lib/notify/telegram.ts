// The company's bot in Telegram: messages, lead cards, and the button presses on them.
import "server-only";
import { serverKey } from "@/lib/admin/secrets";
import type { Card } from "@/lib/lead-card";

// A relay abroad can stand in for api.telegram.org where it is blocked (TELEGRAM_API_BASE).
const TG = process.env.TELEGRAM_API_BASE?.replace(/\/$/, "") || "https://api.telegram.org";
/** Set when it was Telegram that answered: only then is it sure the message was not delivered. */
type Failed = { ok: false; error: string; status?: number };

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

async function tgCall<T>(token: string, method: string, body: Record<string, unknown> = {}): Promise<{ ok: true; result: T } | Failed> {
  try {
    const res = await fetch(`${TG}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
    if (!res.ok || !data.ok) return { ok: false, error: tgError(res.status, data.description), status: res.status };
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
type Chat = { id: number; type: string; title?: string; first_name?: string; last_name?: string; username?: string };
export type Update = Record<string, unknown>;
export const CHAT_UPDATES = ["message", "channel_post", "my_chat_member"];

/** The chat an update came from, as the owner sees it in the list. */
export function chatOf(u: Update): FoundChat | null {
  const kinds: Record<string, string> = { private: "Человек", group: "Группа", supergroup: "Группа", channel: "Канал" };
  for (const k of CHAT_UPDATES) {
    const c = (u[k] as { chat?: Chat } | undefined)?.chat;
    if (!c) continue;
    const title = c.title ?? ([c.first_name, c.last_name].filter(Boolean).join(" ") || (c.username ? `@${c.username}` : String(c.id)));
    return { id: String(c.id), title: title.slice(0, 80), kind: kinds[c.type] ?? c.type };
  }
  return null;
}

/** Chats that wrote to the bot or added it in the last 24 hours (Telegram keeps updates that long). */
export async function telegramChats(token: string): Promise<{ ok: true; chats: FoundChat[] } | Failed> {
  const r = await tgCall<Update[]>(token, "getUpdates", { limit: 100, allowed_updates: CHAT_UPDATES });
  if (!r.ok) return r.status === 409 ? { ok: false, error: "У бота настроен вебхук другой программы: она забирает сообщения раньше нас." } : r;
  const seen = new Map<string, FoundChat>();
  for (const u of r.result) {
    const c = chatOf(u);
    if (c) seen.set(c.id, c);
  }
  return { ok: true, chats: [...seen.values()].reverse() };
}

export async function sendTelegram(token: string, chat: string, text: string): Promise<{ ok: true } | Failed> {
  const r = await tgCall(token, "sendMessage", { chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: true });
  return r.ok ? { ok: true } : r;
}

/** A card that was sent: the chat, the message in it, and whether it is a rich one. */
export interface SentCard { chat: string; id: number; rich: boolean }

const content = (c: Card, rich: boolean) => ({
  ...(rich ? { rich_message: { html: c.html, skip_entity_detection: true } } : { text: c.text.slice(0, 4000), disable_web_page_preview: true }),
  reply_markup: { inline_keyboard: c.buttons },
});

/** Sends a lead's card; as an ordinary message when Telegram (or the relay) does not take a rich one. */
export async function sendCard(token: string, chat: string, card: Card): Promise<{ ok: true; card: SentCard } | Failed> {
  const rich = await tgCall<{ message_id: number }>(token, "sendRichMessage", { chat_id: chat, ...content(card, true) });
  if (rich.ok) return { ok: true, card: { chat, id: rich.result.message_id, rich: true } };
  if (rich.status !== 400 && rich.status !== 404) return rich;
  const plain = await tgCall<{ message_id: number }>(token, "sendMessage", { chat_id: chat, ...content(card, false) });
  return plain.ok ? { ok: true, card: { chat, id: plain.result.message_id, rich: false } } : plain;
}

/** Redraws a card in place. A card that has not changed or was deleted from the chat needs nothing more. */
export async function editCard(token: string, sent: SentCard, card: Card): Promise<{ ok: true } | Failed> {
  const r = await tgCall(token, "editMessageText", { chat_id: sent.chat, message_id: sent.id, ...content(card, sent.rich) });
  if (!r.ok && r.status === 400 && !/not modified|not found/i.test(r.error)) console.error("Lead card not redrawn", r.error);
  return r.ok || r.status === 400 || r.status === 403 ? { ok: true } : r;
}

/** Telegram sends this back with every press, so nobody else can move leads. It changes with the bot. */
export const hookSecret = (token: string) => serverKey(`telegram-hook:${token}`).toString("hex");

/** Asks Telegram to send button presses to the site: through the relay where there is one, it knows the way to azpo.ru. */
export async function setHook(token: string, site: string): Promise<{ ok: true } | Failed> {
  const url = process.env.TELEGRAM_API_BASE ? `${TG}/hook` : `${site}/api/telegram/`;
  const r = await tgCall(token, "setWebhook", { url, secret_token: hookSecret(token), allowed_updates: ["callback_query", ...CHAT_UPDATES], max_connections: 5 });
  return r.ok ? { ok: true } : r;
}

export async function dropHook(token: string): Promise<{ ok: true } | Failed> {
  const r = await tgCall(token, "deleteWebhook");
  return r.ok ? { ok: true } : r;
}

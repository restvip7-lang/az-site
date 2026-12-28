// The company's bots in Telegram: messages and lead cards of the managers' one, and the calls of the clients' one.
import "server-only";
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

async function tgCall<T>(token: string, method: string, body: Record<string, unknown> = {}, wait = 10_000): Promise<{ ok: true; result: T } | Failed> {
  try {
    const res = await fetch(`${TG}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(wait),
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

/** Chats that wrote to the bot or added it in the last 24 hours (Telegram keeps updates that long). */
export async function telegramChats(token: string): Promise<{ ok: true; chats: FoundChat[] } | Failed> {
  type Chat = { id: number; type: string; title?: string; first_name?: string; last_name?: string; username?: string };
  type Update = Record<string, { chat?: Chat } | undefined>;
  const r = await tgCall<Update[]>(token, "getUpdates", { limit: 100, allowed_updates: ["message", "channel_post", "my_chat_member"] });
  if (!r.ok) return r.status === 409 ? { ok: false, error: "У бота настроен вебхук другой программы: она забирает сообщения раньше нас." } : r;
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

export async function sendTelegram(token: string, chat: string, text: string): Promise<{ ok: true } | Failed> {
  const r = await tgCall(token, "sendMessage", { chat_id: chat, text: text.slice(0, 4000), disable_web_page_preview: true });
  return r.ok ? { ok: true } : r;
}

export interface BotUpdate {
  update_id: number;
  message?: { chat: { id: number; type: string }; from?: { language_code?: string }; text?: string };
  my_chat_member?: { chat: { id: number; type: string }; new_chat_member?: { status: string } };
}

/** What people wrote to a bot, from `offset` on (the earlier ones are forgotten). Waits up to `seconds` for something new. */
export const botUpdates = (token: string, offset: number | undefined, seconds: number) =>
  tgCall<BotUpdate[]>(token, "getUpdates", { ...(offset !== undefined && { offset }), timeout: seconds, limit: 100, allowed_updates: ["message", "my_chat_member"] }, (seconds + 10) * 1000);

export interface BotMessage { html: string; buttons?: [text: string, url: string][]; /** The page whose picture stands above the text. */ preview?: string }

/** A message of the clients' bot: formatted text and link buttons, one in a row. */
export async function sendBotMessage(token: string, chat: string, m: BotMessage): Promise<{ ok: true } | Failed> {
  const r = await tgCall(token, "sendMessage", {
    chat_id: chat, text: m.html, parse_mode: "HTML",
    link_preview_options: m.preview ? { url: m.preview, prefer_large_media: true, show_above_text: true } : { is_disabled: true },
    ...(m.buttons?.length && { reply_markup: { inline_keyboard: m.buttons.map(([text, url]) => [{ text, url }]) } }),
  });
  return r.ok ? { ok: true } : r;
}

/** A card that was sent: the chat, the message in it, and whether it is a rich one. */
export interface SentCard { chat: string; id: number; rich: boolean }

const content = (c: Card, rich: boolean) => (rich
  ? { rich_message: { html: c.html, skip_entity_detection: true } }
  : { text: c.text.slice(0, 4000), disable_web_page_preview: true });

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

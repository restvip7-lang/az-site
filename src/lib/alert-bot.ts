// The clients' bot in Telegram: «Старт» from the site turns a subscription on, /stop turns it off. The server asks Telegram
// for what people wrote (Telegram cannot always reach the server itself): all the time while someone is subscribing on the
// site, and otherwise with every run of the cron.
import "server-only";
import { getSecret } from "@/lib/admin/secrets";
import { notifySettings } from "@/lib/admin/settings";
import { getAllProperties } from "@/lib/api";
import { botUpdates, sendBotMessage, type BotMessage, type BotUpdate } from "@/lib/notify/telegram";
import { helpMessage, startedMessage, stoppedMessage, utm } from "./alert-letters";
import { findFor, sayWhat, whatPath } from "./alert-query";
import { chatAlerts, manageUrl, startChat, stopChat, type AlertRow } from "./alerts";
import { withLang, type Lang } from "./lang";

/** The @name of the bot, when there is one. */
export const clientBot = async () => (await notifySettings()).clientBot ?? null;
/** Opens the bot with the key of the subscription in its «Старт». */
export const startUrl = (bot: string, r: AlertRow) => `https://t.me/${bot}?start=${r.id}_${r.key}`;
export function readStart(text: string): { id: number; key: string } | null {
  const m = text.match(/^\/start (\d{1,12})_([\w-]{22})$/);
  return m && { id: Number(m[1]), key: m[2] };
}

/** People who write to the bot by themselves: Russian for those whose Telegram speaks a language of our Russian readers. */
const langOf = (code?: string): Lang => code?.startsWith("fa") ? "fa" : code?.startsWith("de") ? "de" : (!code || /^(ru|uk|be|kk|ky|uz|tg|hy|az|ka)/.test(code) ? "ru" : "en");

async function answer(u: BotUpdate): Promise<{ chat: string; message: BotMessage } | null> {
  const gone = u.my_chat_member;
  if (gone?.chat.type === "private" && gone.new_chat_member?.status === "kicked") {
    await stopChat(String(gone.chat.id));
    return null;
  }
  const m = u.message;
  if (!m || m.chat.type !== "private") return null;
  const chat = String(m.chat.id);
  const text = m.text?.trim() ?? "";
  const start = readStart(text);
  const row = start && (await startChat(start.id, start.key, chat));
  if (row && row !== "busy") {
    const total = findFor(await getAllProperties(), row.what).length;
    return { chat, message: withLang(row.lang, () => startedMessage(sayWhat(row.what), total, utm(whatPath(row.what, row.lang), "telegram"), manageUrl(row))) };
  }
  const mine = await chatAlerts(chat);
  const lang = mine[0]?.lang ?? langOf(m.from?.language_code);
  if (/^\/stop\b/.test(text)) {
    await stopChat(chat);
    return { chat, message: withLang(lang, stoppedMessage) };
  }
  return { chat, message: withLang(lang, () => helpMessage(mine[0] ? manageUrl(mine[0]) : null)) };
}

// Telegram gives the messages to one reader at a time, and every route of the site has its own copy of this file: the state is shared.
interface Ear { until: number; busy: Promise<void> | null; next?: number }
const ear = ((globalThis as { azpoEar?: Ear }).azpoEar ??= { until: 0, busy: null });

async function hear(token: string, seconds: number): Promise<boolean> {
  const r = await botUpdates(token, ear.next, seconds);
  if (!r.ok) {
    if (r.status !== 409) console.error("Clients' bot", r.error);
    return false;
  }
  for (const u of r.result) {
    ear.next = u.update_id + 1;
    try {
      const a = await answer(u);
      const sent = a && (await sendBotMessage(token, a.chat, a.message));
      if (sent && !sent.ok) console.error("Clients' bot", sent.error);
    } catch (err) {
      console.error("Clients' bot", err);
    }
  }
  return true;
}

const LONG = 20; // seconds that Telegram waits for something new before it answers
async function read(seconds: number) {
  const token = await getSecret("client_bot");
  if (!token) ear.until = 0;
  else {
    let failed = 0;
    do {
      if (await hear(token, seconds)) failed = 0;
      else if (++failed === 3) ear.until = 0;
      else if (seconds) await new Promise((r) => setTimeout(r, 2000));
    } while (Date.now() < ear.until);
    if (ear.next !== undefined) await hear(token, 0); // tells Telegram that everything up to here was read
  }
}
const run = (seconds: number) => {
  ear.busy ??= read(seconds).catch((err) => { ear.until = 0; console.error("Clients' bot", err); }).finally(() => {
    ear.busy = null;
    if (Date.now() < ear.until) run(LONG);
  });
  return ear.busy;
};

/** Listens for `ms` from now on. Returns at once; a second call only makes it longer. */
export function listen(ms: number) {
  ear.until = Math.max(ear.until, Date.now() + ms);
  void run(LONG);
}

/** One look, for the cron: whoever pressed «Старт» later or wrote /stop. Nothing to do while the site is listening anyway. */
export const lookOnce = async () => { if (!ear.busy) await run(0); };

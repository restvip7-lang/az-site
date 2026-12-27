// Settings of the admin, one JSON value per subject ("ai", later "notify").
import "server-only";
import { db } from "@/lib/db";
import { normaliseAi, type AiSettings } from "@/lib/ai/models";
import { normaliseNotify, type NotifySettings } from "@/lib/notify/types";
import { normaliseNews, type NewsSettings } from "@/lib/news/types";
import { normaliseBest } from "@/lib/home-best";
import type { FoundChat } from "@/lib/notify/telegram";
import { normaliseBitrix, type BitrixSettings } from "@/lib/bitrix/types";

async function read(key: string): Promise<unknown> {
  const sql = await db();
  const [row] = await sql<{ value: unknown }[]>`select value from settings where key = ${key}`;
  return row?.value ?? null;
}

async function write(key: string, value: unknown, staffId: number | null) {
  const sql = await db();
  await sql`insert into settings (key, value, updated_by) values (${key}, ${sql.json(value as never)}, ${staffId})
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`;
}

export const aiSettings = async (): Promise<AiSettings> => normaliseAi(await read("ai"));
export const saveAiSettings = (s: AiSettings, staffId: number) => write("ai", s, staffId);
export const notifySettings = async (): Promise<NotifySettings> => normaliseNotify(await read("notify"));
export const saveNotifySettings = (s: NotifySettings, staffId: number) => write("notify", s, staffId);
export const newsSettings = async (): Promise<NewsSettings> => normaliseNews(await read("news"));
export const saveNewsSettings = (s: NewsSettings, staffId: number | null) => write("news", s, staffId);
export const bitrixSettings = async (): Promise<BitrixSettings> => normaliseBitrix(await read("bitrix"));
export const saveBitrixSettings = (s: BitrixSettings, staffId: number) => write("bitrix", s, staffId);
/** True once a day at most: the managers hear about a silent Bitrix24 once, not with every lead. */
export async function claimBitrixAlert(): Promise<boolean> {
  const sql = await db();
  const rows = await sql`
    insert into settings (key, value) values ('bitrix_alert', '{}'::jsonb)
    on conflict (key) do update set updated_at = now() where settings.updated_at < now() - interval '1 day'
    returning key`;
  return rows.length > 0;
}
/** Chats the bot has been seen in, the latest first: while presses come to the site, Telegram does not list them itself. */
export async function rememberedChats(): Promise<FoundChat[]> {
  const v = await read("telegram_chats");
  return Array.isArray(v) ? (v as FoundChat[]) : [];
}
export async function rememberChat(chat: FoundChat) {
  const known = await rememberedChats();
  if (known[0]?.id === chat.id && known[0].title === chat.title) return;
  await write("telegram_chats", [chat, ...known.filter((c) => c.id !== chat.id)].slice(0, 30), null);
}
/** Object numbers of «Лучшие предложения недели» on the home page, in their order. */
export const homeBest = async (): Promise<number[]> => normaliseBest(await read("home_best"));
export const saveHomeBest = (ids: number[], staffId: number) => write("home_best", { ids: normaliseBest({ ids }) }, staffId);

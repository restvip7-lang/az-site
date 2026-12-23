// Settings of the admin, one JSON value per subject ("ai", later "notify").
import "server-only";
import { db } from "@/lib/db";
import { normaliseAi, type AiSettings } from "@/lib/ai/models";
import { normaliseNotify, type NotifySettings } from "@/lib/notify/types";
import { normaliseNews, type NewsSettings } from "@/lib/news/types";
import { normaliseBest } from "@/lib/home-best";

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
/** Object numbers of «Лучшие предложения недели» on the home page, in their order. */
export const homeBest = async (): Promise<number[]> => normaliseBest(await read("home_best"));
export const saveHomeBest = (ids: number[], staffId: number) => write("home_best", { ids: normaliseBest({ ids }) }, staffId);

// The AI news desk. Once a day: publish the oldest news waiting in the queue, read the sources, let the AI pick
// what matters to AZPO's readers, write those news in Russian with a picture, and fill the queue up again.
// Every source item is offered to the AI once; everything that happened is in news_runs.
import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { aiSettings, newsSettings } from "@/lib/admin/settings";
import { aiImage, aiText } from "@/lib/ai/run";
import { storage } from "@/lib/admin/storage";
import { notify } from "@/lib/notify/send";
import { itemText, readSource } from "./fetch";
import { slugify } from "./parse";
import type { NewsSettings } from "./types";

const WEEK = 7 * 24 * 3600 * 1000;
const STYLE = "Editorial photograph for a real estate news article. Photorealistic, natural light, wide shot. No text, no captions, no logos, no watermarks, no flags, no recognizable people.";

export interface Queued {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  cover: string | null;
  source_url: string | null;
  ai_note: string | null;
  created_at: Date;
}

export async function queue(): Promise<Queued[]> {
  const sql = await db();
  return sql<Queued[]>`select id, title, slug, excerpt, cover, source_url, ai_note, created_at
    from articles where queued_at is not null and not published order by queued_at`;
}

/** Reads every source that is on; new items go into news_items. Returns how many were new. */
async function collect(s: NewsSettings, problems: string[]): Promise<number> {
  const sql = await db();
  const results = await Promise.all(
    s.sources.filter((x) => x.on).map(async (src) => {
      const r = await readSource(src);
      if (!r.ok) {
        problems.push(`Источник «${src.name}»: ${r.error}`);
        return 0;
      }
      let added = 0;
      for (const it of r.items.slice(0, 25)) {
        if (it.publishedAt && Date.now() - it.publishedAt.getTime() > WEEK) continue;
        const rows = await sql`insert into news_items (source, url, title, summary, published_at)
          values (${src.id}, ${it.url}, ${it.title}, ${it.summary || null}, ${it.publishedAt})
          on conflict (url) do nothing returning id`;
        added += rows.length;
      }
      return added;
    }),
  );
  return results.reduce((a, b) => a + b, 0);
}

const PICK_RULES = `Ты выпускающий редактор новостного раздела сайта AZPO Estate, агентства недвижимости в Турции (Алания, Анталия).
Выбираешь из свежих материалов источников те, о которых стоит написать новость для наших читателей.
Не выбирай: повторы уже опубликованного или стоящего в очереди (список дан), одну и ту же новость из разных источников дважды, рекламу, материалы без конкретных фактов, темы, которые читателям не интересны.
Если подходящих меньше, чем просят, выбери меньше. Если подходящих нет, верни пустой список.`;

const WRITE_RULES = `Ты редактор новостного раздела сайта AZPO Estate, агентства недвижимости в Турции (офисы в Алании и Анталии).
Пишешь новость на русском языке по материалу источника (он может быть на любом языке).
Правила:
- Только факты из источника. Не выдумывай цифры, даты, имена, цитаты и последствия. Чего нет в источнике, того нет в новости.
- Своими словами: не копируй предложения источника и не переводи его дословно.
- Заголовок до 80 знаков, с главным фактом. Первый абзац отвечает на вопросы: что случилось, где, когда.
- Дальше 2–4 раздела с подзаголовками «## …». Раздел о том, что это значит для покупателей недвижимости в Турции, добавляй, только если это прямо следует из фактов. Не обещай доходность, рост цен, сроки ВНЖ и гражданства.
- Объём 1500–3000 знаков. Формат Markdown: абзацы, подзаголовки ##, при необходимости списки. Без ссылок, телефонов и упоминаний других агентств. Источник сайт добавит сам.
- SEO: главная тема в заголовке, первом абзаце и одном подзаголовке, естественно и без повторов.
- slug: адрес страницы латиницей через дефис, 3–7 слов по смыслу заголовка.
- seo_title до 60 знаков, seo_description 120–155 знаков, excerpt: 1–2 предложения до 200 знаков.
- image_prompt: по-английски, сцена для фотографии к новости (место, что в кадре, время дня). Без текста, логотипов, флагов и узнаваемых людей.`;

const ARTICLE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    slug: { type: "string" },
    excerpt: { type: "string" },
    body: { type: "string" },
    seo_title: { type: "string" },
    seo_description: { type: "string" },
    image_prompt: { type: "string" },
  },
  required: ["title", "slug", "excerpt", "body", "seo_title", "seo_description", "image_prompt"],
  additionalProperties: false,
} as const;

type Item = { id: string; source: string; url: string; title: string; summary: string | null; published_at: Date | null };
type Article = Record<keyof typeof ARTICLE_SCHEMA.properties, string>;

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s\S*$/, "")}…` : s);

/** A picture for the news, saved to the site's storage. */
async function picture(prompt: string, slug: string, staffId: number | null): Promise<{ url: string } | { error: string }> {
  const img = await aiImage(`${prompt.trim()}\n\n${STYLE}`, staffId);
  if (!img.ok) return { error: img.error };
  try {
    const out = await sharp(img.data).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    const d = new Date();
    const path = `articles/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/ai-${slug.slice(0, 40)}-${randomUUID().slice(0, 8)}.webp`;
    return { url: await storage().put(path, new Uint8Array(out).buffer, "image/webp") };
  } catch (err) {
    console.error("news picture", err);
    return { error: "Картинку не удалось сохранить в хранилище фото." };
  }
}

async function freeSlug(base: string): Promise<string> {
  const sql = await db();
  const start = base || `novost-${new Date().toISOString().slice(0, 10)}`;
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? start : `${start}-${i}`;
    const [hit] = await sql`select 1 from articles where category = 'news' and slug = ${slug}`;
    if (!hit) return slug;
  }
  return `${start}-${randomUUID().slice(0, 6)}`;
}

/** Writes one news item and puts it at the end of the queue. */
async function write(item: Item, s: NewsSettings, rules: string, staffId: number | null, problems: string[]): Promise<boolean> {
  const src = s.sources.find((x) => x.id === item.source);
  const text = await itemText(item, src?.kind);
  if (text.length < 300) {
    problems.push(`«${clip(item.title, 80)}»: на странице источника слишком мало текста, новость не написана.`);
    return false;
  }
  const res = await aiText({
    task: "news",
    staffId,
    system: rules ? `${WRITE_RULES}\n\nДополнительные правила компании:\n${rules}` : WRITE_RULES,
    schema: ARTICLE_SCHEMA as unknown as Record<string, unknown>,
    prompt: [
      `Источник: ${src?.name ?? "сайт"} (${item.url})`,
      item.published_at && `Дата публикации в источнике: ${new Date(item.published_at).toISOString().slice(0, 10)}`,
      `Заголовок в источнике: ${item.title}`,
      "",
      "Текст источника:",
      text,
    ].filter(Boolean).join("\n"),
  });
  if (!res.ok) {
    problems.push(`«${clip(item.title, 80)}»: ${res.error}`);
    return false;
  }
  const a = res.json as Article;
  if (!a?.title || !a.body || a.body.length < 500) {
    problems.push(`«${clip(item.title, 80)}»: ИИ вернул слишком короткий текст.`);
    return false;
  }
  const slug = await freeSlug(slugify(a.slug) || slugify(a.title));
  const pic = await picture(a.image_prompt, slug, staffId);
  if ("error" in pic) problems.push(`Картинка к «${clip(a.title, 60)}»: ${pic.error}`);
  const ai = await aiSettings();
  const body = `${a.body.trim().replace(/\n{3,}/g, "\n\n")}\n\nИсточник: [${src?.name || new URL(item.url).host}](${item.url})`;
  const note = `Текст: ${res.model}${"url" in pic ? `, картинка: ${ai.imageModel}` : ", без картинки"}`;
  const sql = await db();
  await sql`insert into articles (category, slug, title, excerpt, body, cover, author, seo_title, seo_description, published, source_url, queued_at, ai_note)
    values ('news', ${slug}, ${clip(a.title, 140)}, ${clip(a.excerpt, 300)}, ${body}, ${"url" in pic ? pic.url : null}, 'Редакция AZPO',
      ${clip(a.seo_title, 70)}, ${clip(a.seo_description, 170)}, false, ${item.url}, now(), ${note})`;
  return true;
}

/** Lets the AI pick from fresh source items and writes up to `need` news. Returns how many were written. */
async function fill(s: NewsSettings, need: number, staffId: number | null, problems: string[]): Promise<number> {
  const sql = await db();
  const items = await sql<Item[]>`select id::text, source, url, title, summary, published_at from news_items
    where status = 'new' and found_at > now() - interval '5 days'
    order by coalesce(published_at, found_at) desc limit 40`;
  if (!items.length) {
    problems.push(s.sources.some((x) => x.on) ? "В источниках нет новых материалов: новости не из чего писать." : "Нет ни одного включённого источника.");
    return 0;
  }
  const recent = await sql<{ title: string }[]>`select title from articles where category = 'news'
    order by coalesce(published_at, created_at) desc limit 30`;
  const ai = await aiSettings();
  const names = new Map(s.sources.map((x) => [x.id, x.name]));
  const pick = await aiText({
    task: "news",
    staffId,
    system: PICK_RULES,
    schema: {
      type: "object",
      properties: {
        picks: {
          type: "array",
          items: {
            type: "object",
            properties: { id: { type: "string", enum: items.map((i) => i.id) }, reason: { type: "string" } },
            required: ["id", "reason"],
            additionalProperties: false,
          },
        },
      },
      required: ["picks"],
      additionalProperties: false,
    },
    prompt: [
      `Выбери не больше ${need}.`,
      "",
      "Что интересно нашим читателям:",
      s.topics,
      ai.rules && `\nПравила компании:\n${ai.rules}`,
      "",
      "Уже опубликовано или в очереди:",
      recent.length ? recent.map((r) => `- ${r.title}`).join("\n") : "- пока ничего",
      "",
      "Свежие материалы (id, источник, дата, заголовок, начало текста):",
      ...items.map((i) => `[${i.id}] ${names.get(i.source) ?? "источник"}, ${i.published_at ? new Date(i.published_at).toISOString().slice(0, 10) : "дата неизвестна"}: ${i.title}${i.summary ? `\n    ${clip(i.summary.replace(/\s+/g, " "), 300)}` : ""}`),
    ].join("\n"),
  });
  if (!pick.ok) {
    problems.push(`Выбор новостей: ${pick.error}`);
    return 0;
  }
  const ids = [...new Set(((pick.json as { picks?: { id: string }[] })?.picks ?? []).map((p) => p.id))].slice(0, need);
  // Everything offered is considered once: what was not picked now will not be offered again.
  await sql`update news_items set status = case when id = any(${ids.map(Number)}::bigint[]) then 'used' else 'skipped' end
    where id = any(${items.map((i) => Number(i.id))}::bigint[])`;
  if (!ids.length) {
    problems.push("ИИ не нашёл среди новых материалов ничего интересного для читателей. Добавьте источники или поправьте темы.");
    return 0;
  }
  const done = await Promise.all(items.filter((i) => ids.includes(i.id)).map((i) => write(i, s, ai.rules, staffId, problems)));
  return done.filter(Boolean).length;
}

async function publishOne(id: number | null): Promise<Queued | null> {
  const sql = await db();
  const [row] = await sql<Queued[]>`update articles set published = true, published_at = now(), queued_at = null, updated_at = now()
    where id = (select id from articles where queued_at is not null and not published ${id ? sql`and id = ${id}` : sql``} order by queued_at limit 1)
    returning id, title, slug, excerpt, cover, source_url, ai_note, created_at`;
  if (row) revalidateTag("articles");
  return row ?? null;
}

async function tellPublished(a: Queued, origin: string, left: number) {
  await notify(
    "news",
    `Опубликована новость: ${a.title}`,
    [`${origin}/ru/blog/news/${a.slug}/`, "", `В очереди: ${left}.`, `Все новости: ${origin}/admin/articles/ai/`].join("\n"),
  );
}

export type RunResult = { skipped: string } | { found: number; written: number; published: string | null; problems: string[]; queue: number };

/**
 * One run. "cron" (once a day, at most once per Turkish calendar day): publish one, then refill.
 * "fill" (the admin's button): only read the sources and refill.
 */
export async function runNews(trigger: "cron" | "fill", origin: string, staffId: number | null = null): Promise<RunResult> {
  const s = await newsSettings();
  const sql = await db();
  let runId: string;
  if (trigger === "cron") {
    if (!s.on) return { skipped: "ИИ-новости выключены." };
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    const [row] = await sql<{ id: string }[]>`insert into news_runs (trigger, day) values ('cron', ${day}) on conflict do nothing returning id::text`;
    if (!row) return { skipped: "Сегодня уже был запуск." };
    runId = row.id;
  } else {
    const [row] = await sql<{ id: string }[]>`insert into news_runs (trigger) values ('fill') returning id::text`;
    runId = row.id;
  }
  const problems: string[] = [];
  let published: Queued | null = null;
  let found = 0;
  let written = 0;
  try {
    published = trigger === "cron" ? await publishOne(null) : null;
    if (trigger === "cron" && !published) problems.push("Очередь была пуста: сегодня ничего не опубликовано.");
    found = await collect(s, problems);
    const need = Math.max(0, s.queue - (await queue()).length);
    written = need ? await fill(s, need, staffId, problems) : 0;
  } catch (err) {
    console.error("news run", err);
    problems.push(`Сбой: ${err instanceof Error ? err.message.slice(0, 200) : "неизвестная ошибка"}`);
  }
  const left = (await queue()).length;
  await sql`update news_runs set found = ${found}, written = ${written}, published = ${published?.title ?? null},
    problems = ${problems.join("\n") || null}, finished_at = now() where id = ${runId}`;
  if (published) await tellPublished(published, origin, left);
  if (trigger === "cron" && left < s.queue) {
    await notify("news", "ИИ-новости: очередь не заполнена", [`В очереди ${left} из ${s.queue}.`, ...problems.map((p) => `- ${p}`), "", `${origin}/admin/articles/ai/`].join("\n"));
  }
  return { found, written, published: published?.title ?? null, problems, queue: left };
}

/** «Опубликовать сейчас» for one news of the queue. */
export async function publishNow(id: number, origin: string) {
  const a = await publishOne(id);
  if (a) await tellPublished(a, origin, (await queue()).length);
  return a;
}

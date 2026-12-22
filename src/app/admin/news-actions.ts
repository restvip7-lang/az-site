"use server";
// AI news: sources, topics, the daily run on/off, and the queue (publish now, take out, refill).
// For everyone who may change articles (owner, editor); every change is in the journal.
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { audit, requireArea } from "@/lib/admin/auth";
import { newsSettings, saveNewsSettings } from "@/lib/admin/settings";
import { db } from "@/lib/db";
import { detectSource } from "@/lib/news/fetch";
import { publishNow, runNews } from "@/lib/news/run";
import { SOURCE_KINDS } from "@/lib/news/types";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";

const PAGE = "/admin/articles/ai/";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function addSourceAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireArea("articles", true);
  const input = str(fd, "url");
  if (!input) return { error: t("Вставьте адрес сайта, RSS-ленты или Telegram-канала.") };
  const s = await newsSettings();
  if (s.sources.length >= 30) return { error: t("Источников уже 30: уберите ненужные.") };
  const found = await detectSource(input);
  if (!found.ok) return { error: found.error };
  if (s.sources.some((x) => x.read === found.read)) return { error: t("Этот источник уже есть.") };
  const name = str(fd, "name").slice(0, 80) || found.name;
  s.sources.push({ id: randomUUID().slice(0, 8), url: found.url, read: found.read, kind: found.kind, name, on: true });
  await saveNewsSettings(s, me.id);
  await audit(me, "news_source_add", `${name} (${found.url})`);
  revalidatePath(PAGE);
  const latest = found.items.slice(0, 3).map((i) => `«${i.title}»`).join(", ");
  return { ok: t("Добавлен: {0}, {1}. Нашлось материалов: {2}. Например: {3}.", [name, t(SOURCE_KINDS[found.kind].name), found.items.length, latest]) };
}

/** The sources list: switch on and off, remove one. */
export async function saveSourcesAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireArea("articles", true);
  const s = await newsSettings();
  const remove = str(fd, "remove");
  if (remove) {
    const src = s.sources.find((x) => x.id === remove);
    if (!src) return { error: t("Источник не найден: обновите страницу.") };
    s.sources = s.sources.filter((x) => x.id !== remove);
    await saveNewsSettings(s, me.id);
    await audit(me, "news_source_remove", src.name);
    revalidatePath(PAGE);
    return { ok: t("Убран: {0}.", [src.name]) };
  }
  for (const src of s.sources) src.on = fd.get(`on_${src.id}`) === "1";
  await saveNewsSettings(s, me.id);
  await audit(me, "news_settings", `Источники: ${s.sources.filter((x) => x.on).length} из ${s.sources.length} включены`);
  revalidatePath(PAGE);
  return { ok: t("Сохранено.") };
}

export async function saveNewsAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireArea("articles", true);
  const s = await newsSettings();
  const on = fd.get("on") === "1";
  if (on && !s.sources.some((x) => x.on)) return { error: t("Сначала добавьте хотя бы один источник.") };
  s.on = on;
  s.topics = str(fd, "topics").slice(0, 3000) || s.topics;
  await saveNewsSettings(s, me.id);
  await audit(me, "news_settings", on ? "Включены" : "Выключены");
  revalidatePath(PAGE);
  return { ok: on ? t("Сохранено. Каждый день в 10:00 по Турции выходит одна новость из очереди.") : t("Сохранено. ИИ-новости выключены.") };
}

/** «Пополнить очередь сейчас»: reads the sources and writes the news the queue lacks. Takes a minute or two. */
export async function fillNowAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  void fd;
  const me = await requireArea("articles", true);
  const sql = await db();
  const [busy] = await sql`select 1 from news_runs where finished_at is null and at > now() - interval '5 minutes'`;
  if (busy) return { error: t("Очередь уже пополняется: подождите пару минут и обновите страницу.") };
  const r = await runNews("fill", await origin(), me.id);
  await audit(me, "news_fill", "skipped" in r ? r.skipped : `Новых материалов: ${r.found}, написано: ${r.written}`);
  revalidatePath(PAGE);
  if ("skipped" in r) return { error: r.skipped };
  const head = r.written ? t("Готово: написано новостей {0}, в очереди {1}.", [r.written, r.queue]) : t("Новых новостей нет, в очереди {0}.", [r.queue]);
  return r.problems.length ? { error: `${head} ${r.problems.map((p) => t(p)).join(" ")}` } : { ok: head };
}

/** The queue's buttons: publish one now, or take it out (it stays among the drafts). */
export async function queueAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireArea("articles", true);
  const sql = await db();
  const publish = Number(str(fd, "publish"));
  const out = Number(str(fd, "out"));
  const site = await origin();
  if (publish) {
    const a = await publishNow(publish, site);
    if (!a) return { error: t("Эта новость уже не в очереди: обновите страницу.") };
    await audit(me, "article_update", `Опубликовал из очереди ИИ: ${a.title}`);
    revalidatePath(PAGE);
    after(() => runNews("fill", site, me.id));
    return { ok: t("Опубликована: «{0}». Очередь пополнится сама через пару минут.", [a.title]) };
  }
  if (out) {
    const [a] = await sql<{ title: string }[]>`update articles set queued_at = null where id = ${out} and queued_at is not null returning title`;
    if (!a) return { error: t("Эта новость уже не в очереди: обновите страницу.") };
    await audit(me, "article_update", `Убрал из очереди ИИ в черновики: ${a.title}`);
    revalidatePath(PAGE);
    after(() => runNews("fill", site, me.id));
    return { ok: t("«{0}» убрана из очереди и лежит в черновиках новостей. На её место ИИ напишет другую.", [a.title]) };
  }
  return null;
}

"use server";
// Every change made in the admin goes through these actions. Each one checks the session first
// (Next also rejects server actions posted from another origin), then revalidates the public pages it affects.
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { CITIES } from "@/lib/geo";
import { isCategory, isSlug, slugFromTitle } from "@/lib/blog";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { NO_PASSWORD, VIEW_ONLY, acceptInvite, audit, canChange, checkRecoveryCode, checkSetupCode, confirmPassword, currentStaff, endSession, endSessions, hashPassword, isConfirmed, isRole, newInvite, passwordProblem, requireArea, recoverOwner, requireStaff, roleName, signIn, staffCount, startSession, verifyPassword, type Area, type Role } from "@/lib/admin/auth";
import { getObject } from "@/lib/admin/objects";
import { parseMarket } from "@/lib/exclusive";
import { startPending } from "@/lib/admin/second-factor";
import { askReset, finishReset } from "@/lib/admin/reset";
import { refreshCatalogue } from "@/lib/admin/catalogue";
import { getArticle } from "@/lib/admin/articles";
import { importBlog } from "@/lib/admin/importer";
import { isGeo } from "@/lib/admin/options";
import { normalisePath } from "@/lib/admin/seo";
import { storage } from "@/lib/admin/storage";
import { getLead, giveOffice } from "@/lib/leads";
import { changeStatus } from "@/lib/lead-flow";
import { isLeadStatus } from "@/lib/lead-status";
import { bitrixSettings } from "@/lib/admin/settings";
import { flushLeads, pushMoves, queueLead } from "@/lib/bitrix/queue";
import { OBJECT_DISTANCES, type DistanceKey, type FormState } from "@/lib/admin/forms";
import { adminLang, adminT } from "@/lib/admin/i18n/server";
import { pointOfUrl } from "@/lib/map-point";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => str(fd, k) || null;
const num = (fd: FormData, k: string) => {
  const v = str(fd, k).replace(/[\s ]/g, "").replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
};
/** Photo URLs: our storage is always https; plain http only for a local test server. */
const isPhotoUrl = (u: unknown): u is string => typeof u === "string" && /^(https:\/\/|http:\/\/localhost[:/])/.test(u);
/** Whether the signed-in staff member may change this section (a sign-in page otherwise). */
/** The signed-in staff member if they may change this section, or null. */
const may = async (area: Area) => {
  const me = await requireStaff();
  return canChange(me, area) ? me : null;
};
/** Staff changes: owners only, with the password confirmed in the last minutes. */
const NEED_CONFIRM = "Подтвердите действие своим паролем: форма вверху страницы.";
async function ownerConfirmed() {
  const me = await requireStaff("owner");
  return (await isConfirmed()) ? me : null;
}
/** The admin's own address, for links that are passed on (invitations). */
async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
const inviteLink = async (token: string) => `${await origin()}/admin/invite/${token}/`;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const dbError = async (err: unknown): Promise<FormState> => {
  if (err && typeof err === "object" && "digest" in err) throw err; // redirect() and notFound() pass through
  console.error(err);
  const t = await adminT();
  return { error: t("Не удалось сохранить: ошибка базы данных. Попробуйте ещё раз.") };
};

/** Removes photos that are no longer used from storage; a failure only leaves an unused file behind. */
async function dropPhotos(urls: string[]) {
  if (!urls.length) return;
  try {
    // A photo can belong to several objects (copies of one project): it goes with the last of them.
    const sql = await db();
    const used = new Set((await sql<{ u: string }[]>`select distinct u from objects, unnest(photos) as u where u = any(${urls})`).map((r) => r.u));
    await storage().remove(urls.filter((u) => !used.has(u)));
  } catch (err) {
    console.error("Unused photos were not removed", err);
  }
}

/* ───────────── Sign-in ───────────── */

export async function setupAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if ((await staffCount().catch(() => 0)) > 0) return { error: t("Первый сотрудник уже создан. Войдите со своим паролем.") };
  const codeError = await checkSetupCode(str(fd, "code"));
  if (codeError) return { error: codeError };
  if (!name || !isEmail(email)) return { error: t("Укажите имя и e-mail.") };
  const weak = await passwordProblem(password);
  if (weak) return { error: weak };
  const hash = await hashPassword(password);
  let id: number | null = null;
  try {
    id = await (await db()).begin(async (tx) => {
      await tx`lock table staff in exclusive mode`;
      const [{ n }] = await tx`select count(*)::int as n from staff`;
      if (n > 0) return null;
      const [row] = await tx`insert into staff (email, name, password_hash, role) values (${email}, ${name}, ${hash}, 'owner') returning id`;
      return row.id as number;
    });
  } catch (err) {
    return dbError(err);
  }
  if (!id) return { error: t("Первый сотрудник уже создан. Войдите со своим паролем.") };
  await startPending(id);
  await audit({ id, email }, "setup");
  redirect("/admin/login/second/");
}

export async function recoverAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!isEmail(email)) return { error: t("Укажите e-mail.") };
  const codeError = await checkRecoveryCode(str(fd, "code"));
  if (codeError) return { error: codeError };
  if (password !== String(fd.get("password2") ?? "")) return { error: t("Пароли не совпадают.") };
  const weak = await passwordProblem(password);
  if (weak) return { error: weak };
  try {
    await recoverOwner(email, str(fd, "name") || email.split("@")[0], password);
  } catch (err) {
    return dbError(err);
  }
  redirect("/admin/login/second/");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const error = await signIn(str(fd, "email"), String(fd.get("password") ?? ""));
  if (error) return { error };
  redirect("/admin/login/second/");
}

/** «Забыли пароль?»: the same answer for every e-mail, the letter goes only to staff. */
export async function forgotAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const email = str(fd, "email").toLowerCase();
  if (!isEmail(email)) return { error: t("Укажите e-mail.") };
  const refused = await askReset(email, await adminLang(), { ticket: str(fd, "ticket"), trap: str(fd, "website") });
  if (refused) return { error: refused };
  redirect("/admin/forgot/?sent=1");
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const password = String(fd.get("password") ?? "");
  if (password !== String(fd.get("password2") ?? "")) return { error: t("Пароли не совпадают.") };
  const err = await finishReset(str(fd, "token"), password);
  if (err) return { error: err };
  redirect("/admin/login/second/");
}

export async function logoutAction() {
  const me = await currentStaff().catch(() => null);
  if (me) await audit(me, "logout");
  await endSession();
  redirect("/admin/login/");
}

/** Confirms the password for staff changes (valid for a few minutes on this device). */
export async function confirmAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  const err = await confirmPassword(me, String(fd.get("password") ?? ""));
  if (err) return { error: err };
  await audit(me, "confirm");
  revalidatePath("/admin/", "layout");
  return { ok: t("Подтверждено.") };
}

/** Signs a staff member out everywhere (owner), or yourself on all other devices. */
export async function endSessionsAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  const id = Number(fd.get("id")) || me.id;
  if (id !== me.id && !(await ownerConfirmed())) return { error: t(NEED_CONFIRM) };
  const n = await endSessions(id, id === me.id);
  const sql = await db();
  const [s] = await sql<{ email: string }[]>`select email from staff where id = ${id}`;
  await audit(me, "sessions_end", s?.email ?? String(id));
  revalidatePath("/admin/", "layout");
  return { ok: n ? t("Завершено входов: {0}.", [n]) : t("Других входов не было.") };
}

/** Ends one sign-in from the journal page. */
export async function endOneSessionAction(fd: FormData) {
  const me = await ownerConfirmed();
  if (!me) redirect("/admin/log/");
  const sql = await db();
  const [row] = await sql<{ email: string }[]>`delete from sessions x using staff s where x.id = ${Number(fd.get("session"))} and s.id = x.staff_id returning s.email`;
  if (row) await audit(me, "sessions_end", row.email);
  revalidatePath("/admin/log/");
}

/* ───────────── Objects ───────────── */

/** Checked values of a chip group: short strings, each once. */
const list = (fd: FormData, k: string, max = 40) => [...new Set(fd.getAll(k).map((v) => String(v).trim()).filter((v) => v && v.length <= 60))].slice(0, max);
const whole = (v: number | null) => (v === null ? null : Math.round(v));
const placeOf = (mapUrl: string | null) => {
  const p = mapUrl ? pointOfUrl(mapUrl) : null;
  return { map_lat: p?.lat ?? null, map_lng: p?.lng ?? null, map_checked: null };
};

export async function saveObjectAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may("objects");
  if (!me) return { error: VIEW_ONLY };
  const id = Number(fd.get("id")) || null;
  const title = str(fd, "title");
  const city = str(fd, "city");
  const currency = str(fd, "currency") === "USD" ? "USD" : "EUR";
  const keys = ["bed_min", "bed_max", "bathrooms", "bathrooms_max", "area", "area_max", "floor", "floors", "year", "price", "price_max", "aidat"] as const;
  const n = Object.fromEntries(keys.map((k) => [k, num(fd, k)])) as Record<(typeof keys)[number], number | null>;
  const dist = Object.fromEntries(OBJECT_DISTANCES.map(([k]) => [k, num(fd, `dist_${k}`)])) as Record<DistanceKey, number | null>;
  if (!title) return { error: t("Укажите название.") };
  if (!CITIES[city]) return { error: t("Выберите город.") };
  if ([...Object.values(n), ...Object.values(dist)].some((v) => Number.isNaN(v))) return { error: t("Числа (цена, спальни, площадь, этажи, расстояния) — только цифрами.") };
  if (n.year !== null && (n.year < 1900 || n.year > 2100)) return { error: t("Год — четыре цифры, например 2026.") };
  const mapUrl = opt(fd, "map_url");
  if (mapUrl && !/^https?:\/\/\S+$/.test(mapUrl)) return { error: t("Ссылка на карту должна начинаться с https://") };
  let photos: string[] = [];
  try {
    photos = (JSON.parse(String(fd.get("photos") || "[]")) as unknown[]).filter(isPhotoUrl).slice(0, 120);
  } catch {}
  const status = String(fd.get("status") ?? "draft");
  const published = status === "live" || status === "sold";
  if (published && !photos.length) return { error: t("Чтобы показать объект на сайте, добавьте хотя бы одно фото. Без фото его можно сохранить как черновик.") };
  const sold = status === "sold";
  // The exclusive card: without the mark its other fields are not on the form, so they stay as they were.
  const kind = str(fd, "exclusive");
  const day = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(str(fd, k)) ? str(fd, k) : null);
  const market = fd.has("market") ? parseMarket(String(fd.get("market"))) : null;
  const exclusive = kind !== "contract" && kind !== "own" ? { exclusive: "" } : {
    exclusive: kind,
    exclusive_until: kind === "contract" ? day("exclusive_until") : null,
    exclusive_why: opt(fd, "exclusive_why"),
    complex: opt(fd, "complex"),
    ...(market ? { market_at: market.length ? day("market_at") ?? new Date().toISOString().slice(0, 10) : null } : {}),
  };
  const bedMin = whole(n.bed_min);
  const range = (min: number | null, max: number | null) => (max !== null && min !== null && max > min ? whole(max) : null);
  const row = {
    published,
    is_project: fd.get("is_project") === "1",
    title,
    developer: opt(fd, "developer"),
    city,
    district: opt(fd, "district"),
    types: list(fd, "types"),
    layouts: list(fd, "layouts"),
    bed_min: bedMin,
    bed_max: Math.max(bedMin ?? 0, whole(n.bed_max) ?? 0),
    bathrooms: whole(n.bathrooms),
    bathrooms_max: range(n.bathrooms, n.bathrooms_max),
    area: whole(n.area),
    area_max: range(n.area, n.area_max),
    floor: whole(n.floor),
    floors: whole(n.floors),
    year: whole(n.year),
    furnished: fd.get("furnished") === "on",
    installments: opt(fd, "installments"),
    price: n.price,
    price_max: n.price_max !== null && n.price !== null && n.price_max > n.price ? n.price_max : null,
    currency,
    tags: list(fd, "tags"),
    features: list(fd, "features", 60),
    views: list(fd, "views"),
    heating: list(fd, "heating"),
    ...Object.fromEntries(OBJECT_DISTANCES.flatMap(([k]) => [[`dist_${k}`, dist[k]], [`dist_${k}_unit`, str(fd, `dist_${k}_unit`) === "km" ? "km" : "m"]])),
    map_url: mapUrl,
    aidat: whole(n.aidat) || null,
    description: opt(fd, "description")?.replace(/\r\n?/g, "\n") ?? null,
    title_en: opt(fd, "title_en"),
    description_en: opt(fd, "description_en")?.replace(/\r\n?/g, "\n") ?? null,
    photos,
    ...exclusive,
  };
  let savedId = id;
  try {
    const sql = await db();
    const listings = kind && market ? { market: sql.json(market as never) } : {};
    if (id) {
      const before = await getObject(id);
      if (!before) return { error: t("Объект не найден: возможно, его уже удалили.") };
      // The sale date stays the first one: the page's 90 days count from it.
      const soldAt = sold ? (before.sold_at ?? new Date()) : null;
      // Another map link: its place is read again (a short link by the cron, within a few minutes).
      const place = mapUrl === before.map_url ? {} : placeOf(mapUrl);
      const texts = sql.json(otherTexts(fd, OBJECT_TEXTS, before.texts) as never);
      await sql`update objects set ${sql({ ...row, ...listings, ...place, sold_at: soldAt, texts })}, updated_at = now() where id = ${before.id}`;
      savedId = before.id;
      await dropPhotos(before.photos.filter((u) => !photos.includes(u)));
    } else {
      const [r] = await sql`insert into objects ${sql({ ...row, ...listings, ...placeOf(mapUrl), sold_at: sold ? new Date() : null, texts: sql.json(otherTexts(fd, OBJECT_TEXTS) as never) })} returning id`;
      savedId = r.id;
    }
  } catch (err) {
    return dbError(err);
  }
  await audit(me, id ? "object_update" : "object_create", `#${savedId} ${title}`);
  await refreshCatalogue();
  redirect(`/admin/objects/${savedId}/?saved=1`);
}

export async function deleteObjectAction(fd: FormData) {
  const me = await requireArea("objects", true);
  const id = Number(fd.get("id"));
  const before = id ? await getObject(id) : null;
  if (before) {
    const sql = await db();
    await sql.begin(async (tx) => {
      await tx`delete from objects where id = ${before.id}`;
      // Remember the object: the old URL of a published one leads to the listing of its district instead of a 404.
      if (before.source || before.published) {
        await tx`insert into objects_removed (id, city, district, types) values (${before.id}, ${before.city}, ${before.district}, ${before.types})
          on conflict (id) do update set city = excluded.city, district = excluded.district, types = excluded.types`;
      }
    });
    await dropPhotos(before.photos);
    await audit(me, "object_delete", `#${before.id} ${before.title}`);
    await refreshCatalogue();
  }
  redirect("/admin/objects/");
}

/* ───────────── Articles ───────────── */

const OBJECT_TEXTS = ["title", "description"];
const ARTICLE_TEXTS = ["title", "excerpt", "body", "seo_title", "seo_description"];
/** The Farsi and German fields of a form on top of the texts the row already has. A form without them (an old open tab) changes nothing. */
function otherTexts(fd: FormData, keys: string[], before: Record<string, object | undefined> = {}) {
  const out = { ...before };
  for (const l of ["fa", "de"].filter((l) => fd.has(`title_${l}`))) {
    const all = { ...before[l], ...Object.fromEntries(keys.map((k) => [k, opt(fd, `${k}_${l}`)?.replace(/\r\n?/g, "\n")])) };
    out[l] = Object.fromEntries(Object.entries(all).filter(([, v]) => v));
  }
  return out;
}

export async function saveArticleAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  if (!canChange(me, "articles")) return { error: VIEW_ONLY };
  const id = Number(fd.get("id")) || null;
  const title = str(fd, "title");
  const category = str(fd, "category");
  const slug = (str(fd, "slug") || slugFromTitle(title)).toLowerCase();
  const body = String(fd.get("body") ?? "").replace(/\r\n?/g, "\n").trim();
  if (!title) return { error: t("Укажите заголовок.") };
  if (!isCategory(category)) return { error: t("Выберите раздел.") };
  if (!isSlug(slug)) return { error: t("Адрес статьи: только латинские буквы, цифры и дефисы.") };
  if (!body) return { error: t("Добавьте текст статьи.") };
  const geo = str(fd, "geo");
  if (geo && !isGeo(geo)) return { error: t("Выберите место из списка.") };
  const published = fd.get("published") === "on";
  const dateRaw = str(fd, "published_at");
  let date = dateRaw ? new Date(`${dateRaw}T09:00:00Z`) : null;
  // Today's date means "now": otherwise an article saved in the morning would vanish from the site until 9:00 UTC.
  if (date && date > new Date() && dateRaw === new Date().toISOString().slice(0, 10)) date = new Date();
  const row = {
    category,
    slug,
    title,
    excerpt: opt(fd, "excerpt"),
    body,
    cover: isPhotoUrl(str(fd, "cover")) ? str(fd, "cover") : null,
    author: opt(fd, "author") ?? me.name,
    seo_title: opt(fd, "seo_title"),
    seo_description: opt(fd, "seo_description"),
    published,
    published_at: date && !Number.isNaN(date.getTime()) ? date : published ? new Date() : null,
    geo: geo || null,
  };
  let savedId = id;
  try {
    const sql = await db();
    const [clash] = await sql`select id from articles where category = ${category} and slug = ${slug} and id <> ${id ?? 0}`;
    if (clash) return { error: t("Статья с таким адресом в этом разделе уже есть. Измените адрес.") };
    if (id) {
      const before = await getArticle(id);
      if (!before) return { error: t("Статья не найдена: возможно, её уже удалили.") };
      // An unchanged date keeps its exact time, so the order of the list doesn't move on every save.
      if (before.published_at && dateRaw === before.published_at.toISOString().slice(0, 10)) row.published_at = before.published_at;
      await sql`update articles set ${sql({ ...row, texts: sql.json(otherTexts(fd, ARTICLE_TEXTS, before.texts) as never) })}, updated_at = now() where id = ${id}`;
      // The old address keeps working after a change of section or slug.
      if (before.published && (before.category !== category || before.slug !== slug)) {
        const from = `/ru/blog/${before.category}/${before.slug}/`;
        await sql`insert into redirects (from_path, to_path) values (${from}, ${`/ru/blog/${category}/${slug}/`})
                  on conflict (from_path) do update set to_path = excluded.to_path`;
        revalidateTag("redirects");
      }
    } else {
      const [r] = await sql`insert into articles ${sql({ ...row, texts: sql.json(otherTexts(fd, ARTICLE_TEXTS) as never) })} returning id`;
      savedId = r.id;
    }
  } catch (err) {
    return dbError(err);
  }
  await audit(me, id ? "article_update" : "article_create", `#${savedId} ${title}`);
  revalidateTag("articles");
  redirect(`/admin/articles/${savedId}/?saved=1`);
}

export async function deleteArticleAction(fd: FormData) {
  const me = await requireArea("articles", true);
  const id = Number(fd.get("id"));
  if (id) {
    const sql = await db();
    const [row] = await sql<{ title: string }[]>`delete from articles where id = ${id} returning title`;
    if (row) await audit(me, "article_delete", `#${id} ${row.title}`);
  }
  revalidateTag("articles");
  redirect("/admin/articles/");
}

export async function importBlogAction(): Promise<FormState> {
  const t = await adminT();
  const me = await may("articles");
  if (!me) return { error: VIEW_ONLY };
  try {
    const r = await importBlog(5);
    await audit(me, "blog_import", `${r.imported}`);
    revalidateTag("articles");
    revalidateTag("redirects");
    revalidatePath("/admin/articles/");
    const left = Math.max(0, r.total - r.done);
    const msg = t("Импортировано статей: {0}. Всего в блоге azpo.ru: {1}, осталось: {2}.", [r.imported, r.total, left]);
    return r.errors.length ? { error: `${msg} ${t("Ошибки: {0}", [r.errors.join("; ")])}` } : { ok: `${msg} ${left ? t("Нажмите ещё раз, чтобы продолжить.") : t("Готово.")}` };
  } catch (err) {
    console.error(err);
    return { error: t("Импорт не удался: {0}", [err instanceof Error ? err.message : String(err)]) };
  }
}

/* ───────────── SEO and redirects ───────────── */

export async function saveSeoAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may("seo");
  if (!me) return { error: VIEW_ONLY };
  const path = normalisePath(str(fd, "path"));
  if (!/^\/ru\//.test(path)) return { error: t("Адрес страницы должен начинаться с /ru/.") };
  const row = { path, title: opt(fd, "title"), description: opt(fd, "description"), h1: opt(fd, "h1"), intro: opt(fd, "intro"), noindex: fd.get("noindex") === "on" };
  if (!row.title && !row.description && !row.h1 && !row.intro && !row.noindex) return { error: t("Заполните хотя бы одно поле.") };
  try {
    const sql = await db();
    await sql`insert into seo_pages ${sql(row)} on conflict (path) do update set
      title = excluded.title, description = excluded.description, h1 = excluded.h1, intro = excluded.intro, noindex = excluded.noindex, updated_at = now()`;
  } catch (err) {
    return dbError(err);
  }
  await audit(me, "seo_save", path);
  revalidateTag("seo");
  revalidatePath("/admin/seo/", "layout");
  return { ok: t("Сохранено для {0}. Страница обновится на сайте в течение минуты.", [path]) };
}

export async function deleteSeoAction(fd: FormData) {
  const me = await requireArea("seo", true);
  const sql = await db();
  await sql`delete from seo_pages where path = ${str(fd, "path")}`;
  await audit(me, "seo_delete", str(fd, "path"));
  revalidateTag("seo");
  revalidatePath("/admin/seo/", "layout");
}

export async function saveRedirectAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may("redirects");
  if (!me) return { error: VIEW_ONLY };
  const from = normalisePath(str(fd, "from"));
  const toRaw = str(fd, "to");
  const to = /^https?:\/\//i.test(toRaw) ? toRaw : normalisePath(toRaw);
  if (from === "/" || from.startsWith("/admin/") || from.startsWith("/_next/")) return { error: t("С этого адреса редирект поставить нельзя.") };
  if (!toRaw || from === normalisePath(to)) return { error: t("Укажите, куда вести, — другой адрес.") };
  try {
    const sql = await db();
    const [loop] = await sql`select 1 from redirects where from_path = ${normalisePath(to)} and to_path = ${from}`;
    if (loop) return { error: t("Получится петля: обратный редирект уже есть.") };
    await sql`insert into redirects (from_path, to_path) values (${from}, ${to}) on conflict (from_path) do update set to_path = excluded.to_path`;
  } catch (err) {
    return dbError(err);
  }
  await audit(me, "redirect_save", `${from} → ${to}`);
  revalidateTag("redirects");
  revalidatePath("/admin/redirects/");
  return { ok: `${from} → ${to}` };
}

export async function deleteRedirectAction(fd: FormData) {
  const me = await requireArea("redirects", true);
  const sql = await db();
  await sql`delete from redirects where from_path = ${str(fd, "from")}`;
  await audit(me, "redirect_delete", str(fd, "from"));
  revalidateTag("redirects");
  revalidatePath("/admin/redirects/");
}

/* ───────────── Leads ───────────── */

export async function setLeadStatusAction(fd: FormData) {
  const me = await may("leads");
  if (!me) return;
  const id = Number(str(fd, "id"));
  const status = str(fd, "status");
  if (!Number.isInteger(id) || !isLeadStatus(status)) return;
  const was = (await getLead(id))?.status;
  if (!(await changeStatus(id, status, me.name || me.email))) return;
  await audit(me, "lead_status", `#${id} ${status}`);
  // A real client taken out of «Спам» gets an office and goes to Bitrix24 like any other lead.
  if (was === "spam") {
    await giveOffice(id);
    if ((await bitrixSettings()).on) await queueLead(id);
  }
  after(async () => {
    if (was === "spam") await flushLeads();
    await pushMoves();
  });
  revalidatePath("/admin/leads/");
}

/** Sends one lead to Bitrix24 by hand: it came before the connection was set up, or the site gave up on it. */
export async function leadToCrmAction(fd: FormData) {
  const me = await may("leads");
  if (!me) return;
  const id = Number(str(fd, "id"));
  if (!Number.isInteger(id) || !(await bitrixSettings()).on || !(await queueLead(id))) return;
  await audit(me, "lead_crm", `#${id}`);
  await flushLeads();
  revalidatePath("/admin/leads/");
}

/* ───────────── Staff ───────────── */

export async function addStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await ownerConfirmed();
  if (!me) return { error: t(NEED_CONFIRM) };
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = isRole(str(fd, "role")) ? str(fd, "role") : "manager";
  if (!name || !isEmail(email)) return { error: t("Укажите имя и e-mail.") };
  if (password) {
    const weak = await passwordProblem(password);
    if (weak) return { error: weak };
  }
  let token = "";
  try {
    const sql = await db();
    const [exists] = await sql`select 1 from staff where email = ${email}`;
    if (exists) return { error: t("Сотрудник с таким e-mail уже есть.") };
    const [row] = await sql<{ id: number }[]>`
      insert into staff (email, name, password_hash, role) values (${email}, ${name}, ${password ? await hashPassword(password) : NO_PASSWORD}, ${role}) returning id`;
    if (!password) token = await newInvite(row.id);
    await audit(me, "staff_add", `${email}, ${roleName(role as Role)}`);
  } catch (err) {
    return dbError(err);
  }
  revalidatePath("/admin/staff/");
  if (password) return { ok: t("Добавлен: {0}. Передайте пароль лично, не в общем чате.", [name]) };
  return { ok: t("Добавлен: {0}. Отправьте ссылку сотруднику лично (WhatsApp, Telegram): по ней сотрудник сам задаст пароль. Ссылка работает 7 дней и один раз.", [name]), link: await inviteLink(token) };
}

/** A new invitation link for a staff member, e.g. when they forgot the password. The old password keeps working until they set a new one. */
export async function inviteStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await ownerConfirmed();
  if (!me) return { error: t(NEED_CONFIRM) };
  const id = Number(fd.get("id"));
  if (!id || id === me.id) return { error: t("Сотрудник не найден.") };
  let token = "";
  try {
    const sql = await db();
    const [s] = await sql<{ email: string }[]>`select email from staff where id = ${id}`;
    if (!s) return { error: t("Сотрудник не найден.") };
    token = await newInvite(id);
    await audit(me, "staff_link", s.email);
  } catch (err) {
    return dbError(err);
  }
  revalidatePath("/admin/staff/");
  return { ok: t("Ссылка готова. Отправьте её сотруднику лично: по ней сотрудник задаст новый пароль. Работает 7 дней и один раз."), link: await inviteLink(token) };
}

/** The invitation page: the new staff member sets a password and is signed in. */
export async function acceptInviteAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const password = String(fd.get("password") ?? "");
  if (password !== String(fd.get("password2") ?? "")) return { error: t("Пароли не совпадают.") };
  const err = await acceptInvite(str(fd, "token"), password);
  if (err) return { error: err };
  redirect("/admin/login/second/");
}

/** Changes a staff member: name, e-mail, role and, if given, a new password (their sessions then end). */
export async function updateStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await ownerConfirmed();
  if (!me) return { error: t(NEED_CONFIRM) };
  const id = Number(fd.get("id"));
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const role = str(fd, "role");
  if (!id) return { error: t("Сотрудник не найден.") };
  if (!name || !isEmail(email)) return { error: t("Укажите имя и e-mail.") };
  if (!isRole(role)) return { error: t("Выберите роль.") };
  // Your own role and password are not changed here: that way the admin always keeps an owner,
  // and your own password is changed with the current one ("Сменить свой пароль").
  if (id === me.id && role !== me.role) return { error: t("Свою роль поменять нельзя: это может сделать другой владелец.") };
  if (id === me.id && password) return { error: t("Свой пароль меняйте в разделе «Сменить свой пароль».") };
  if (password) {
    const weak = await passwordProblem(password);
    if (weak) return { error: weak };
  }
  try {
    const sql = await db();
    const [taken] = await sql`select 1 from staff where email = ${email} and id <> ${id}`;
    if (taken) return { error: t("Сотрудник с таким e-mail уже есть.") };
    const [before] = await sql<{ email: string; name: string; role: Role }[]>`select email, name, role from staff where id = ${id}`;
    if (!before) return { error: t("Сотрудник не найден.") };
    await sql`update staff set name = ${name}, email = ${email}, role = ${role} where id = ${id}`;
    if (password) {
      await sql`update staff set password_hash = ${await hashPassword(password)} where id = ${id}`;
      await sql`delete from sessions where staff_id = ${id}`;
    }
    const what = [
      before.role !== role && `роль: ${roleName(before.role)} → ${roleName(role)}`,
      before.email !== email && `e-mail: ${before.email} → ${email}`,
      before.name !== name && `имя: ${name}`,
      password && "новый пароль",
    ].filter(Boolean);
    if (what.length) await audit(me, "staff_update", `${email}: ${what.join(", ")}`);
  } catch (err) {
    return dbError(err);
  }
  revalidatePath("/admin/staff/");
  return { ok: password ? t("Сохранено. Новый пароль передайте лично; старые входы закрыты.") : t("Сохранено.") };
}

export async function deleteStaffAction(fd: FormData) {
  const me = await ownerConfirmed();
  const id = Number(fd.get("id"));
  if (!me) redirect(`/admin/staff/${id}/`);
  if (id && id !== me.id) {
    const sql = await db();
    const [row] = await sql<{ email: string }[]>`delete from staff where id = ${id} returning email`;
    if (row) await audit(me, "staff_delete", row.email);
  }
  revalidatePath("/admin/staff/");
  redirect("/admin/staff/");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  const sql = await db();
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from staff where id = ${me.id}`;
  if (!row || !(await verifyPassword(current, row.password_hash))) return { error: t("Текущий пароль неверный.") };
  const weak = await passwordProblem(next);
  if (weak) return { error: weak };
  await sql`update staff set password_hash = ${await hashPassword(next)} where id = ${me.id}`;
  // Other devices are signed out; this one gets a fresh session.
  await sql`delete from sessions where staff_id = ${me.id}`;
  await startSession(me.id);
  await audit(me, "password_change");
  return { ok: t("Пароль изменён. На других устройствах нужно войти заново.") };
}

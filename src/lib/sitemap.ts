// XML sitemaps (spec 11.2): an index plus one file per page group and language,
// each <url> with its hreflang alternates. Only canonical, indexable 200 pages go in.
import { getAllProperties } from "./api";
import { allListings, geoIndex, indexMin, isIndexable, kindOf, listingPath } from "./catalog";
import { hasCityPage } from "./city-pages";
import { GER_LANGS, LANGS, NOT_EN, inLang, languageAlternates, stripLang, type Lang } from "./i18n";
import { cardPath } from "./paths";
import { R } from "./routes";
import { vacancySlugs } from "./vacancies";
import { SERVICES } from "./services";
import { AREA_PAGES } from "./areas/slugs";
import { FA_SLUGS } from "./guide/fa-slugs";
import { GUIDE_SLUGS } from "./guide/menu";
import { PRICE_SLUGS } from "./prices/slugs";
import { LEADER_SLUG } from "./leader";
import { OFFICES } from "./offices";
import { absUrl, baseFor } from "./domains";
import { articleLangs, publishedArticles, type ArticleRow } from "./admin/articles";
import { objectLangs } from "./admin/objects";
import { BLOG_CATEGORIES, blogPath } from "./blog";

export const GROUPS = ["categories", "objects", "complexes", "blog", "static"] as const;
export type Group = (typeof GROUPS)[number];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const abs = (path: string) => esc(path.startsWith("http") ? path : absUrl(path));

/** A page; `langs` are the languages it exists in (all by default), for its hreflang links. */
type Entry = string | { path: string; lastmod?: Date; langs?: Lang[] };

function urlset(entries: Entry[]) {
  const rows = entries.map((e) => {
    const p = typeof e === "string" ? e : e.path;
    const mod = typeof e === "string" || !e.lastmod || Number.isNaN(e.lastmod.getTime()) ? "" : `<lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>`;
    const langs = typeof e === "string" ? undefined : e.langs;
    const alts = Object.entries(languageAlternates(stripLang(p), langs))
      .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${abs(href)}"/>`)
      .join("");
    return `<url><loc>${abs(p)}</loc>${mod}${alts}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join("\n")}\n</urlset>\n`;
}

/** Whether a group has a page in a language. */
const hasLang = (entries: Entry[], lang: Lang) => entries.some((e) => typeof e === "string" || !e.langs || e.langs.includes(lang));

/** The index of the files of the given languages (each domain lists its own). */
export async function sitemapIndex(langs: readonly Lang[] = LANGS) {
  const paths = Object.fromEntries(await Promise.all(GROUPS.map(async (g) => [g, await groupPaths(g)] as const))) as Record<Group, Entry[]>;
  // Russian files always (a failed data source must not drop them for search engines). Another language only when
  // it has a page: no object has an English description yet, and Google counts an empty sitemap as an error.
  const files = langs.flatMap((l) =>
    GROUPS.filter((g) => l === "ru" || hasLang(paths[g], l)).map((g) => `${baseFor(l)}/sitemap-${g}-${l}.xml`),
  );
  const rows = files.map((f) => `<sitemap><loc>${abs(f)}</loc></sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</sitemapindex>\n`;
}

/**
 * Russian pages of one group. Articles carry <lastmod> (their last edit in the admin); objects don't have a reliable
 * change date yet (the azpo.ru API has none), so for them it is left out rather than invented.
 * Paths are built in Russian here and moved to the language of the file by sitemapXml.
 */
export async function groupPaths(group: Group): Promise<Entry[]> {
  if (group === "static") {
    const services: Entry[] = SERVICES.filter((s) => s.slug !== "transfer").map((s) => (s.ruOnly ? { path: R.service(s.slug), langs: NOT_EN } : R.service(s.slug)));
    const vacancies: Entry[] = (await vacancySlugs()).map((v) => ({ path: R.vacancy(v.slug), langs: v.langs }));
    return [R.home, R.services, ...services, R.transfer, ...GUIDE_SLUGS.map((s) => R.guidePage(s)), ...FA_SLUGS.map((s): Entry => ({ path: R.guidePage(s), langs: ["fa"] })), ...PRICE_SLUGS.map((s) => R.pricesCity(s)), { path: R.faq, langs: NOT_EN }, { path: R.kazakhstan, langs: ["ru"] }, { path: R.germany, langs: GER_LANGS }, R.about, R.team, R.member(LEADER_SLUG), R.careers, ...vacancies, R.reviews, R.contacts, ...OFFICES.map((o) => R.office(o.id)), R.privacy];
  }
  if (group === "blog") {
    // An article is listed in the languages it is written in; the guides to the districts of Antalya are in all of them.
    const articles = await publishedArticles();
    const langsOf = (rows: ArticleRow[]) => LANGS.filter((l) => rows.some((a) => articleLangs(a).includes(l)));
    const sections = BLOG_CATEGORIES.map((c) => ({ path: blogPath(c.slug), langs: langsOf(articles.filter((a) => a.category === c.slug)) })).filter((s) => s.langs.length);
    return [{ path: blogPath(), langs: langsOf(articles) }, ...sections, ...AREA_PAGES.map((s) => R.area(s)), ...articles.map((a) => ({ path: blogPath(a.category, a.slug), lastmod: new Date(a.updated_at), langs: articleLangs(a) }))];
  }
  const all = await getAllProperties();
  if (group === "categories") {
    const geo = geoIndex(all);
    return [...new Set(allListings(all, geo).filter((l) => l.count > 0 && isIndexable(kindOf(l.q), l.count, l.parentCount, hasCityPage(l.q), indexMin(l.q))).map((l) => listingPath(l.q)))];
  }
  // An object's page is in the sitemap of a language only when it has a description in it.
  const langs = await objectLangs();
  return all
    .filter((p) => p.isProject === (group === "complexes"))
    .map((p) => ({ path: cardPath(p, "ru"), langs: ["ru", ...(langs.get(p.id) ?? [])] as Lang[] }));
}

export async function sitemapXml(group: Group, lang: Lang = "ru") {
  const entries = (await groupPaths(group))
    .map((e) => (typeof e === "string" ? { path: e } : e))
    .filter((e) => !e.langs || e.langs.includes(lang))
    .map((e) => ({ ...e, path: inLang(e.path, lang) }));
  return urlset(entries);
}

export const xmlResponse = (body: string) =>
  new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=3600" } });

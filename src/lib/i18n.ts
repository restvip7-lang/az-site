// Language versions and hreflang (spec 4). Each language has its own URL prefix (/ru/…, /en/…), the
// language of a page is taken only from the URL. hreflang links only pages that exist in both languages:
// a page without a translation (a blog article, an object without an English description) names only itself.
// With two domains (domains.ts) the links are absolute: Russian on azpo.ru, the rest on azpo.com.
import { baseFor, splitDomains } from "./domains";
import { AREA_PAGES } from "./areas/slugs";
import { FA_SLUGS } from "./guide/fa-slugs";
import { DEFAULT_LANG, LANGS, LANG_PREFIX, curLang, isLang, type Lang } from "./lang";

export { LANGS, DEFAULT_LANG, isLang, type Lang };
export const OG_LOCALE: Record<Lang, string> = { ru: "ru_RU", en: "en_US", fa: "fa_IR", de: "de_DE" };
/** Languages of the sections that were never written in English (the blog, FAQ, some services). */
export const NOT_EN: Lang[] = ["ru", "fa", "de"];

/** "/ru/turkey/alanya/" → "/turkey/alanya/". */
export const stripLang = (path: string) => path.replace(new RegExp(`${LANG_PREFIX.source}(?=/)`), "");
/** The same page in another language: "/ru/turkey/alanya/" → "/en/turkey/alanya/". */
export const inLang = (path: string, lang: Lang) => `/${lang}${stripLang(path)}`;

/** Sections that do not exist in English (the blog without the guides to the districts of Antalya, FAQ and the services marked ruOnly in lib/services). */
const NO_EN = new RegExp(`^/(blog(?!/area-guides/(${AREA_PAGES.join("|")})/)|faq|services/(viewing-tour|online-viewing|legal-consultation|sell-property))/`);

/** Sections that exist in Russian only. */
const ONLY_RU = /^\/kazakhstan\//;

/** Languages of the page for buyers from Germany. */
export const GER_LANGS: Lang[] = ["de", "ru"];
const GERMANY = /^\/germany\//;

/** Guide pages that exist in Persian only. */
const ONLY_FA = new RegExp(`^/guide/(${FA_SLUGS.join("|")})/$`);

/** The page in another language for the language switch; a page without an English version leads to the English home, a Persian-only one to the guide. */
export function langHref(path: string, to: Lang) {
  const bare = path.replace(LANG_PREFIX, "") || "/";
  const rest = bare.endsWith("/") ? bare : `${bare}/`;
  if ((to === "en" && NO_EN.test(rest)) || (to !== "ru" && ONLY_RU.test(rest)) || (!GER_LANGS.includes(to) && GERMANY.test(rest))) return `/${to}/`;
  if (to !== "fa" && ONLY_FA.test(rest)) return `/${to}/guide/`;
  return `/${to}${rest}`;
}

/**
 * hreflang set for a path; `langs` are the languages the page exists in (all by default).
 * x-default, the page for readers of any other language: on one domain the Russian version (azpo.ru is a
 * Russian-language domain); with azpo.com the English one, when there is one.
 */
export function languageAlternates(pathWithoutLang: string, langs: readonly Lang[] = LANGS) {
  const split = splitDomains();
  const href = (l: Lang) => `${split ? baseFor(l) : ""}/${l}${pathWithoutLang}`;
  const out: Record<string, string> = Object.fromEntries(langs.map((l) => [l, href(l)]));
  if (langs.length > 1) {
    const def: Lang = split && langs.includes("en") ? "en" : langs.includes(DEFAULT_LANG) ? DEFAULT_LANG : langs[0];
    out["x-default"] = href(def);
  }
  return out;
}

/** Canonical + hreflang for metadata.alternates (the canonical is resolved against the language's own domain). */
export function alternates(path: string, langs: readonly Lang[] = LANGS) {
  return { canonical: path, languages: languageAlternates(stripLang(path), langs) };
}

/** Only the current language: a page that has no translation. */
export const onlyThisLanguage = (): Lang[] => [curLang()];

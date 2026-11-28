// Language versions and hreflang (spec 4). Each language has its own URL prefix (/ru/…, /en/…), the
// language of a page is taken only from the URL. hreflang links only pages that exist in both languages:
// a page without a translation (a blog article, an object without an English description) names only itself.
import { DEFAULT_LANG, LANGS, curLang, isLang, type Lang } from "./lang";

export { LANGS, DEFAULT_LANG, isLang, type Lang };
export const OG_LOCALE: Record<Lang, string> = { ru: "ru_RU", en: "en_US" };

/** "/ru/turkey/alanya/" → "/turkey/alanya/". */
export const stripLang = (path: string) => path.replace(/^\/(ru|en)(?=\/)/, "");
/** The same page in another language: "/ru/turkey/alanya/" → "/en/turkey/alanya/". */
export const inLang = (path: string, lang: Lang) => `/${lang}${stripLang(path)}`;

/** hreflang set for a path; `langs` are the languages the page exists in (all by default). */
export function languageAlternates(pathWithoutLang: string, langs: readonly Lang[] = LANGS) {
  const out: Record<string, string> = Object.fromEntries(langs.map((l) => [l, `/${l}${pathWithoutLang}`]));
  // x-default: the Russian version (azpo.ru is a Russian-language domain), or the only one there is.
  if (langs.length > 1) out["x-default"] = `/${langs.includes(DEFAULT_LANG) ? DEFAULT_LANG : langs[0]}${pathWithoutLang}`;
  return out;
}

/** Canonical + hreflang for metadata.alternates. */
export function alternates(path: string, langs: readonly Lang[] = LANGS) {
  return { canonical: path, languages: languageAlternates(stripLang(path), langs) };
}

/** Only the current language: a page that has no translation. */
export const onlyThisLanguage = (): Lang[] => [curLang()];

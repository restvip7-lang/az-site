// The site's languages, without anything else, so the middleware can use the list too.
// Russian lives on azpo.ru, every other language on the international domain (see domains.ts).
export const LANGS = ["ru", "en", "fa", "de"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ru";
export const isLang = (v: unknown): v is Lang => (LANGS as readonly unknown[]).includes(v);
/** The language of a stored record, "en-US" → "en"; anything unknown is Russian. */
export const langOr = (v?: string | null): Lang => { const l = v?.slice(0, 2); return isLang(l) ? l : DEFAULT_LANG; };
/** Matches a language prefix at the start of a path: "/en/…", "/ru". */
export const LANG_PREFIX = new RegExp(`^/(${LANGS.join("|")})(?=/|$)`);
/** Writing direction of a language. */
export const dirOf = (lang: Lang) => (lang === "fa" ? "rtl" : "ltr");
/** Persian numbers keep Latin digits in the code: the Persian font draws them as ۰–۹. */
const NUMBERS: Record<Lang, string> = { ru: "ru-RU", en: "en-US", fa: "fa-IR-u-ca-gregory-nu-latn", de: "de-DE" };
export const numberLocale = (lang: Lang) => NUMBERS[lang];
export const dateLocale = (lang: Lang) => (lang === "en" ? "en-GB" : NUMBERS[lang]);

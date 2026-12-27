// The site's languages, without anything else, so the middleware can use the list too.
// Russian lives on azpo.ru, every other language on the international domain (see domains.ts).
export const LANGS = ["ru", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ru";
export const isLang = (v: unknown): v is Lang => (LANGS as readonly unknown[]).includes(v);
/** Matches a language prefix at the start of a path: "/en/…", "/ru". */
export const LANG_PREFIX = new RegExp(`^/(${LANGS.join("|")})(?=/|$)`);

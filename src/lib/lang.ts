// The language of the page being rendered. It comes only from the URL prefix (/ru/…, /en/…): every page,
// layout and generateMetadata calls setLang() with its [lang] param before rendering, and the helpers
// below read it. React's cache() keeps the value per request on the server. Route handlers have no
// React request scope (cache() doesn't remember anything there), so they wrap their work in withLang().
// Client components don't share either store: they get the language from the URL with useLang()
// (src/lib/use-lang.ts) or by props.
import { cache } from "react";

export const LANGS = ["ru", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "ru";
export const isLang = (v: unknown): v is Lang => (LANGS as readonly unknown[]).includes(v);

type Store = { lang: Lang };
const fresh = (): Store => ({ lang: DEFAULT_LANG });
const perRender: () => Store = typeof cache === "function" ? cache(fresh) : fresh;

// Next.js puts Node's AsyncLocalStorage on globalThis on the server; it is absent in the browser.
type Als = { getStore(): Store | undefined; run<T>(s: Store, fn: () => T): T };
const AlsClass = (globalThis as { AsyncLocalStorage?: new () => Als }).AsyncLocalStorage;
const perCall: Als | null = typeof window === "undefined" && AlsClass ? new AlsClass() : null;

const store = (): Store => perCall?.getStore() ?? perRender();

/** Runs fn (a route handler's work) with the given language. */
export function withLang<T>(lang: string | undefined, fn: () => T): T {
  const s: Store = { lang: isLang(lang) ? lang : DEFAULT_LANG };
  return perCall ? perCall.run(s, fn) : fn();
}

/** Sets the language of this request (from the [lang] route param). */
export function setLang(lang: string | undefined) {
  store().lang = isLang(lang) ? lang : DEFAULT_LANG;
}

/** The language of the page being rendered on the server. */
export const curLang = (): Lang => store().lang;
export const isEn = () => curLang() === "en";

/** The Russian or English text, for the language of the page: tr("Главная", "Home"). */
export const tr = (ru: string, en: string) => (curLang() === "en" ? en : ru);

/** Same for an explicit language (client components, route handlers). */
export const trIn = (lang: Lang, ru: string, en: string) => (lang === "en" ? en : ru);

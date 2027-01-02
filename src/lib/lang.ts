// The language of the page being rendered. It comes only from the URL prefix (/ru/…, /en/…): every page,
// layout and generateMetadata calls setLang() with its [lang] param before rendering, and the helpers
// below read it. React's cache() keeps the value per request on the server. Route handlers have no
// React request scope (cache() doesn't remember anything there), so they wrap their work in withLang().
// Client components don't share either store: they get the language from the URL with useLang()
// (src/lib/use-lang.ts) or by props.
import { cache } from "react";

import { DEFAULT_LANG, LANGS, LANG_PREFIX, dateLocale, dirOf, isLang, numberLocale, type Lang } from "./langs";

export { DEFAULT_LANG, LANGS, LANG_PREFIX, dirOf, isLang, type Lang };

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

/** Between the words of a list. */
export const comma = (lang: Lang) => (lang === "fa" ? "، " : ", ");
/** Between the parts of a line. Next to a Persian number the middle dot reads as one more zero. */
export const dot = (lang: Lang) => (lang === "fa" ? "|" : "·");

const TOPIC = " // ";
/** What a request is about: in Russian for the managers, then in the visitor's words. */
export const bothTopics = (ru: string, own: string) => (own === ru ? ru : ru + TOPIC + own);
/** The same for a page of the given language; the managers read English as it is. */
export const topic = (lang: Lang, ru: string, own: string) => (lang === "en" ? own : bothTopics(ru, own));
/** The visitor's part of a topic. */
export const ownTopic = (s: string) => s.split(TOPIC).at(-1)!;

/** The language of the page being rendered on the server. */
export const curLang = (): Lang => store().lang;
export const isEn = () => curLang() === "en";
/** topic() of a text that is written by the language of the page. */
export const topicHere = (fn: () => string) => topic(curLang(), withLang("ru", fn), fn());
/** Every language but Russian: pages built from the English texts. */
export const notRu = () => curLang() !== "ru";
export const locale = (lang: Lang = curLang()) => numberLocale(lang);
export const dayLocale = (lang: Lang = curLang()) => dateLocale(lang);

/**
 * Texts of the languages after Russian and English, by the English text: src/lib/words/<lang>.json. The server reads
 * the whole file; the browser gets the part its components need, and only on pages of that language (components/Words.tsx).
 */
type Words = Record<string, string>;
const WORDS: Partial<Record<Lang, Words>> =
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  typeof window === "undefined" ? { fa: require("./words/fa.json") as Words } : {};
export const addWords = (lang: Lang, words: Words) => { WORDS[lang] = words; };
export const hasWords = (lang: Lang) => lang === "ru" || lang === "en" || !!WORDS[lang];

/** Texts with numbers or names inside can't be looked up: they bring the other languages along. */
export type More = Partial<Record<Exclude<Lang, "ru" | "en">, string>>;

/** After a Persian word "2+1" would be drawn as "1+2": an invisible left-to-right mark keeps the order. */
export const keepPlus = (s: string) => s.replace(/\u200e?(\d\+\d)/g, "\u200e$1");

/** The text for an explicit language (client components, route handlers). */
export const trIn = (lang: Lang, ru: string, en: string, more?: More) =>
  lang === "ru" ? ru : lang === "en" ? en : keepPlus(more?.[lang] ?? WORDS[lang]?.[en] ?? en);

/** The text for the language of the page: tr("Главная", "Home"). */
export const tr = (ru: string, en: string, more?: More) => trIn(curLang(), ru, en, more);

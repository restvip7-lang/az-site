// The admin speaks Russian, Turkish or English, as each person chooses. Texts are written in Russian in the code
// and looked up in STRINGS; a text without a translation stays Russian. Placeholders: {0}, {1}… or {name}.
import { STRINGS } from "./strings";

export const LANGS = [
  { id: "ru", name: "Русский", short: "RU" },
  { id: "tr", name: "Türkçe", short: "TR" },
  { id: "en", name: "English", short: "EN" },
] as const;
export type Lang = (typeof LANGS)[number]["id"];
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.id === v);
export const LANG_COOKIE = "azpo_admin_lang";
/** The language is not a secret: a year, the whole admin, readable by the page. */
export const LANG_COOKIE_OPTIONS = { path: "/admin", maxAge: 365 * 86400, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };

const DICT: Record<"tr" | "en", Map<string, string>> = { tr: new Map(), en: new Map() };
for (const [ru, tr, en] of STRINGS) {
  if (tr) DICT.tr.set(ru, tr);
  if (en) DICT.en.set(ru, en);
}

export type Vars = (string | number | null | undefined)[] | Record<string, string | number | null | undefined>;
export type T = (ru: string, vars?: Vars) => string;

const fill = (text: string, vars: Vars) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = (vars as Record<string, unknown>)[k];
    return v === undefined || v === null ? "" : String(v);
  });

export function translate(lang: Lang, ru: string, vars?: Vars): string {
  if (lang === "ru") return vars ? fill(ru, vars) : ru;
  const found = DICT[lang].get(ru);
  if (found !== undefined) return vars ? fill(found, vars) : found;
  // A message built elsewhere (an error from a service, a result with numbers in it): find its pattern.
  return !vars && CYR.test(ru) ? loose(lang, ru) : vars ? fill(ru, vars) : ru;
}

const CYR = /[А-Яа-яЁё]/;
type Pattern = { re: RegExp; names: string[]; ru: string };
let patterns: Pattern[] | null = null;
const seen: Record<"tr" | "en", Map<string, string>> = { tr: new Map(), en: new Map() };

/** Keys with {placeholders} as patterns, the most specific first; a key that is only placeholders and signs matches anything and is left out. */
function allPatterns(): Pattern[] {
  if (patterns) return patterns;
  patterns = STRINGS.filter(([ru]) => /\{\w+\}/.test(ru) && CYR.test(ru.replace(/\{\w+\}/g, "")))
    .map(([ru]) => {
      const names: string[] = [];
      const body = ru.split(/(\{\w+\})/).map((part) => {
        const m = /^\{(\w+)\}$/.exec(part);
        if (m) { names.push(m[1]); return "([\\s\\S]*?)"; }
        return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("");
      return { re: new RegExp(`^${body}$`), names, ru };
    })
    .sort((a, b) => b.ru.replace(/\{\w+\}/g, "").length - a.ru.replace(/\{\w+\}/g, "").length);
  return patterns;
}

function one(lang: "tr" | "en", text: string): string | null {
  const exact = DICT[lang].get(text);
  if (exact !== undefined) return exact;
  for (const p of allPatterns()) {
    const m = p.re.exec(text);
    if (!m) continue;
    const target = DICT[lang].get(p.ru);
    if (target === undefined) continue;
    const vars: Record<string, string> = {};
    p.names.forEach((n, i) => { vars[n] = DICT[lang].get(m[i + 1]) ?? m[i + 1]; });
    return fill(target, vars);
  }
  return null;
}

/** The whole text, else sentence by sentence; what has no translation stays as it is. Remembered for next time. */
function loose(lang: "tr" | "en", text: string): string {
  const cached = seen[lang].get(text);
  if (cached !== undefined) return cached;
  let out = one(lang, text);
  if (out === null) {
    const parts = text.split(/(?<=[.!?:])\s+/);
    out = parts.length > 1 ? parts.map((p) => one(lang, p) ?? p).join(" ") : text;
  }
  if (seen[lang].size > 2000) seen[lang].clear();
  seen[lang].set(text, out);
  return out;
}

/** The first of the browser's languages that the admin speaks; Russian otherwise. */
export function fromAcceptLanguage(header: string | null | undefined): Lang {
  const wanted = (header ?? "")
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { lang: tag.split("-")[0], q: Number.isFinite(q) ? q : 0, i };
    })
    .filter((x) => x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  return wanted.map((x) => x.lang).find(isLang) ?? "ru";
}

export const translator = (lang: Lang): T => (ru, vars) => translate(lang, ru, vars);

/** Dates and numbers in the person's language. */
export const LOCALE: Record<Lang, string> = { ru: "ru-RU", tr: "tr-TR", en: "en-GB" };

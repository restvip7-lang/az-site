// Formatting helpers safe for client components (pass the language there: on the client curLang() is always "ru").
import { curLang, locale, trIn, type Lang } from "./lang";

export function formatPrice(value: number | null, currency: "USD" | "EUR", lang: Lang = curLang()) {
  if (!value) return trIn(lang, "Цена по запросу", "Price on request");
  if (lang === "fa") return money(value, currency, lang);
  return new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** A number in the page language: 12 500 / 12,500. */
export const num = (n: number, lang: Lang = curLang()) => n.toLocaleString(locale(lang));

/** 2.5 км / 2.5 km. */
export const kmText = (n: number, lang: Lang = curLang()) => `${n.toLocaleString(locale(lang))} ${trIn(lang, "км", "km")}`;

export type Cur = "EUR" | "USD" | "TRY" | "RUB" | "KZT" | "IRT";
const SIGNS: Record<Cur, string> = { EUR: "€", USD: "$", TRY: "₺", RUB: "₽", KZT: "₸", IRT: "تومان" };
const NAMES_FA: Record<Cur, string> = { EUR: "یورو", USD: "دلار", TRY: "لیر", RUB: "روبل", KZT: "تنگه", IRT: "تومان" };
/** An amount with its currency: 12 500 € / €12,500 / ۱۲,۵۰۰ یورو. */
export const withCur = (text: string, cur: Cur = "EUR", lang: Lang = curLang()) =>
  lang === "en" ? `${SIGNS[cur]}${text}` : `${text}\u00a0${lang === "fa" ? NAMES_FA[cur] : SIGNS[cur]}`;
export const money = (n: number, cur: Cur = "EUR", lang: Lang = curLang()) => withCur(num(n, lang), cur, lang);

/** Russian plural: plural(21, ["объект", "объекта", "объектов"]) → "объект". */
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** English and German plural: pluralEn(2, "property", "properties") → "properties". */
export const pluralEn = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const objects = (n: number, lang: Lang = curLang()) =>
  lang === "fa" ? `${num(n, lang)} ملک` : lang === "de" ? `${num(n, lang)} ${pluralEn(n, "Immobilie", "Immobilien")}` : lang === "en" ? `${n} ${pluralEn(n, "property", "properties")}` : `${n} ${plural(n, ["объект", "объекта", "объектов"])}`;

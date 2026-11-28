// Formatting helpers safe for client components (pass the language there: on the client curLang() is always "ru").
import { curLang, type Lang } from "./lang";

export function formatPrice(value: number | null, currency: "USD" | "EUR", lang: Lang = curLang()) {
  if (!value) return lang === "en" ? "Price on request" : "Цена по запросу";
  return new Intl.NumberFormat(lang === "en" ? "en-US" : "ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** A number in the page language: 12 500 / 12,500. */
export const num = (n: number, lang: Lang = curLang()) => n.toLocaleString(lang === "en" ? "en-US" : "ru-RU");

/** Russian plural: plural(21, ["объект", "объекта", "объектов"]) → "объект". */
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** English plural: pluralEn(2, "property", "properties") → "properties". */
export const pluralEn = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const objects = (n: number, lang: Lang = curLang()) =>
  lang === "en" ? `${n} ${pluralEn(n, "property", "properties")}` : `${n} ${plural(n, ["объект", "объекта", "объектов"])}`;

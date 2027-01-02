"use client";
import { formatPrice, money } from "@/lib/format";
import { convert, useCur, useRates } from "@/lib/currency";
import { useLang } from "@/lib/use-lang";
import { useTick } from "@/lib/use-tick";
import { locale, trIn } from "@/lib/lang";

/**
 * A price in the visitor's currency (euros by default). A price listed in another currency is converted
 * and marked "≈"; the listed price is in the tooltip. Until a rate is known, the listed price shows.
 * approx: the value is itself an estimate (an average), so it carries "≈" in its own currency too.
 * to: the upper end of a range, "12 600–13 900 €".
 */
export default function Price({ value, to, currency, approx = false }: { value: number | null; to?: number; currency: "USD" | "EUR"; approx?: boolean }) {
  const lang = useLang();
  const cur = useCur();
  const tick = useTick(cur);
  const other = !!value && cur !== currency;
  const r = useRates(other && cur !== "EUR" && cur !== "USD");
  const v = other ? convert(value!, currency, cur, r) : null;
  const v2 = other && to ? convert(to, currency, cur, r) : null;
  /** Two ends share one currency sign: before the first in English, after the second in Russian. */
  const span = (a: number, b: number | null | undefined, one: (n: number) => string) => {
    if (!b || b <= a) return one(a);
    const bare = (n: number) => n.toLocaleString(locale(lang));
    return lang === "en" ? `${one(a)}–${bare(b)}` : `${bare(a)}–${one(b)}`;
  };
  const listed = value ? span(value, to, (n) => formatPrice(n, currency, lang)) : formatPrice(value, currency, lang);
  // A new currency is an answer to the visitor's choice: the price ticks in.
  if (v === null) return <span key={cur} className={`${tick} inline-block`}>{approx && value ? "≈\u00a0" : ""}{listed}</span>;
  const intl = new Intl.NumberFormat(locale(lang), { style: "currency", currency: cur, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
  const text = span(v, v2, (n) => (lang === "fa" ? money(Math.round(n), cur, lang) : intl.format(n)));
  const src = cur === "EUR" || cur === "USD" ? trIn(lang, "По курсу ЕЦБ", "At the ECB rate") : trIn(lang, "По курсу ЦБ РФ", "At the Bank of Russia rate");
  const title = `${src}. ${trIn(lang, "Исходная цена", "Listed price")}: ${listed}`;
  return <span key={cur} title={title} className={`${tick} inline-block`}>≈&nbsp;{text}</span>;
}

"use client";
import { formatPrice } from "@/lib/format";
import { convert, useCur, useRates } from "@/lib/currency";
import { useLang } from "@/lib/use-lang";

/**
 * A price as listed (€ or $), or converted to the visitor's currency with "≈" once the rates are in.
 * The server renders the listed price; the switch only changes it in the browser.
 */
export default function Price({ value, currency }: { value: number | null; currency: "USD" | "EUR" }) {
  const lang = useLang();
  const cur = useCur();
  const other = !!value && !!cur && cur !== currency;
  const r = useRates(other);
  if (!other || !r) return <>{formatPrice(value, currency, lang)}</>;
  const v = convert(value!, currency, cur!, r);
  const text = new Intl.NumberFormat(lang === "en" ? "en-US" : "ru-RU", { style: "currency", currency: cur!, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(v);
  const title = lang === "en" ? `At the Bank of Russia rate. Listed price: ${formatPrice(value, currency, lang)}` : `По курсу ЦБ РФ. Цена объекта: ${formatPrice(value, currency, lang)}`;
  return <span title={title}>≈&nbsp;{text}</span>;
}

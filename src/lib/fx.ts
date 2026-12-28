import { unstable_cache } from "next/cache";

// Objects are priced in USD or EUR. Landing pages like "до 100 000 €" and the price statistics
// compare them in euros, using the ECB reference rate (refreshed daily; else the Bank of Russia cross rate).
const FALLBACK_EUR_PER_USD = 0.935;

async function loadRate(): Promise<number> {
  try {
    const res = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { signal: AbortSignal.timeout(5_000) });
    const xml = await res.text();
    const usd = Number(xml.match(/currency='USD' rate='([\d.]+)'/)?.[1]);
    if (usd > 0) return 1 / usd;
  } catch {
    /* the ECB is not reachable from every server: the Bank of Russia rates give the same cross rate */
  }
  try {
    const r = await loadRub();
    return r.USD / r.EUR;
  } catch {
    return FALLBACK_EUR_PER_USD;
  }
}

export const getEurPerUsd = unstable_cache(loadRate, ["eur-per-usd"], { revalidate: 86_400 });

/** Roubles per unit of a currency from the Bank of Russia (EUR, USD, KZT, TRY), or null when it can't be reached. */
export type RubRates = Record<"EUR" | "USD" | "KZT" | "TRY", number>;

async function loadRub(): Promise<RubRates> {
  const res = await fetch("https://www.cbr.ru/scripts/XML_daily.asp", { signal: AbortSignal.timeout(5_000) });
  const xml = await res.text();
  const rate = (code: string) => {
    const m = xml.match(new RegExp(`<CharCode>${code}</CharCode>\\s*<Nominal>(\\d+)</Nominal>[\\s\\S]*?<Value>([\\d,]+)</Value>`));
    return m ? Number(m[2].replace(",", ".")) / Number(m[1]) : NaN;
  };
  const r = { EUR: rate("EUR"), USD: rate("USD"), KZT: rate("KZT"), TRY: rate("TRY") };
  if (!Object.values(r).every((v) => v > 0)) throw new Error("cbr: no rates");
  return r;
}

// A failure is not cached: the next request tries again, and the page shows no conversion meanwhile.
const cachedRub = unstable_cache(loadRub, ["rub-rates"], { revalidate: 43_200 });
export const getRubRates = () => cachedRub().catch(() => null);

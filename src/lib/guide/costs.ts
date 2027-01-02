// What a purchase costs on top of the price: the amounts behind the calculator and the texts of the guide.
// Checked on 02.01.2027. The lira amounts change every January: check the tariffs again and edit them here.

export const COSTS_CHECKED = "2027-01-02";

/** Title deed fee, both halves together (law 492: 2% from the buyer and 2% from the seller). */
export const DEED_FEE = 0.04;
/** Land registry service fee for one property in Alanya and Antalya (coefficient 3 × 2,847), tariff of 2027, lira. */
export const OFFICE_FEE = 8541;
/** The same tariff, section 1.10.2: a fixed extra when one of the parties is a foreigner, per property, lira. */
export const FOREIGN_FEE = 26676;
/** Earthquake insurance (DASK) of a concrete building, lira per m² a year: the calmest and the riskiest zone. */
export const DASK_M2 = [9, 36] as const;
/** The least a licensed valuation of a home under 150 m² costs in 2027 (SPK tariff with VAT), and the usual top, lira. */
export const VALUATION = [25740, 34500] as const;

/** Lira amounts of the market, not set by any tariff. */
export const TRANSLATOR = [3000, 8000] as const;
export const PAPERS = [1000, 2500] as const;
export const PROXY = [3000, 25000] as const;
export const ISKAN = [0, 40000] as const;
/** Water and electricity in the buyer's name: a new flat and a flat that already had an owner. */
export const UTILITIES_NEW = [6700, 17100] as const;
export const UTILITIES_RESALE = [2400, 12800] as const;
/** The bank's cost of the currency certificate (DAB), euros. */
export const CERTIFICATE_EUR = [150, 600] as const;

/** Monthly fee (aidat) of a home in a complex with a pool in Alanya, as usual there, lira. */
export const AIDAT = [1500, 5000] as const;

/** Property prices from which the residence permit and citizenship are possible, dollars. */
export const RESIDENCE_USD = 200_000;
export const CITIZENSHIP_USD = 400_000;

export type CostKey = "deed" | "office" | "certificate" | "translator" | "papers" | "dask" | "utilities" | "iskan" | "proxy" | "valuation";
export interface CostInput {
  /** Price in euros. */
  price: number;
  area: number;
  isNew: boolean;
  /** The buyer pays both halves of the deed fee, as is usual in practice. */
  wholeFee: boolean;
  remote: boolean;
  citizenship: boolean;
}
export interface CostRow {
  key: CostKey;
  /** Euros. */
  min: number;
  max: number;
  /** Set by a law or a tariff, not by the market. */
  official: boolean;
}

export function purchaseCosts(i: CostInput, tryPerEur: number): { rows: CostRow[]; min: number; max: number } {
  const rows: CostRow[] = [];
  const eur = (key: CostKey, min: number, max = min, official = false) => rows.push({ key, min, max, official });
  const lira = (key: CostKey, [min, max]: readonly [number, number], official = false) => eur(key, min / tryPerEur, max / tryPerEur, official);
  eur("deed", i.price * (i.wholeFee ? DEED_FEE : DEED_FEE / 2), undefined, true);
  lira("office", [OFFICE_FEE + FOREIGN_FEE, OFFICE_FEE + FOREIGN_FEE], true);
  eur("certificate", ...CERTIFICATE_EUR);
  lira("translator", TRANSLATOR);
  lira("papers", PAPERS);
  lira("dask", [DASK_M2[0] * i.area, DASK_M2[1] * i.area], true);
  lira("utilities", i.isNew ? UTILITIES_NEW : UTILITIES_RESALE);
  if (i.isNew) lira("iskan", ISKAN);
  if (i.remote) lira("proxy", PROXY);
  if (i.citizenship) lira("valuation", VALUATION);
  return { rows, min: rows.reduce((s, r) => s + r.min, 0), max: rows.reduce((s, r) => s + r.max, 0) };
}

export interface UpkeepInput {
  area: number;
  /** The fee of this very building, lira a month, when it is known. */
  aidat: number | null;
}
type Range = { min: number; max: number };

/** What a home costs to keep, euros: the building's fee a month and the insurance a year. */
export function upkeep({ area, aidat }: UpkeepInput, tryPerEur: number): { aidat: Range; known: boolean; dask: Range } {
  const range = ([min, max]: readonly [number, number]): Range => ({ min: min / tryPerEur, max: max / tryPerEur });
  return { aidat: range(aidat ? [aidat, aidat] : AIDAT), known: !!aidat, dask: range([DASK_M2[0] * area, DASK_M2[1] * area]) };
}

export type CalcCur = "EUR" | "USD" | "RUB" | "TRY";
/** How much of each currency one euro is worth. */
export type PerEur = Record<CalcCur, number>;

/** Bank of Russia rates of 01.01.2027, for when today's can't be loaded. */
export const PER_EUR_FALLBACK: PerEur = { EUR: 1, USD: 1.0662, RUB: 88.5, TRY: 55.05 };

/** An estimate is rounded so it doesn't look exact: 501 → 500, 1 234 → 1 230, 12 345 → 12 300. */
export function roundEstimate(v: number): number {
  if (v < 100) return Math.round(v);
  const step = v < 1000 ? 5 : 10 ** (Math.floor(Math.log10(v)) - 2);
  return Math.round(v / step) * step;
}

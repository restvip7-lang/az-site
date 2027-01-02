// The Persian-only guide pages with today's prices of the catalogue and amounts in dollars and toman.
import { getAllProperties } from "../api";
import { geoIndex, select } from "../catalog";
import { getRubRates } from "../fx";
import type { PerEur } from "../guide/costs";
import type { FaSlug } from "../guide/fa-slugs";
import type { GuideCtx, GuidePage } from "../guide/index";
import { priceCtx, type PriceCtx } from "../prices/index";
import { FA_BUYING_TEXTS } from "./guide-buying";
import { FA_LIVING_TEXTS } from "./guide-living";

/** Toman for one dollar on Iran's free market. Changed by hand: there is no reliable daily source yet. */
export const TOMAN = { perUsd: 296_200, day: "2 ژانویهٔ 2027" };

export interface LiveCtx extends GuideCtx {
  year: number;
  /** Lira in dollars: "870 دلار". */
  usd: (lira: number, to?: number) => string;
  /** Lira with dollars: "45,400 لیر (حدود 870 دلار)". */
  cost: (lira: number, to?: number) => string;
  /** Lira in toman: "258 میلیون تومان". */
  toman: (lira: number) => string;
  /** Dollars in toman: "59 میلیارد تومان". */
  usdToman: (usd: number) => string;
  /** Dollars for one euro. */
  perEurUsd: number;
  /** What the catalogue says about the country and the two main cities. */
  all: PriceCtx;
  alanya: PriceCtx;
  antalya: PriceCtx;
  /** Developers' projects by city. */
  projects: { all: number; alanya: number; antalya: number };
}

export type LiveTexts<S extends string> = Record<S, (c: LiveCtx) => GuidePage>;

const num = (n: number, digits = 0) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const usdToman = (usd: number) => {
  const t = usd * TOMAN.perUsd;
  return t >= 1e9 ? `${num(t / 1e9, t < 1e10 ? 1 : 0)} میلیارد تومان` : `${num(Math.round(t / 1e6))} میلیون تومان`;
};
/** 873 → 870, 2 490 → 2 500. */
const even = (n: number) => { const step = n < 100 ? 1 : n < 1000 ? 10 : 50; return Math.round(n / step) * step; };

export function liveCtx(base: GuideCtx, rates: PerEur, prices: Pick<LiveCtx, "all" | "alanya" | "antalya" | "projects">): LiveCtx {
  const inUsd = (lira: number) => (lira / rates.TRY) * rates.USD;
  const range = (f: (n: number) => string, a: number, b?: number) => (b === undefined ? f(a) : `${f(a)} تا ${f(b)}`);
  const usd = (a: number, b?: number) => `${range((n) => num(even(inUsd(n))), a, b)} دلار`;
  return {
    ...base,
    ...prices,
    year: new Date().getFullYear(),
    usd,
    cost: (a, b) => `${range(num, a, b)} لیر (حدود ${usd(a, b)})`,
    toman: (lira) => usdToman(inUsd(lira)),
    usdToman,
    perEurUsd: rates.USD,
  };
}

const TEXTS: LiveTexts<FaSlug> = { ...FA_BUYING_TEXTS, ...FA_LIVING_TEXTS };

export async function faCtx(base: GuideCtx, rates: PerEur): Promise<LiveCtx> {
  const [all, rub] = await Promise.all([getAllProperties(), getRubRates()]);
  const geo = geoIndex(all);
  const prices = (city: "" | "alanya" | "antalya") => priceCtx(all, city, geo, rates, rub);
  const projects = (city?: string) => select(all, { city }).filter((p) => p.isProject).length;
  return liveCtx(base, rates, {
    all: prices(""),
    alanya: prices("alanya"),
    antalya: prices("antalya"),
    projects: { all: projects(), alanya: projects("alanya"), antalya: projects("antalya") },
  });
}

export const faGuidePage = async (slug: FaSlug, base: GuideCtx, rates: PerEur): Promise<GuidePage> => TEXTS[slug](await faCtx(base, rates));

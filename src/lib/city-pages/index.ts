// Long pages: the main cities (Alanya, Antalya, Mersin) with their apartments, and the whole country with its apartments,
// houses and new builds. Each page has its own texts and questions; every price in them is counted from the live
// catalogue, so nothing here goes out of date by itself.
import type { Property } from "../api";
import {
  INDEX_MIN, MIN_SANE_EUR, indexableQuery, layoutRows, listingPath, select, stats, type GeoIndex, type LayoutRow, type Query, type Stats,
} from "../catalog";
import type { RubRates } from "../fx";
import { cityName, districtName, geoIn } from "../geo";
import { curLang } from "../lang";
import { EN, EN_AREAS } from "./en";
import { EN_CITIES, EN_TURKEY } from "./en-turkey";
import { FA, FA_AREAS } from "../fa/cities";
import { FA_CITIES, FA_TURKEY } from "../fa/turkey";
import { DE, DE_AREAS } from "../de/cities";
import { DE_CITIES, DE_TURKEY } from "../de/turkey";
import { RU, RU_AREAS } from "./ru";
import { RU_CITIES, RU_TURKEY } from "./ru-turkey";

export type CityKey = "alanya" | "antalya" | "mersin";
export const CITY_KEYS: CityKey[] = ["alanya", "antalya", "mersin"];

export interface CityPart {
  h: string;
  p: string[];
  list?: [string, string][];
  links?: [label: string, href: string][];
}

/** A district of the city, or a city of the country, in the price table. */
export interface AreaRow {
  slug: string;
  name: string;
  /** "в Махмутларе" */
  in: string;
  href: string;
  note?: string;
  n: number;
  from: Property | null;
  /** Average €/m² of apartments, null when there are too few. */
  m2: number | null;
  /** Typical prices of 1+1 and 2+1 apartments. */
  one: number | null;
  two: number | null;
  /** Middle of the "from" prices. */
  middle: number | null;
}

export interface EntryRow {
  /** Bedrooms of the smallest flat: 0 for a studio, 4 for four and more. */
  beds: number;
  n: number;
  from: Property;
  /** Null when there are too few projects to say what is usual. */
  median: number | null;
}

export interface CityCtx {
  /** Objects of this page. */
  st: Stats;
  flats: Stats;
  villas: Stats;
  layouts: LayoutRow[];
  areas: AreaRow[];
  /** Districts with the lowest and the highest average €/m². */
  low: AreaRow | null;
  high: AreaRow | null;
  /** Districts with the lowest and the highest typical price of a 1+1. */
  oneLow: AreaRow | null;
  oneHigh: AreaRow | null;
  /** Projects by their smallest flat, whose price is the "from" price of the project. */
  entry: EntryRow[];
  /** Objects up to €100,000. */
  under100: number;
  /** Middle of the "from" prices: what a city of developers' projects has instead of prices by layout. */
  middle: number | null;
  /** Average €/m² of apartments by city. */
  m2: Record<CityKey, number | null>;
  /** Objects at most this far from the sea, in metres. */
  sea: (metres: number) => number;
  /** Objects up to this price in euros. */
  upTo: (eur: number) => number;
  furnished: number;
  /** Houses with one price, by bedrooms. */
  houses: LayoutRow[];
  /** Projects due this year or later, by year. */
  due: [year: number, n: number][];
  /** Projects by facility (EXTRAS in api.ts). */
  extras: Record<string, number>;
  /** Apartment prices by layout on the resale market, to compare new builds with. */
  resale: LayoutRow[];
  /** Bank of Russia rates, null when they can't be loaded. */
  rub: RubRates | null;
}

/** Price tables of a country page; a city page shows the ones its objects allow. */
export type PriceTables = "layouts" | "entry" | "houses" | "rub";

export interface CityPage {
  /** When the general headline does not name what people look for. */
  h1?: string;
  tables?: PriceTables[];
  title: (st: Stats) => string;
  description: (st: Stats) => string;
  lead?: (c: CityCtx) => string;
  about: string;
  parts: (c: CityCtx) => CityPart[];
  faq: (c: CityCtx) => { q: string; a: string }[];
}

type PageKind = "city" | "apartments";
export type CityPages = Record<CityKey, Record<PageKind, CityPage>>;
export type CountryKind = "home" | "apartments" | "houses" | "complexes" | "new" | "developer";
export type CountryPages = Record<CountryKind, CityPage>;

const isKey = (v: string | undefined): v is CityKey => CITY_KEYS.includes(v as CityKey);

export function countryKind(q: Omit<Query, "page">): CountryKind | null {
  if (q.city) return null;
  if (q.complexes) return "complexes";
  if (!q.type) return q.deal || q.feature ? null : "home";
  if (q.type === "villas") return q.feature ? null : "houses";
  if (q.type !== "apartments") return null;
  return !q.feature ? "apartments" : q.feature === "new" ? "new" : q.feature === "from-developer" ? "developer" : null;
}

export function cityPage(q: Omit<Query, "page">): CityPage | null {
  const country = countryKind(q);
  if (country) return ({ ru: RU_TURKEY, en: EN_TURKEY, fa: FA_TURKEY, de: DE_TURKEY }[curLang()])[country];
  if (!isKey(q.city) || q.district || q.feature || q.complexes) return null;
  const kind: PageKind | null = !q.deal && !q.type ? "city" : q.type === "apartments" ? "apartments" : null;
  return kind && ({ ru: RU, en: EN, fa: FA, de: DE }[curLang()])[q.city][kind];
}

/** Whether the landing has texts of its own (then it is not a duplicate of its parent even with the same objects). */
export const hasCityPage = (q: Omit<Query, "page">) => cityPage(q) !== null;

const flatsOf = (items: Property[]) => items.filter((p) => p.types.includes("Квартиры"));
/** Fewer objects than this say little about a district. */
const AREA_MIN = 3;

const thousand = (n: number) => Math.round(n / 1000) * 1000;
const middleOf = (sorted: number[]) => thousand(sorted[Math.floor((sorted.length - 1) / 2)]);
/** Prices in euros without typing mistakes, the cheapest first. */
const eurs = (items: Property[]) => items.map((p) => p.priceEur ?? 0).filter((n) => n >= MIN_SANE_EUR).sort((a, b) => a - b);
const middlePrice = (items: Property[]) => {
  const all = eurs(items);
  return all.length ? middleOf(all) : null;
};

/** Districts of the city, or cities of the country, with their prices. */
export function areaRows(all: Property[], items: Property[], q: Omit<Query, "page">, geo: GeoIndex): AreaRow[] {
  const key = (p: Property) => (q.city ? p.districtSlug : p.city);
  const notes = q.city ? ({ ru: RU_AREAS, en: EN_AREAS, fa: FA_AREAS, de: DE_AREAS }[curLang()])[q.city] ?? {} : { ru: RU_CITIES, en: EN_CITIES, fa: FA_CITIES, de: DE_CITIES }[curLang()];
  const groups = new Map<string, Property[]>();
  for (const p of items) {
    const k = key(p);
    if (k && (q.city || geo.cities.has(k))) groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  return [...groups]
    .filter(([, its]) => its.length >= AREA_MIN)
    .map(([slug, its]) => {
      const flats = flatsOf(its);
      // Three flats say little about a whole city: Istanbul's 2+1 in the suburbs were cheaper than its central 1+1.
      const layouts = layoutRows(flats).filter((r) => q.city || r.n >= 5);
      const raw = q.city ? geo.cities.get(q.city)?.districts.get(slug)?.name : undefined;
      const place = q.city ? { city: q.city, district: slug } : { city: slug };
      const same = { ...place, deal: q.deal, type: q.type, feature: q.feature, complexes: q.complexes };
      // The same kind of page there, unless it is too small or repeats the whole place.
      const own = q.deal && its.length >= INDEX_MIN && (q.city || indexableQuery(all, same));
      return {
        slug,
        name: q.city ? districtName(slug, raw) : cityName(slug),
        in: q.city ? geoIn(q.city, slug, raw) : geoIn(slug),
        href: listingPath(own ? same : place),
        note: notes[slug],
        n: its.length,
        from: stats(its).min,
        m2: stats(q.type === "villas" ? its : flats).avgM2,
        one: layouts.find((r) => r.layout === "1+1")?.median ?? null,
        two: layouts.find((r) => r.layout === "2+1")?.median ?? null,
        middle: middlePrice(its),
      };
    })
    .sort((a, b) => b.n - a.n);
}

/** Houses by bedrooms: only those with one price; five bedrooms and more go together. */
function houseRows(items: Property[]): LayoutRow[] {
  const houses = items.filter((p) => p.types.includes("Виллы") && !p.isProject && !p.priceMax && p.bedKnown && p.bedMin === p.bedMax);
  return [2, 3, 4, 5]
    .map((b) => {
      const its = houses.filter((p) => (b < 5 ? p.bedMin === b : p.bedMin >= b));
      const s = stats(its);
      return { layout: `${b}+1`, n: eurs(its).length, from: s.min, median: middlePrice(its) ?? 0, avgM2: s.avgM2 };
    })
    .filter((r) => r.n >= AREA_MIN);
}

function entryRows(flats: Property[]): EntryRow[] {
  const groups = new Map<number, Property[]>();
  for (const p of flats) {
    if (!p.isProject || !p.priceEur || !p.bedKnown) continue;
    const beds = Math.min(p.bedMin, 4);
    groups.set(beds, [...(groups.get(beds) ?? []), p]);
  }
  return [...groups]
    .sort((a, b) => a[0] - b[0])
    .map(([beds, its]) => {
      const byPrice = its.sort((a, b) => a.priceEur! - b.priceEur!);
      return { beds, n: its.length, from: byPrice[0], median: its.length < AREA_MIN ? null : middleOf(byPrice.map((p) => p.priceEur!)) };
    });
}

export function cityCtx(all: Property[], items: Property[], q: Omit<Query, "page">, geo: GeoIndex, rub: RubRates | null = null): CityCtx {
  const areas = areaRows(all, items, q, geo);
  const priced = areas.filter((a) => a.m2).sort((a, b) => a.m2! - b.m2!);
  const ones = areas.filter((a) => a.one).sort((a, b) => a.one! - b.one!);
  const prices = eurs(items);
  const flats = flatsOf(items);
  const upTo = (n: number) => prices.filter((e) => e <= n).length;
  const projects = items.filter((p) => p.isProject);
  const due = new Map<number, number>();
  for (const p of projects) if (p.year && p.year >= new Date().getFullYear()) due.set(p.year, (due.get(p.year) ?? 0) + 1);
  const extras: Record<string, number> = {};
  for (const e of projects.flatMap((p) => p.extras ?? [])) extras[e] = (extras[e] ?? 0) + 1;
  return {
    st: stats(items),
    flats: stats(flats),
    villas: stats(items.filter((p) => p.types.includes("Виллы"))),
    layouts: layoutRows(items),
    areas,
    low: priced.length > 1 ? priced[0] : null,
    high: priced.length > 1 ? priced[priced.length - 1] : null,
    oneLow: ones.length > 1 ? ones[0] : null,
    oneHigh: ones.length > 1 ? ones[ones.length - 1] : null,
    entry: entryRows(flats),
    under100: upTo(100_000),
    middle: middlePrice(items),
    m2: Object.fromEntries(CITY_KEYS.map((c) => [c, stats(flatsOf(select(all, { city: c }))).avgM2])) as Record<CityKey, number | null>,
    sea: (m) => items.filter((p) => p.seaM && p.seaM <= m).length,
    upTo,
    furnished: items.filter((p) => p.furnished).length,
    houses: houseRows(items),
    due: [...due].sort((a, b) => a[0] - b[0]),
    extras,
    resale: q.feature === "new" ? layoutRows(select(all, { ...q, feature: "resale" })) : [],
    rub,
  };
}

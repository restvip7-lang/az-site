// Long pages of the main cities (Alanya, Antalya, Mersin): the city itself and its apartments. Each page has its own
// texts and questions; every price in them is counted from the live catalogue, so nothing here goes out of date by itself.
import type { Property } from "../api";
import {
  INDEX_MIN, layoutRows, listingPath, select, stats, type GeoIndex, type LayoutRow, type Query, type Stats,
} from "../catalog";
import { districtName, geoIn } from "../geo";
import { isEn } from "../lang";
import { EN, EN_AREAS } from "./en";
import { RU, RU_AREAS } from "./ru";

export type CityKey = "alanya" | "antalya" | "mersin";
export const CITY_KEYS: CityKey[] = ["alanya", "antalya", "mersin"];

export interface CityPart {
  h: string;
  p: string[];
  list?: [string, string][];
  links?: [label: string, href: string][];
}

/** A district of the city in the price table. */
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
}

export interface CityPage {
  title: (st: Stats) => string;
  description: (st: Stats) => string;
  lead?: (c: CityCtx) => string;
  about: string;
  parts: (c: CityCtx) => CityPart[];
  faq: (c: CityCtx) => { q: string; a: string }[];
}

type PageKind = "city" | "apartments";
export type CityPages = Record<CityKey, Record<PageKind, CityPage>>;

const isKey = (v: string | undefined): v is CityKey => CITY_KEYS.includes(v as CityKey);

function kindOfPage(q: Omit<Query, "page">): PageKind | null {
  if (!isKey(q.city) || q.district || q.feature || q.complexes) return null;
  if (!q.deal && !q.type) return "city";
  return q.type === "apartments" ? "apartments" : null;
}

/** Whether the landing has texts of its own (then it is not a duplicate of its parent even with the same objects). */
export const hasCityPage = (q: Omit<Query, "page">) => kindOfPage(q) !== null;

export function cityPage(q: Omit<Query, "page">): CityPage | null {
  const kind = kindOfPage(q);
  return kind ? (isEn() ? EN : RU)[q.city as CityKey][kind] : null;
}

const flatsOf = (items: Property[]) => items.filter((p) => p.types.includes("Квартиры"));
/** Fewer objects than this say little about a district. */
const AREA_MIN = 3;

export function areaRows(items: Property[], q: Omit<Query, "page">, geo: GeoIndex): AreaRow[] {
  const notes = (isEn() ? EN_AREAS : RU_AREAS)[q.city as CityKey] ?? {};
  const groups = new Map<string, Property[]>();
  for (const p of items) if (p.districtSlug) groups.set(p.districtSlug, [...(groups.get(p.districtSlug) ?? []), p]);
  return [...groups]
    .filter(([, its]) => its.length >= AREA_MIN)
    .map(([slug, its]) => {
      const flats = flatsOf(its);
      const layouts = layoutRows(flats);
      const own = q.type && its.length >= INDEX_MIN;
      return {
        slug,
        name: districtName(slug, geo.cities.get(q.city!)?.districts.get(slug)?.name),
        in: geoIn(q.city, slug, geo.cities.get(q.city!)?.districts.get(slug)?.name),
        href: listingPath({ city: q.city, district: slug, ...(own ? { deal: q.deal, type: q.type } : {}) }),
        note: notes[slug],
        n: its.length,
        from: stats(its).min,
        m2: stats(flats).avgM2,
        one: layouts.find((r) => r.layout === "1+1")?.median ?? null,
        two: layouts.find((r) => r.layout === "2+1")?.median ?? null,
      };
    })
    .sort((a, b) => b.n - a.n);
}

const thousand = (n: number) => Math.round(n / 1000) * 1000;
const middleOf = (sorted: number[]) => thousand(sorted[Math.floor((sorted.length - 1) / 2)]);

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

export function cityCtx(all: Property[], items: Property[], q: Omit<Query, "page">, geo: GeoIndex): CityCtx {
  const areas = areaRows(items, q, geo);
  const priced = areas.filter((a) => a.m2).sort((a, b) => a.m2! - b.m2!);
  const ones = areas.filter((a) => a.one).sort((a, b) => a.one! - b.one!);
  const eurs = items.map((p) => p.priceEur ?? 0).filter((n) => n >= 10_000).sort((a, b) => a - b);
  const flats = flatsOf(items);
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
    under100: eurs.filter((n) => n <= 100_000).length,
    middle: eurs.length ? middleOf(eurs) : null,
    m2: Object.fromEntries(CITY_KEYS.map((c) => [c, stats(flatsOf(select(all, { city: c }))).avgM2])) as Record<CityKey, number | null>,
  };
}

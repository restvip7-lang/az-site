// Prices of homes in Turkey (/prices/, /prices/alanya/, /prices/antalya/): what the catalogue says today, by city, district,
// layout and distance to the sea. The texts are in ru.ts and en.ts, the official statistics in market.ts.
import type { Property } from "../api";
import { AREAS, areaIn, areaLive, areaName } from "../areas";
import { MIN_SANE_EUR, layoutRows, listingPath, select, stats, type GeoIndex, type LayoutRow, type Stats } from "../catalog";
import { cityCtx, type AreaRow } from "../city-pages";
import type { RubRates } from "../fx";
import { cityName, districtName, geoIn } from "../geo";
import { glueAll } from "../guide";
import { purchaseCosts, type PerEur } from "../guide/costs";
import { curLang, dayLocale } from "../lang";
import { R } from "../routes";
import { budgetItems, type BudgetItem, type BudgetPlace, type Ladder } from "./budget";
import { EN_PRICES } from "./en";
import { FA_PRICES } from "../fa/prices";
import { DE_PRICES } from "../de/prices";
import { RU_PRICES } from "./ru";
import { PRICE_CITIES, type PriceCity, type PriceSlug } from "./slugs";

/** A typical price; `from`: developers' projects only, so it is the usual first price of a project. */
export interface Cell { eur: number; from: boolean }

export interface PlaceRow {
  key: string;
  name: string;
  /** "в Махмутларе" */
  in: string;
  href: string;
  n: number;
  from: Property | null;
  /** Average €/m² of ready flats. */
  m2: number | null;
  one: Cell | null;
  two: Cell | null;
  three: Cell | null;
  /** The middle of the prices of houses, and their page. */
  house: number | null;
  houses: string | null;
}

export interface SeaRow { to: number | null; n: number; m2: number }

export interface PriceCtx {
  slug: PriceSlug;
  /** "в Турции", "в Алании" */
  in: string;
  n: number;
  /** Ready flats with one price. */
  flats: Stats;
  median: number | null;
  /** Eight ready flats out of ten cost between these. */
  range: [number, number] | null;
  layouts: LayoutRow[];
  /** Middle size of a ready flat by bedrooms, m². */
  sizes: Record<number, number>;
  houses: { n: number; from: Property | null; middle: number } | null;
  /** The two main cities (on every page: they are compared). */
  city: Record<PriceCity, PlaceRow>;
  /** Cities of Turkey, or districts of the city. */
  places: PlaceRow[];
  low: PlaceRow | null;
  high: PlaceRow | null;
  sea: Record<PriceCity, SeaRow[]>;
  /** Objects from $200,000 and from $400,000. */
  permit: number;
  citizen: number;
  upTo: (eur: number) => number;
  /** Costs on top of the price for a typical flat. */
  costs: { price: number; min: number; max: number } | null;
  rub: RubRates | null;
  date: string;
  year: number;
}

export interface PricePage {
  /** <title> without the brand. */
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** Markdown; every «## » starts a section of its own. */
  body: string;
  faq: { q: string; a: string }[];
}
export type PriceTexts = (c: PriceCtx) => PricePage;

const flatsOf = (items: Property[]) => items.filter((p) => p.types.includes("Квартиры"));
const housesOf = (items: Property[]) => items.filter((p) => p.types.includes("Виллы"));
const ready = (p: Property) => !p.isProject && !p.priceMax && (p.priceEur ?? 0) >= MIN_SANE_EUR;
const sorted = (n: number[]) => [...n].sort((a, b) => a - b);
const round = (n: number, step: number) => Math.round(n / step) * step;
/** The value below which this part of the row lies. */
const at = (row: number[], part: number) => row[Math.round((row.length - 1) * part)];
/** Fewer than this and a middle says nothing. */
const MIN = 5;
const middle = (row: number[], min = MIN) => (row.length < min ? null : round(at(sorted(row), 0.5), 1000));
const eurs = (items: Property[]) => items.map((p) => p.priceEur ?? 0).filter((n) => n >= MIN_SANE_EUR);

const cellOf = (rows: LayoutRow[], beds: number, min: number): Cell | null => {
  const r = rows.find((x) => x.layout === `${beds}+1` && x.n >= min);
  return r ? { eur: r.median, from: false } : null;
};
/** Where only projects are sold: the usual first price of those whose smallest flat has this many bedrooms. */
const projectCell = (items: Property[], beds: number): Cell | null => {
  const eur = middle(eurs(flatsOf(items).filter((p) => p.isProject && p.bedKnown && p.bedMin === beds)));
  return eur ? { eur, from: true } : null;
};

function placeRow(key: string, name: string, inName: string, href: string, items: Property[], place: { city: string; district?: string }, min: number): PlaceRow {
  const rows = layoutRows(items);
  const cell = (b: number) => cellOf(rows, b, min) ?? projectCell(items, b);
  const houses = housesOf(items);
  return {
    key, name, in: inName, href,
    n: items.length,
    from: stats(items).min,
    m2: stats(flatsOf(items)).avgM2,
    one: cell(1), two: cell(2), three: cell(3),
    house: middle(eurs(houses)),
    houses: houses.length ? listingPath({ ...place, deal: "sale", type: "villas" }) : null,
  };
}

/** Cities with at least three objects, the largest choice first. */
export function cityRows(all: Property[], geo: GeoIndex): PlaceRow[] {
  return [...geo.cities]
    .filter(([, c]) => c.count >= 3)
    .sort((a, b) => b[1].count - a[1].count)
    .map(([city]) => placeRow(city, cityName(city), geoIn(city), (PRICE_CITIES as readonly string[]).includes(city) ? R.pricesCity(city) : listingPath({ city }), select(all, { city }), { city }, MIN));
}

/** Districts of a city. In Antalya they are the areas of our guides: Lara and Altıntaş cost more or less than the rest of their municipality. */
export function districtRows(all: Property[], city: PriceCity, geo: GeoIndex): PlaceRow[] {
  const rows = city === "antalya"
    ? AREAS.filter((a) => a.place.city === "antalya").map((a) => placeRow(a.slug, areaName(a), areaIn(a), R.area(a.slug), areaLive(all, a).items, a.place, 3))
    : cityCtx(all, select(all, { city }), { city }, geo).areas.map((a: AreaRow) => placeRow(a.slug, a.name, a.in, a.href, select(all, { city, district: a.slug }), { city, district: a.slug }, 3));
  return rows.filter((r) => r.n >= 3).sort((a, b) => b.n - a.n);
}

const SEA: (number | null)[] = [500, 1000, 2500, null];
/** The middle price of a square metre by the distance to the sea; nothing when a step has too few flats. */
export function seaRows(items: Property[]): SeaRow[] {
  const flats = flatsOf(items).filter((p) => ready(p) && p.seaM && p.area && p.area >= 20);
  const rows = SEA.map((to, i) => {
    const m2 = sorted(flats.filter((p) => p.seaM! > (SEA[i - 1] ?? 0) && p.seaM! <= (to ?? Infinity)).map((p) => p.priceEur! / p.area!));
    return { to, n: m2.length, m2: m2.length ? round(at(m2, 0.5), 10) : 0 };
  });
  return rows.every((r) => r.n >= 8) ? rows : [];
}

const day = () => new Date().toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).replace(/ г\.$/, " года");

export function priceCtx(all: Property[], slug: PriceSlug, geo: GeoIndex, perEur: PerEur, rub: RubRates | null): PriceCtx {
  const items = slug ? select(all, { city: slug }) : all;
  const flats = flatsOf(items).filter(ready);
  const prices = sorted(eurs(flats));
  const houses = housesOf(items);
  const layouts = layoutRows(items);
  const cities = cityRows(all, geo);
  const empty = (c: PriceCity) => placeRow(c, cityName(c), geoIn(c), R.pricesCity(c), [], { city: c }, MIN);
  const places = slug ? districtRows(all, slug, geo) : cities;
  const byM2 = places.filter((p) => p.m2).sort((a, b) => a.m2! - b.m2!);
  const inUsd = (p: Property) => (p.priceEur ?? 0) * perEur.USD;
  const typical = layouts.find((r) => r.layout === "2+1")?.median ?? middle(prices);
  const cost = typical ? purchaseCosts({ price: typical, area: 90, isNew: false, wholeFee: true, remote: false, citizenship: false }, perEur.TRY) : null;
  const houseMiddle = middle(eurs(houses));
  return {
    slug,
    in: geoIn(slug || undefined),
    n: items.length,
    flats: stats(flats),
    median: middle(prices),
    range: prices.length >= 20 ? [round(at(prices, 0.1), 1000), round(at(prices, 0.9), 1000)] : null,
    layouts,
    sizes: Object.fromEntries([1, 2, 3].map((b) => [b, middleArea(flats, b)]).filter(([, v]) => v)),
    houses: houseMiddle ? { n: houses.length, from: stats(houses).min, middle: houseMiddle } : null,
    city: Object.fromEntries(PRICE_CITIES.map((c) => [c, cities.find((r) => r.key === c) ?? empty(c)])) as Record<PriceCity, PlaceRow>,
    places,
    low: byM2.length > 1 ? byM2[0] : null,
    high: byM2.length > 1 ? byM2[byM2.length - 1] : null,
    sea: Object.fromEntries(PRICE_CITIES.map((c) => [c, seaRows(select(all, { city: c }))])) as Record<PriceCity, SeaRow[]>,
    permit: items.filter((p) => inUsd(p) >= 200_000).length,
    citizen: items.filter((p) => inUsd(p) >= 400_000).length,
    upTo: (eur) => eurs(items).filter((e) => e <= eur).length,
    costs: typical && cost ? { price: typical, min: cost.min, max: cost.max } : null,
    rub,
    date: day(),
    year: new Date().getFullYear(),
  };
}

function middleArea(flats: Property[], beds: number) {
  const m2 = sorted(flats.filter((p) => p.bedMin === beds && p.bedMax === beds && p.area).map((p) => p.area!));
  return m2.length < MIN ? 0 : round(at(m2, 0.5), 5);
}

export function pricePage(c: PriceCtx): PricePage {
  const p = { ru: RU_PRICES, en: EN_PRICES, fa: FA_PRICES, de: DE_PRICES }[curLang()][c.slug](c);
  // Titles go to <title> as they are.
  return { ...glueAll(p), title: p.title, description: p.description };
}

/** What the budget block needs: places with the pages of the catalogue, the objects and the scales of the two cities. */
export function budgetData(all: Property[], slug: PriceSlug, geo: GeoIndex): { places: BudgetPlace[]; items: BudgetItem[]; ladders: Ladder[]; whole: BudgetPlace["href"] } {
  const items = slug ? select(all, { city: slug }) : all;
  const keys = slug ? [...(geo.cities.get(slug)?.districts.keys() ?? [])] : [...geo.cities.keys()];
  const hrefs = (city?: string, district?: string) => ({
    all: listingPath({ city, district }),
    flat: listingPath({ city, district, deal: "sale", type: "apartments" }),
    house: listingPath({ city, district, deal: "sale", type: "villas" }),
  });
  const places: BudgetPlace[] = keys.map((k) => (slug
    ? { key: k, name: districtName(k, geo.cities.get(slug)?.districts.get(k)?.name), href: hrefs(slug, k) }
    : { key: k, name: cityName(k), href: hrefs(k) }));
  const ladders: Ladder[] = (slug ? [slug] : PRICE_CITIES).map((c) => ({
    key: c,
    in: geoIn(c),
    place: slug ? null : keys.indexOf(c),
    href: hrefs(c),
    layouts: layoutRows(select(all, { city: c })).filter((r) => r.n >= MIN).map((r) => ({ beds: Number(r.layout[0]), layout: r.layout, typical: r.median })),
  })).filter((l) => l.layouts.length > 1);
  return { places, items: budgetItems(items, (p) => keys.indexOf((slug ? p.districtSlug : p.city) ?? "")), ladders, whole: hrefs(slug || undefined) };
}

export { PRICE_CITIES, PRICE_SLUGS, isPriceCity, type PriceCity, type PriceSlug } from "./slugs";

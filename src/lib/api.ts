import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { districtSlug } from "./geo";
import { getEurPerUsd } from "./fx";
import { curLang, isEn, tr, type Lang } from "./lang";
import { TYPES } from "./catalog";
import { FEATURE_EN, HEATING_EN, VIEW_EN } from "./vocab-en";
import { catalogueObjects, siteObject, type CatalogueRow, type ObjectRow } from "./admin/objects";

// Data access for the catalogue: every object lives in the admin database.

const REVALIDATE = 600; // seconds

export type Currency = "dollar" | "euro" | string;

export interface Property {
  id: number;
  title: string;
  city: string; // normalised key, e.g. "alanya"
  district: string | null; // name as in the catalogue, e.g. "Mahmutlar"
  districtSlug: string | null; // "mahmutlar"
  bedMin: number;
  bedMax: number;
  /** False when the feed has no bedroom count and the title has none either: bedMin is then 0 but means "unknown". */
  bedKnown: boolean;
  /** A studio flat (0+1), or a project that has studios among its layouts. */
  studio: boolean;
  bathrooms: number | null;
  area: number | null;
  /** Largest layout of a project, m² (optional: lists cached before it existed lack it). */
  areaMax?: number | null;
  bathroomsMax?: number | null;
  /** Year built, or the year a project is due. */
  year?: number | null;
  /** Metres to the sea. */
  seaM?: number | null;
  furnished?: boolean;
  /** Facilities of a project, as codes of EXTRAS. */
  extras?: string[];
  price: number | null;
  priceMax: number | null;
  currency: "USD" | "EUR";
  /** Price converted to euros, for "до 100 000 €" landings and statistics. */
  priceEur: number | null;
  isProject: boolean;
  /** AZPO exclusive (set in the admin): by a contract with the owner, or AZPO's own property. */
  exclusive?: "contract" | "own" | null;
  /** Euros below the cheapest similar listing of the market, when the comparison is fresh. */
  saving?: number | null;
  types: string[];
  tags: string[];
  images: string[];
  photoCount: number;
}

export { CITIES, cityName, cityIn } from "./geo";
export { roomsLabel } from "./paths";
export { formatPrice, plural, objects } from "./format";
export { CONTACTS } from "./contacts";
import { cardPath, objectName } from "./paths";

/** Bedrooms of a layout: "2+1" → 2, "1+0" (a studio) → 0. */
const layoutBeds = (l: string) => (/^(1\+0|0\+1)$/.test(l.trim()) ? 0 : Math.floor(parseFloat(l)));
/** "Студия 1+0", "0+1", "студии": a studio whatever bed_room says ("10+1" is not one). */
const STUDIO = /студи|(?:^|\D)(?:1\+0|0\+1)(?!\d)/i;
/** "Квартиры 1+1 и 2+1" → [1, 2]: layouts written in the title. */
const titleRooms = (t: string) => [...t.matchAll(/(?:^|\D)(\d{1,2})\+[0-3](?!\d)/g)].map((m) => Number(m[1])).filter((n) => n > 0);

/**
 * Bedrooms: the feed's bed_room is often empty (most projects), and studios are entered as "1+0"
 * with bed_room 1. An empty count is taken from the layouts or the title when they name them, otherwise it stays unknown.
 */
function bedrooms(raw: string, maxBed: number, title: string, layouts: string[] = []) {
  let bedKnown = raw !== "" && Number.isFinite(Number(raw));
  let bedMin = bedKnown ? Math.max(0, Number(raw)) : 0;
  let bedMax = Math.max(bedMin, maxBed || 0);
  const fromLayouts = layouts.map(layoutBeds).filter((n) => Number.isFinite(n));
  const named = bedKnown ? [] : fromLayouts.length ? fromLayouts : titleRooms(title);
  if (named.length) {
    bedMin = Math.min(...named);
    bedMax = Math.max(bedMax, ...named);
    bedKnown = true;
  }
  const studio = STUDIO.test(title) || fromLayouts.includes(0) || (bedKnown && bedMin === 0);
  if (studio) {
    bedMin = 0;
    if (bedMax <= 1) bedMax = 0;
    bedKnown = true;
  }
  return { bedMin, bedMax, bedKnown, studio };
}

async function loadAllProperties(): Promise<Property[]> {
  // An unreachable database throws: an empty list never gets into the cache, the previous one stays in use.
  const [rows, eurPerUsd] = await Promise.all([catalogueObjects(), getEurPerUsd()]);
  return rows
    .map(fromAdmin)
    .map((p) => ({
      ...p,
      images: p.images.slice(0, 8),
      priceEur: p.price ? Math.round(p.currency === "EUR" ? p.price : p.price * eurPerUsd) : null,
    }))
    .sort((a, b) => b.id - a.id);
}

/** Facilities of complexes that the new-build pages count. */
const EXTRAS: Record<string, string> = {
  "Открытый бассейн": "pool", "Закрытый бассейн": "indoor", "Фитнес": "gym", "Сауна": "sauna", "Хамам": "hamam", "Детская площадка": "kids", "Аквапарк": "aqua",
};

/** The comparison is shown for this many days after the last check. */
export const MARKET_DAYS = 45;
export const MARKET_MIN = 3;

/** Euros below the cheapest similar listing: only with enough fresh listings and a real difference. */
function savingOf(o: Pick<ObjectRow, "exclusive" | "market" | "market_at" | "price" | "currency">) {
  if (!o.exclusive || !o.price || o.currency !== "EUR" || (o.market?.length ?? 0) < MARKET_MIN || !o.market_at) return null;
  if (Date.now() - new Date(o.market_at).getTime() > MARKET_DAYS * 86_400_000) return null;
  const d = Math.min(...o.market.map((m) => m.price)) - Number(o.price);
  return d >= Number(o.price) * 0.03 ? Math.round(d / 100) * 100 : null;
}

/** An object from the admin database in the shape of a catalogue object. */
export function fromAdmin(o: CatalogueRow | ObjectRow): Property {
  const price = o.price ? Number(o.price) : null;
  const priceMax = o.price_max && price && Number(o.price_max) > price ? Number(o.price_max) : null;
  const beds = bedrooms(o.bed_min === null ? "" : String(o.bed_min), o.bed_max, o.title, o.layouts);
  return {
    id: o.id,
    title: o.title,
    city: o.city,
    district: districtSlug(o.district) ? o.district!.trim() : null,
    districtSlug: districtSlug(o.district),
    ...beds,
    bathrooms: o.bathrooms,
    bathroomsMax: o.bathrooms_max,
    area: o.area,
    areaMax: o.area_max,
    year: o.year,
    seaM: Number(o.dist_sea) ? Number(o.dist_sea) * (o.dist_sea_unit === "km" ? 1000 : 1) : null,
    furnished: !!o.furnished,
    extras: o.is_project ? (o.features ?? []).map((f) => EXTRAS[f]).filter(Boolean) : undefined,
    price,
    priceMax,
    currency: o.currency,
    priceEur: null,
    isProject: o.is_project,
    exclusive: o.exclusive || null,
    saving: savingOf(o),
    types: o.types,
    tags: o.tags,
    images: o.photos,
    photoCount: ("photo_count" in o && typeof o.photo_count === "number" ? o.photo_count : null) ?? o.photos.length,
  };
}

// The key stays "v4": the list cached under it is still valid (fields added since then are optional).
const cachedAll = unstable_cache(loadShared, ["all-properties-v5"], { revalidate: REVALIDATE, tags: ["properties"] });

/**
 * One build of the list per server instance at a time: after a change in the admin every catalogue page
 * asks for the list at once, and each reading all 900 objects from the database made them all slow.
 */
const building = new Map<string, Promise<Property[]>>();
function loadShared(lang: string): Promise<Property[]> {
  let p = building.get(lang);
  if (!p) {
    p = loadAllProperties().finally(() => building.delete(lang));
    building.set(lang, p);
  }
  return p;
}

export async function getAllProperties(lang = "ru"): Promise<Property[]> {
  try {
    return await cachedAll(lang);
  } catch (err) {
    console.error("Failed to load properties", err);
    // Opt this render out of static caching, so a failed load is never stored as an empty page:
    // at build time the page becomes dynamic, during revalidation the previous page is kept.
    await connection();
    return [];
  }
}

export async function getProperty(id: number) {
  const all = await getAllProperties();
  return all.find((p) => p.id === id) ?? null;
}

/** Lightweight version for listings (server-rendered and client-side "show more"). */
export type PropertyCard = Omit<Property, "images"> & {
  images: string[];
  href: string;
  name: string;
  /** Language of the page the card is for (teasers are also drawn in the browser, where curLang() isn't known). */
  lang: Lang;
  /** The type chip over the photo. */
  badge: string | null;
};
export function toCard(p: Property, maxImages = 1): PropertyCard {
  const lang = curLang();
  const name = objectName(p);
  const type = p.types[0];
  const badge = lang === "en" ? (type ? TYPES.find((t) => t.api === type)?.sg ?? null : p.isProject ? "Project" : null) : type ?? (p.isProject ? "Проект" : null);
  // Staff write titles in Russian; an English teaser shows the generated name instead.
  return { ...p, extras: undefined, title: lang === "en" ? name : p.title, images: p.images.slice(0, maxImages), href: cardPath(p), name, lang, badge };
}



/** The fact list and chips of an object page, from an admin row. */
const VIEW: Record<string, string> = { "Море": "Вид на море", "Горы": "Вид на горы", "Природа": "Вид на природу", "Город": "Вид на город", "Бассейн": "Вид на бассейн", "Двор": "Вид во двор" };
const HEATING: Record<string, string> = { "Газ": "Газовое отопление", "Подогрев пола": "Тёплый пол", "Комбинированный": "Комбинированное отопление" };
const distText = (v: string | number | null, u: string) => {
  const n = v === null ? null : Number(v);
  if (!n) return null;
  return isEn() ? `${n.toLocaleString("en-US")} ${u === "km" ? "km" : "m"}` : `${n.toLocaleString("ru-RU")} ${u === "km" ? "км" : "м"}`;
};

function detailsFromRow(o: ObjectRow) {
  const thisYear = new Date().getFullYear();
  const en = isEn();
  const facts: [string, string | null][] = [
    [tr("Этаж", "Floor"), !o.is_project && o.floor ? String(o.floor) : null],
    [tr("Этажность", "Floors in building"), o.floors ? String(o.floors) : null],
    [o.year && o.year > thisYear ? tr("Год сдачи", "Completion") : tr("Год постройки", "Year built"), o.year ? String(o.year) : null],
    [tr("Планировки", "Layouts"), o.is_project && o.layouts.length ? o.layouts.join(", ") : null],
    [tr("Мебель", "Furniture"), o.furnished ? tr("С мебелью", "Furnished") : null],
    // Free text typed in Russian: shown on the Russian page only.
    [tr("Рассрочка", "Instalments"), en ? null : o.installments?.trim() || null],
    [tr("До моря", "To the sea"), distText(o.dist_sea, o.dist_sea_unit)],
    [tr("До аэропорта", "To the airport"), distText(o.dist_airport, o.dist_airport_unit)],
    [tr("До больницы", "To the hospital"), distText(o.dist_hospital, o.dist_hospital_unit)],
    [tr("До магазинов", "To the shops"), distText(o.dist_shopping, o.dist_shopping_unit)],
  ];
  const descriptionEn = o.description_en?.trim() || null;
  const pick = (v: string, dict: Record<string, string>) => (en ? dict[v] ?? null : v);
  return {
    property: fromAdmin(o),
    // The English page shows only an English description: never the Russian text under /en/ (spec 4.3).
    description: en ? descriptionEn : o.description?.trim() || null,
    /** The object has an English description: its English page is indexed and linked by hreflang. */
    hasEn: Boolean(descriptionEn),
    titleEn: o.title_en?.trim() || null,
    facts,
    features: [
      ...(o.developer ? [`${tr("Застройщик", "Developer")}: ${o.developer}`] : []),
      ...o.features.map((f) => pick(f, FEATURE_EN)),
      ...o.views.map((v) => (en ? VIEW_EN[v] ?? null : VIEW[v] ?? v)),
      ...o.heating.map((h) => (en ? HEATING_EN[h] ?? null : HEATING[h] ?? h)),
    ].filter((x): x is string => !!x),
    map: o.map_url && /^https?:\/\//.test(o.map_url) ? o.map_url : null,
    sold: o.sold_at,
    exclusiveWhy: en ? null : o.exclusive_why?.trim() || null,
    complex: o.complex?.trim() || null,
    market: (o.market ?? []).map(({ area, floor, furnished, sea, price }) => ({ area, floor, furnished, sea, price })),
    marketAt: o.market_at,
  };
}

/** Days a sold object keeps its page; after that its URL leads to the listing of its district (spec 3.3). */
export const SOLD_DAYS = 90;

/** Where a deleted object was, for a redirect of its old URL (null: unknown or never existed). */
export async function getRemovedObject(id: number) {
  const { removed: r } = await siteObject(id);
  return r?.city ? { city: r.city, districtSlug: districtSlug(r.district), types: r.types ?? [] } : null;
}

/** Price in euros of an object that is not in the cached catalogue list (a sold one). */
export async function priceInEur(p: Pick<Property, "price" | "currency">) {
  if (!p.price) return null;
  return Math.round(p.currency === "EUR" ? p.price : p.price * (await getEurPerUsd()));
}

export async function getPropertyDetails(id: number) {
  const { row } = await siteObject(id);
  return row ? detailsFromRow(row) : null;
}

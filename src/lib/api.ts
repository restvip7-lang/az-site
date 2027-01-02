import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { exclusiveNow, savingOf } from "./exclusive";
import { districtSlug } from "./geo";
import { getEurPerUsd } from "./fx";
import { curLang, isEn, keepPlus, tr, type Lang, locale, notRu, LANGS } from "./lang";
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
  /** Part of a municipality with a guide of its own: "lara", "altintas". */
  quarter?: string | null;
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
  /** How much it costs less than the cheapest similar listing (in its own currency), when the comparison is fresh. */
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
    quarter: ("quarter" in o && o.quarter) || undefined,
    extras: o.is_project ? (o.features ?? []).map((f) => EXTRAS[f]).filter(Boolean) : undefined,
    price,
    priceMax,
    currency: o.currency,
    priceEur: null,
    isProject: o.is_project,
    exclusive: exclusiveNow(o),
    saving: savingOf(o),
    types: o.types,
    tags: o.tags,
    images: o.photos,
    photoCount: ("photo_count" in o && typeof o.photo_count === "number" ? o.photo_count : null) ?? o.photos.length,
  };
}

// A new key when the pages count something the cached list does not have yet.
const cachedAll = unstable_cache(loadShared, ["all-properties-v6"], { revalidate: REVALIDATE, tags: ["properties"] });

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
  const badge = lang === "ru" ? type ?? (p.isProject ? "Проект" : null) : type ? TYPES.find((t) => t.api === type)?.sg ?? null : p.isProject ? tr("Проект", "Project") : null;
  // Staff write titles in Russian; an English teaser shows the generated name instead.
  return { ...p, extras: undefined, title: lang === "ru" ? p.title : name, images: p.images.slice(0, maxImages), href: cardPath(p), name, lang, badge };
}



/** The fact list and chips of an object page, from an admin row. */
const VIEW: Record<string, string> = { "Море": "Вид на море", "Горы": "Вид на горы", "Природа": "Вид на природу", "Город": "Вид на город", "Бассейн": "Вид на бассейн", "Двор": "Вид во двор" };
const HEATING: Record<string, string> = { "Газ": "Газовое отопление", "Подогрев пола": "Тёплый пол", "Комбинированный": "Комбинированное отопление" };
const distText = (v: string | number | null, u: string) => {
  const n = v === null ? null : Number(v);
  if (!n) return null;
  return `${n.toLocaleString(locale())} ${u === "km" ? tr("км", "km") : tr("м", "m")}`;
};

/** Texts of the old site carry codes of signs: "105 м&sup2;". */
const SIGNS: Record<string, string> = { sup2: "²", euro: "€", nbsp: "\u00a0", amp: "&", quot: "\"", laquo: "«", raquo: "»", ndash: "–", mdash: "—", bull: "•", ldquo: "“", rdquo: "”" };
const plain = (s: string | null) => s?.replace(/&([a-z0-9]+);/gi, (m, k: string) => SIGNS[k.toLowerCase()] ?? m).replace(/([^\s—])— /g, "$1\n— ").trim() || null;

/** Places whose distance is known, nearest needs first. */
const NEAR = ["sea", "shopping", "hospital", "airport"] as const;
export const nearLabel = (k: Near["key"]) => ({
  sea: tr("До моря", "To the sea"), shopping: tr("До магазинов", "To the shops"), hospital: tr("До больницы", "To the hospital"), airport: tr("До аэропорта", "To the airport"),
})[k];
export type Near = { key: (typeof NEAR)[number]; text: string; metres: number };

/** Titles and descriptions by language. */
const objectTexts = (o: ObjectRow): Partial<Record<Lang, { title: string | null; description: string | null }>> => ({
  ru: { title: o.title, description: plain(o.description) },
  en: { title: o.title_en?.trim() || null, description: plain(o.description_en) },
  ...Object.fromEntries(Object.entries(o.texts ?? {}).map(([l, t]) => [l, { title: keepPlus(t.title?.trim() ?? "") || null, description: plain(keepPlus(t.description ?? "")) }])),
});

function detailsFromRow(o: ObjectRow) {
  const thisYear = new Date().getFullYear();
  const ru = !notRu();
  const facts: [string, string | null][] = [
    [tr("Этаж", "Floor"), !o.is_project && o.floor ? String(o.floor) : null],
    [tr("Этажность", "Floors in building"), o.floors ? String(o.floors) : null],
    [o.year && o.year > thisYear ? tr("Год сдачи", "Completion") : tr("Год постройки", "Year built"), o.year ? String(o.year) : null],
    [tr("Планировки", "Layouts"), o.is_project && o.layouts.length ? o.layouts.join(", ") : null],
    [tr("Мебель", "Furniture"), o.furnished ? tr("С мебелью", "Furnished") : null],
    // Free text typed in Russian: shown on the Russian page only.
    [tr("Рассрочка", "Instalments"), ru ? o.installments?.trim() || null : null],
    ...NEAR.map((k): [string, string | null] => [nearLabel(k), distText(o[`dist_${k}`], o[`dist_${k}_unit`])]),
  ];
  const texts = objectTexts(o);
  const own = texts[curLang()];
  const pick = (v: string, dict: Record<string, string>) => (ru ? v : dict[v] ? tr(v, dict[v]) : null);
  return {
    property: fromAdmin(o),
    // A page shows only a description in its own language: never the Russian text under /en/ (spec 4.3).
    description: own?.description ?? null,
    /** Languages with a description: only these pages are indexed and linked by hreflang. */
    langs: LANGS.filter((l) => l === "ru" || texts[l]?.description),
    title: own?.title || null,
    facts,
    features: [
      ...(o.developer ? [`${tr("Застройщик", "Developer")}: ${o.developer}`] : []),
      ...o.features.map((f) => pick(f, FEATURE_EN)?.replace("24 7", "24/7") ?? null),
      ...o.views.map((v) => (ru ? VIEW[v] ?? v : pick(v, VIEW_EN))),
      ...o.heating.map((h) => (ru ? HEATING[h] ?? h : pick(h, HEATING_EN))),
    ].filter((x): x is string => !!x),
    map: o.map_url && /^https?:\/\//.test(o.map_url) ? o.map_url : null,
    point: o.map_lat !== null && o.map_lng !== null ? { lat: o.map_lat, lng: o.map_lng } : null,
    near: NEAR.flatMap((k) => {
      const v = Number(o[`dist_${k}`]);
      return v ? [{ key: k, text: distText(v, o[`dist_${k}_unit`])!, metres: o[`dist_${k}_unit`] === "km" ? v * 1000 : v }] : [];
    }),
    aidat: o.aidat,
    sold: o.sold_at,
    exclusiveWhy: ru ? o.exclusive_why?.trim() || null : null,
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

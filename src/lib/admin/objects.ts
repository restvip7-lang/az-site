// Objects of the catalogue, all in the admin database: the ones moved from the old azpo.ru (they keep their AZPO ids)
// and the ones added by AZPO staff. Published ones are shown on the site.
import "server-only";
import { db, hasDb } from "@/lib/db";
import type { ExclusiveKind, MarketRow } from "@/lib/exclusive";
import type { Lang } from "@/lib/lang";

/** A public page never waits long for the database: after `ms` it goes on without it. */
function limit<T>(work: Promise<T>, ms: number, what: string): Promise<T> {
  return Promise.race([work, new Promise<T>((_, fail) => setTimeout(() => fail(new Error(`${what}: no answer in ${ms} ms`)), ms))]);
}

export type Unit = "m" | "km";

export interface ObjectRow {
  id: number;
  source: string | null; // "azpo.ru" when moved from the old catalogue
  published: boolean;
  is_project: boolean;
  title: string;
  developer: string | null;
  city: string;
  district: string | null;
  types: string[];
  layouts: string[];
  bed_min: number | null; // null: not known
  bed_max: number;
  bathrooms: number | null;
  bathrooms_max: number | null;
  area: number | null;
  area_max: number | null;
  floor: number | null;
  floors: number | null;
  year: number | null;
  furnished: boolean;
  installments: string | null;
  price: string | number | null; // numeric comes back from the database as a string
  price_max: string | number | null;
  currency: "EUR" | "USD";
  tags: string[];
  features: string[];
  views: string[];
  heating: string[];
  dist_sea: string | number | null; dist_sea_unit: Unit;
  dist_airport: string | number | null; dist_airport_unit: Unit;
  dist_hospital: string | number | null; dist_hospital_unit: Unit;
  dist_shopping: string | number | null; dist_shopping_unit: Unit;
  map_url: string | null;
  /** Where the map link points; null until it is read or when the link has no coordinates. */
  map_lat: number | null;
  map_lng: number | null;
  /** Monthly fee of the building, lira. */
  aidat: number | null;
  description: string | null;
  photos: string[];
  /** When the object was sold: its page stays with a "Продано" banner, it leaves the catalogue. */
  sold_at: Date | null;
  /** English title and description; without the description the English page is not indexed. */
  title_en: string | null;
  description_en: string | null;
  /** The same in the other languages. */
  texts: Partial<Record<Lang, { title?: string | null; description?: string | null }>>;
  updated_at: Date;
  /** "contract": only AZPO sells it, by a contract with the owner; "own": AZPO bought it. */
  exclusive: ExclusiveKind;
  exclusive_until: Date | null;
  /** Why the price is what it is, in one or two sentences for the buyer. */
  exclusive_why: string | null;
  complex: string | null;
  market: MarketRow[];
  /** When the market rows were last checked. */
  market_at: Date | null;
}

/** Mark of the objects that came from the old azpo.ru catalogue (they keep their ids there). */
const SOURCE_AZPO = "azpo.ru";

/** What is left of a deleted object: where it was (null for objects deleted before this was kept). */
export interface RemovedObject {
  city: string | null;
  district: string | null;
  types: string[] | null;
}

export interface ObjectFilter {
  q?: string;
  city?: string;
  /** notype: on the site without a property type, shown there as «Недвижимость». */
  status?: "published" | "sold" | "draft" | "notype" | "exclusive";
  source?: "azpo" | "own";
  page?: number;
}
export const OBJECTS_PER_PAGE = 50;

/** One page of the admin list, newest changes first, with the number of matching objects. */
export async function listObjects(f: ObjectFilter = {}) {
  const sql = await db();
  const q = f.q?.trim().replace(/^(?:id|№)\s*(?=\d+$)/i, "");
  const id = q && /^\d+$/.test(q) ? Number(q) : null;
  const where = sql`
    where true
    ${q ? (id ? sql`and id = ${id}` : sql`and (title ilike ${"%" + q + "%"} or developer ilike ${"%" + q + "%"} or district ilike ${"%" + q + "%"} or complex ilike ${"%" + q + "%"})`) : sql``}
    ${f.city ? sql`and city = ${f.city}` : sql``}
    ${f.status === "published" ? sql`and published and sold_at is null` : f.status === "sold" ? sql`and published and sold_at is not null` : f.status === "draft" ? sql`and not published` : f.status === "exclusive" ? sql`and exclusive <> ''` : f.status === "notype" ? sql`and published and coalesce(cardinality(types), 0) = 0` : sql``}
    ${f.source === "azpo" ? sql`and source = ${SOURCE_AZPO}` : f.source === "own" ? sql`and source is null` : sql``}`;
  const page = Math.max(1, f.page ?? 1);
  const [rows, [{ n }]] = await Promise.all([
    sql<Pick<ObjectRow, "id" | "source" | "published" | "is_project" | "title" | "developer" | "city" | "district" | "types" | "price" | "currency" | "photos" | "sold_at" | "updated_at" | "exclusive">[]>`
      select id, source, published, is_project, title, developer, city, district, types, price, currency, photos[1:1] as photos, sold_at, updated_at, exclusive
      from objects ${where} order by updated_at desc, id desc
      limit ${OBJECTS_PER_PAGE} offset ${(page - 1) * OBJECTS_PER_PAGE}`,
    sql<{ n: number }[]>`select count(*)::int as n from objects ${where}`,
  ]);
  return { rows, total: n, page };
}

export type ExclusiveRow = Pick<ObjectRow, "id" | "published" | "is_project" | "title" | "city" | "district" | "price" | "currency" | "photos" | "sold_at" | "exclusive" | "exclusive_until" | "complex" | "market" | "market_at">;

/** Every object marked as an AZPO exclusive, the latest changes first. */
export async function exclusiveObjects() {
  const sql = await db();
  return sql<ExclusiveRow[]>`
    select id, published, is_project, title, city, district, price, currency, photos[1:1] as photos, sold_at, exclusive, exclusive_until, complex, market, market_at
    from objects where exclusive <> '' order by sold_at nulls first, updated_at desc, id desc`;
}

export async function objectStats() {
  const sql = await db();
  const [s] = await sql<{ total: number; published: number }[]>`
    select count(*)::int as total, count(*) filter (where published)::int as published from objects`;
  return s;
}

/** By its id, or by the long number (900001…) it had until 28.12.2026. */
export async function getObject(id: number) {
  const sql = await db();
  const [row] = await sql<ObjectRow[]>`select * from objects where id = ${id} or old_id = ${id}`;
  return row ?? null;
}

/** Columns the catalogue needs (no description: the list is cached and must stay small). */
export type CatalogueRow = Omit<ObjectRow, "description" | "exclusive_why" | "complex" | "installments" | "map_url" | "map_lat" | "map_lng" | "aidat" | "developer" | "updated_at" | "sold_at" | "title_en" | "description_en" | "texts"> & { photo_count?: number; quarter?: string | null };

/**
 * Parts of Antalya that buyers look for but the catalogue has no field for: named in the title or the description.
 * Lara is the east of Muratpaşa ("пляж Лара" alone says nothing), Altıntaş is the new part of Aksu.
 */
export const QUARTERS = {
  beach: "[Пп]ляж[а-я]* Лар[а-я]+|Lara [Bb]each",
  lara: "Лар[аеыу]([^а-я]|$)|Lara([^a-z]|$)|Фенер|Fener|Гюзелоб|Güzeloba|Шириньял|Şirinyalı|Чаглаян|Çağlayan|Эрменек|Ermenek",
  altintas: "Алтынта|Alt[ıi]nta",
};

/** Published objects for the catalogue. Throws when the database does not answer: the caller keeps its previous list. */
export async function catalogueObjects(): Promise<CatalogueRow[]> {
  const sql = await limit(db(), 8000, "database");
  return limit(sql<CatalogueRow[]>`
    select id, source, published, is_project, title, city, district, types, layouts, bed_min, bed_max, bathrooms, bathrooms_max,
      area, area_max, floor, floors, year, furnished, price, price_max, currency, tags, features, views, heating,
      dist_sea, dist_sea_unit, dist_airport, dist_airport_unit, dist_hospital, dist_hospital_unit, dist_shopping, dist_shopping_unit,
      photos[1:8] as photos, cardinality(photos) as photo_count, updated_at, exclusive, exclusive_until, market, market_at,
      case
        when city <> 'antalya' then null
        when district ilike 'mura%' and regexp_replace(title || ' ' || coalesce(description, ''), ${QUARTERS.beach}, '', 'g') ~ ${QUARTERS.lara} then 'lara'
        when district ilike 'aksu%' and title || ' ' || coalesce(description, '') ~ ${QUARTERS.altintas} then 'altintas'
      end as quarter
    from objects where published and sold_at is null order by id desc`, 20_000, "admin objects"); // the whole catalogue: some 900 rows
}

/** Languages in which listed objects have a description, besides Russian: only these pages are indexed. */
export async function objectLangs(): Promise<Map<number, Lang[]>> {
  if (!hasDb()) return new Map();
  try {
    const sql = await limit(db(), 8000, "database");
    const rows = await limit(sql<{ id: number; langs: Lang[] }[]>`
      select id, array_remove(array(select key from jsonb_each(texts) where coalesce(trim(value->>'description'), '') <> '')
        || case when coalesce(trim(description_en), '') <> '' then 'en' end, null) as langs
      from objects where published and sold_at is null`, 10_000, "object languages");
    return new Map(rows.map((r) => [r.id, r.langs]));
  } catch (err) {
    console.error("Object languages are not available", err);
    return new Map();
  }
}

/**
 * The published object for its page, or what is known about a deleted one. A database that does not answer
 * throws: the page then answers with an error (or its previous version), never with "no such object".
 */
export async function siteObject(id: number): Promise<{ row: ObjectRow | null; removed: RemovedObject | null }> {
  if (!hasDb()) return { row: null, removed: null };
  const sql = await limit(db(), 5000, "database");
  const [row] = await limit(sql<ObjectRow[]>`select * from objects where id = ${id} or old_id = ${id}`, 5000, "object");
  if (row) return { row: row.published ? row : null, removed: null };
  const [removed] = await limit(sql<RemovedObject[]>`select city, district, types from objects_removed where id = ${id}`, 5000, "removed object");
  return { row: null, removed: removed ?? null };
}

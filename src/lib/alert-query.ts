// What a subscription to new objects looks for: a catalogue page plus the filters on top of it, as in the address bar.
import type { Property } from "./api";
import { FEATURE_BY_SLUG, listingPath, parseSegments, phrase, select, type GeoIndex, type Query } from "./catalog";
import { formatPrice } from "./format";
import { tr, type Lang, curLang } from "./lang";
import { applyFilters, parseFilters, type Filters } from "./listing";

export interface AlertWhat {
  q: Pick<Query, "city" | "district" | "type" | "complexes" | "feature">;
  f: Pick<Filters, "price_from" | "price_to" | "rooms" | "tags">;
}

/** Reads a catalogue address (/ru/turkey/alanya/sale/apartments/) and its filters. The keys always go in the same order. */
export function readWhat(path: string, params: URLSearchParams, geo: GeoIndex): AlertWhat | null {
  const m = path.match(/^\/(?:ru|en|fa|de)\/turkey\/([\w/-]*)$/);
  const parsed = m && parseSegments(m[1].split("/").filter(Boolean), geo);
  if (!parsed || parsed.kind !== "listing") return null;
  const { city, district, type, complexes, feature } = parsed.q;
  const f = parseFilters(params);
  const tags = [...new Set(f.tags ?? [])].filter((t) => FEATURE_BY_SLUG[t]).sort();
  const known = <T extends object>(o: T) => JSON.parse(JSON.stringify(o)) as T;
  return {
    q: known({ city, district, type, complexes: complexes || undefined, feature }),
    f: known({ price_from: f.price_from, price_to: f.price_to, rooms: f.rooms, tags: tags.length ? tags : undefined }),
  };
}

export const findFor = (all: Property[], { q, f }: AlertWhat) => applyFilters(select(all, q), f, (t) => FEATURE_BY_SLUG[t]?.test);

/** The catalogue page with exactly these objects. */
export function whatPath({ q, f }: AlertWhat, lang: Lang) {
  const sp = new URLSearchParams();
  if (f.price_from) sp.set("price_from", String(f.price_from));
  if (f.price_to) sp.set("price_to", String(f.price_to));
  if (f.rooms !== undefined) sp.set("rooms", String(f.rooms));
  if (f.tags?.length) sp.set("tags", f.tags.join(","));
  const qs = sp.toString();
  return `${listingPath(q, lang)}${qs ? `?${qs}` : ""}`;
}

/** "Квартиры в Махмутларе, 2+1, до 150 000 €, с видом на море", in the language of the page. */
export function sayWhat({ q, f }: AlertWhat, geo?: GeoIndex): string {
  const eur = (v: number) => formatPrice(v, "EUR");
  const rooms = f.rooms === undefined ? null
    : f.rooms === 0 ? tr("студии", "studios")
      : `${f.rooms}+1${f.rooms >= 5 ? tr(" и больше", " or more") : ""}`;
  const price = f.price_from && f.price_to
    ? tr(`от ${eur(f.price_from).replace(/\s?€/, "")} до ${eur(f.price_to)}`, `${eur(f.price_from)} to ${eur(f.price_to)}`, { fa: `از ${eur(f.price_from)} تا ${eur(f.price_to)}`, de: `${eur(f.price_from)} bis ${eur(f.price_to)}` })
    : f.price_to ? `${tr("до", "up to")} ${eur(f.price_to)}`
      : f.price_from ? `${tr("от", "from")} ${eur(f.price_from)}` : null;
  const tags = (f.tags ?? []).map((t) => FEATURE_BY_SLUG[t]?.label).filter(Boolean).map((l) => (curLang() === "de" ? l! : l!.charAt(0).toLowerCase() + l!.slice(1)));
  return [phrase({ ...q, page: 1 }, geo), rooms, price, ...tags].filter(Boolean).join(curLang() === "fa" ? "، " : ", ");
}

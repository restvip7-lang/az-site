// Object URLs and names, shared by server pages and client components (no data imports here).
import { CITIES, cityName, districtIn, geoIn } from "./geo";
import { keepPlus, curLang, trIn, type Lang } from "./lang";

type Loc = { id: number; city: string; districtSlug: string | null };

/** Card URL inside the geo hierarchy: /ru/turkey/alanya/mahmutlar/sale/id1046/ */
export function cardPath(p: Loc, lang: Lang = curLang()) {
  if (!CITIES[p.city]) return `/${lang}/turkey/sale/id${p.id}/`;
  return `/${lang}/turkey/${p.city}/${p.districtSlug ? `${p.districtSlug}/` : ""}sale/id${p.id}/`;
}

/** "2+1", "1+1 – 3+1", "Студия", "до 3+1" when only the largest layout is known, "" when nothing is. */
export function roomsLabel(p: { bedMin: number; bedMax: number; bedKnown?: boolean }, lang: Lang = curLang()) {
  const f = (n: number) => `${n}+1`;
  if (p.bedKnown === false) return p.bedMax ? `${trIn(lang, "до", "up to")} ${f(p.bedMax)}` : "";
  if (p.bedMax > p.bedMin) return `${f(p.bedMin)} – ${f(p.bedMax)}`;
  return p.bedMin === 0 ? (trIn(lang, "Студия", "Studio")) : f(p.bedMin);
}

const SINGULAR: Record<string, string> = {
  Квартиры: "Квартира", Виллы: "Вилла", Пентхаусы: "Пентхаус", Дуплексы: "Дуплекс", Коммерческая: "Коммерческое помещение", Отели: "Отель",
};

type Named = Loc & { types: string[]; isProject: boolean; bedMin: number; bedMax: number; area: number | null; district: string | null };

const SINGULAR_EN: Record<string, string> = {
  Квартиры: "Apartment", Виллы: "Villa", Пентхаусы: "Penthouse", Дуплексы: "Duplex", Коммерческая: "Commercial unit", Отели: "Hotel",
};

/** "Квартира 2+1 в Махмутларе, 110 м²" / "2+1 apartment in Mahmutlar, 110 m²" — used for titles and image alt texts. */
export function objectName(p: Named, opts: { where?: boolean } = {}) {
  if (curLang() === "fa") {
    const kind = trIn("fa", "", SINGULAR_EN[p.types[0]] ?? (p.isProject ? "New-build project" : "Property"));
    const rooms = p.bedMin || p.bedMax ? ` ${roomsLabel(p, "fa")}` : "";
    const where = opts.where === false ? "" : p.districtSlug ? ` در ${districtIn(p.districtSlug, p.district)}` : CITIES[p.city] ? ` در ${cityName(p.city, "fa")}` : "";
    return keepPlus(`${kind}${rooms}${where}${p.area ? `، ${p.area} متر مربع` : ""}`);
  }
  if (curLang() === "de") {
    const kind = trIn("de", "", SINGULAR_EN[p.types[0]] ?? (p.isProject ? "New-build project" : "Property"));
    const rooms = p.bedMin || p.bedMax ? ` ${roomsLabel(p, "de")}` : "";
    const where = opts.where === false ? "" : p.districtSlug ? ` ${geoIn(p.city, p.districtSlug, p.district)}` : CITIES[p.city] ? ` in ${cityName(p.city, "de")}` : "";
    return `${kind}${rooms}${where}${p.area ? `, ${p.area}\u00a0m²` : ""}`;
  }
  if (curLang() === "en") {
    const kind = SINGULAR_EN[p.types[0]] ?? (p.isProject ? "New-build project" : "Property");
    const rooms = p.bedMin || p.bedMax ? `${roomsLabel(p, "en")} ` : "";
    const where = opts.where === false ? "" : p.districtSlug ? ` in ${districtIn(p.districtSlug, p.district)}` : CITIES[p.city] ? ` in ${CITIES[p.city].en}` : "";
    const area = p.area ? `, ${p.area} m²` : "";
    return `${rooms}${rooms ? kind.toLowerCase() : kind}${where}${area}`;
  }
  const kind = SINGULAR[p.types[0]] ?? (p.isProject ? "Новостройка" : "Недвижимость");
  const rooms = p.bedMin || p.bedMax ? ` ${roomsLabel(p)}` : "";
  const where = opts.where === false ? "" : p.districtSlug ? ` в ${districtIn(p.districtSlug, p.district)}` : CITIES[p.city] ? ` в ${CITIES[p.city].in}` : "";
  const area = p.area ? `, ${p.area} м²` : "";
  return `${kind}${rooms}${where}${area}`;
}

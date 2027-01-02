// Guides to the districts of Antalya and the page that compares them (/blog/area-guides/…), in Russian and English.
// Facts are in data.ts, texts in ru.ts and en.ts; every price is counted from the live catalogue.
import type { Property } from "../api";
import { layoutRows, listingPath, priceOf, stats, type LayoutRow } from "../catalog";
import { objects, money } from "../format";
import { glue } from "../guide";
import { curLang, tr, dayLocale } from "../lang";
import type { Source } from "../legal";
import { AREAS, AREAS_CHECKED, areaData, areaIn, areaName, type AreaData } from "./data";
import { EN_AREA_GUIDES, EN_HUB } from "./en";
import { FA_AREA_GUIDES, FA_HUB } from "../fa/areas";
import { DE_AREA_GUIDES, DE_HUB } from "../de/areas";
import { RU_AREA_GUIDES, RU_HUB } from "./ru";
import { AREA_SLUGS, type AreaSlug } from "./slugs";
import { AREA_SOURCES, type AreaSource } from "./sources";

export type QA = { q: string; a: string };

export interface AreaGuide {
  /** One or two sentences for the map, cards and links. */
  short: string;
  /** <title> without the brand. */
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** Who the district suits and what to think about. */
  fits: string[];
  mind: string[];
  /** Markdown; every «## » starts a section of its own. */
  body: string;
  faq: QA[];
  sources: AreaSource[];
}

export interface HubCtx {
  /** Districts by the price of a square metre in flats, the cheapest first: "Кепез (≈ 1 240 €)". */
  byPrice: string[];
}
export interface AreaHub extends Omit<AreaGuide, "short" | "fits" | "mind" | "faq"> {
  picks: { h: string; p: string; to: AreaSlug[] }[];
  faq: (c: HubCtx) => QA[];
}

export interface AreaLive {
  items: Property[];
  n: number;
  from: Property | null;
  /** Average €/m² of apartments, null when there are too few. */
  m2: number | null;
  layouts: LayoutRow[];
  /** The page of the catalogue and how many objects it has. */
  href: string;
  whole: number;
}

export function areaLive(all: Property[], a: AreaData): AreaLive {
  const whole = all.filter((p) => p.city === a.place.city && (!a.place.district || p.districtSlug === a.place.district));
  const items = whole.filter((p) => (!a.quarter || p.quarter === a.quarter) && (!a.without || p.quarter !== a.without));
  return {
    items,
    n: items.length,
    from: stats(items).min,
    m2: stats(items.filter((p) => p.types.includes("Квартиры"))).avgM2,
    layouts: layoutRows(items),
    href: listingPath(whole.length ? a.place : { city: "antalya" }),
    whole: whole.length,
  };
}

export const eur = (n: number) => `≈ ${money(n)}`;
const day = (d: Date) => d.toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).replace(/ г\.$/, " года");
export const areasChecked = () => day(new Date(AREAS_CHECKED));

/** The answer about prices, counted from the catalogue. */
export function priceQuestion(a: AreaData, live: AreaLive): QA | null {
  if (!live.n || !live.from) return null;
  const typical = live.layouts.slice(0, 3).map((r) => `${r.layout} ${eur(r.median)}`);
  return {
    q: typical.length ? tr(`Сколько стоит квартира ${areaIn(a)}?`, `How much does a flat ${areaIn(a)} cost?`, { fa: `قیمت آپارتمان ${areaIn(a)} چقدر است؟`, de: `Was kostet eine Wohnung ${areaIn(a)}?` }) : tr(`Сколько стоит жильё ${areaIn(a)}?`, `How much does a home ${areaIn(a)} cost?`, { fa: `قیمت خانه ${areaIn(a)} چقدر است؟`, de: `Was kostet eine Immobilie ${areaIn(a)}?` }),
    a: tr(`На ${day(new Date())} в каталоге AZPO ${objects(live.n)} ${areaIn(a)}, цены от ${priceOf(live.from)}.${typical.length ? ` Обычная цена квартиры: ${typical.join(", ")}.` : ""}${live.m2 ? ` Метр в готовых квартирах стоит в среднем ${eur(live.m2)}.` : ""} Цены меняются вместе с каталогом.`, `On ${day(new Date())} the AZPO catalogue has ${objects(live.n)} ${areaIn(a)}, prices from ${priceOf(live.from)}.${typical.length ? ` The typical price of a flat: ${typical.join(", ")}.` : ""}${live.m2 ? ` A square metre in ready flats costs ${eur(live.m2)} on average.` : ""} Prices change together with the catalogue.`, { fa: `در تاریخ ${day(new Date())}، ${objects(live.n)} ${areaIn(a)} در فهرست املاک AZPO موجود است و قیمت‌ها از ${priceOf(live.from)} شروع می‌شود.${typical.length ? ` میانهٔ قیمت آپارتمان: ${typical.join("، ")}.` : ""}${live.m2 ? ` هر متر مربع در آپارتمان‌های آماده به‌طور میانگین ${eur(live.m2)} است.` : ""} قیمت‌ها همراه با فهرست املاک تغییر می‌کنند.`, de: `Am ${day(new Date())} stehen im AZPO-Katalog ${objects(live.n)} ${areaIn(a)}, Preise ab ${priceOf(live.from)}.${typical.length ? ` Üblicher Preis einer Wohnung: ${typical.join(", ")}.` : ""}${live.m2 ? ` Der Quadratmeter in fertigen Wohnungen kostet im Durchschnitt ${eur(live.m2)}.` : ""} Die Preise ändern sich zusammen mit dem Katalog.` }),
  };
}

const sources = (keys: AreaSource[]): Source[] => keys.map((k) => AREA_SOURCES[k]());
const clean = (items: QA[]) => items.map(({ q, a }) => ({ q, a: glue(a) }));

export function areaGuide(slug: AreaSlug) {
  const g = { ru: RU_AREA_GUIDES, en: EN_AREA_GUIDES, fa: FA_AREA_GUIDES, de: DE_AREA_GUIDES }[curLang()][slug];
  return { ...g, lead: glue(g.lead), fits: g.fits.map(glue), mind: g.mind.map(glue), body: glue(g.body), faq: clean(g.faq), sources: sources(g.sources) };
}

export function areaHub(all: Property[]) {
  const h = { ru: RU_HUB, en: EN_HUB, fa: FA_HUB, de: DE_HUB }[curLang()];
  const byPrice = AREAS.map((a) => ({ a, m2: areaLive(all, a).m2 }))
    .filter((r): r is { a: AreaData; m2: number } => r.m2 !== null)
    .sort((x, y) => x.m2 - y.m2)
    .map((r) => `${areaName(r.a)} (${eur(r.m2)})`);
  return { ...h, lead: glue(h.lead), body: glue(h.body), picks: h.picks.map((p) => ({ ...p, p: glue(p.p) })), faq: clean(h.faq({ byPrice })), sources: sources(h.sources) };
}

/** The guide for a page of the catalogue: Lara and Altıntaş have no pages of their own there. */
export const areaFor = (q: { city?: string; district?: string }) =>
  AREAS.find((a) => a.place.city === q.city && a.place.district === q.district && a.quarter !== "lara") ?? null;

export { AREAS, AREA_SLUGS, areaData, areaIn, areaName, type AreaData, type AreaSlug };

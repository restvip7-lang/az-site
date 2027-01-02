import { describe, expect, it, vi } from "vitest";
import type { Property } from "@/lib/api";
import { geoIndex } from "@/lib/catalog";
import { withLang, type Lang } from "@/lib/lang";
import { applyFilters, parseFilters } from "@/lib/listing";
import { FOREIGN_PART, FOREIGN_SALES } from "@/lib/prices/market";
import { budgetData, isPriceCity, priceCtx, pricePage, PRICE_SLUGS } from "@/lib/prices";
import { budgetHref, fits } from "@/lib/prices/budget";
import { R } from "@/lib/routes";

// Next.js puts it on globalThis; without it withLang() can't switch the language.
await vi.hoisted(async () => {
  Object.assign(globalThis, { AsyncLocalStorage: (await import("node:async_hooks")).AsyncLocalStorage });
});

let id = 1;
const flat = (city: string, district: string | null, beds: number, price: number, more: Partial<Property> = {}): Property => ({
  id: id++, title: "", city, district, districtSlug: district, bedMin: beds, bedMax: beds, bedKnown: true, studio: beds === 0, bathrooms: 1,
  area: 40 + beds * 25, price, priceMax: null, currency: "EUR", priceEur: price, isProject: false, types: ["Квартиры"], tags: ["Вторичное жилье"], images: [], photoCount: 0, ...more,
});
const many = (city: string, district: string, base: number, seaM: number) => [1, 2].flatMap((b) => Array.from({ length: 5 }, (_, i) => flat(city, district, b, base * b + i * 1000, { seaM: seaM + i })));
const all = [
  ...many("alanya", "payallar", 60_000, 1500), ...many("alanya", "center", 130_000, 200),
  ...many("antalya", "kepez", 70_000, 6000), ...many("antalya", "konyaalti", 180_000, 300),
  ...[1, 2, 3].map((i) => flat("alanya", "oba", 3, 400_000 + i * 50_000, { types: ["Виллы"] })),
  ...[1, 2, 3].map((i) => flat("mersin", null, 1, 60_000 + i * 10_000, { bedMax: 3, isProject: true, priceMax: 200_000, tags: ["Новостройка"] })),
];
const geo = geoIndex(all);
const perEur = { EUR: 1, USD: 1.07, RUB: 88, TRY: 55 };
const rub = { EUR: 88, USD: 82, KZT: 0.18, TRY: 1.6 };
const pages = PRICE_SLUGS.flatMap((s) => (["ru", "en", "de"] as Lang[]).map((l) => [s, l] as const));
const page = (s: (typeof PRICE_SLUGS)[number], items = all) => pricePage(priceCtx(items, s, geoIndex(items), perEur, rub));

describe("prices pages", () => {
  it.each(pages)("«%s» %s fits the search results and has no holes", (slug, lang) => withLang(lang, () => {
    const p = page(slug);
    expect(p.title.length, p.title).toBeLessThanOrEqual(65);
    expect(p.description.length, p.description).toBeLessThanOrEqual(160);
    expect(p.description.length, p.description).toBeGreaterThan(90);
    expect(p.faq.length).toBeGreaterThan(4);
    const text = JSON.stringify(p);
    expect(text).not.toMatch(/undefined|NaN|null|false|\[object|  | [.,]/);
    expect(/[а-яё]/i.test(text)).toBe(lang === "ru");
    expect(text).not.toContain(lang === "ru" ? "](/en/" : "](/ru/");
  }));
  it("still makes sense with an almost empty catalogue", () => {
    for (const [slug, lang] of pages) withLang(lang, () => expect(JSON.stringify(page(slug, [flat("alanya", "oba", 1, 90_000)]))).not.toMatch(/undefined|NaN|null|false|Infinity/));
  });
  it("has pages for the main cities only", () => {
    expect(PRICE_SLUGS.map((s) => R.pricesCity(s))).toEqual(["/ru/prices/", "/ru/prices/alanya/", "/ru/prices/antalya/"]);
    expect(isPriceCity("mersin")).toBe(false);
  });
});

describe("what a budget buys", () => {
  it.each([[""], ["alanya"]] as const)("«%s» counts the same objects as the catalogue page it opens", (slug) => {
    const { items, places, whole } = budgetData(all, slug, geo);
    const here = all.filter((x) => !slug || x.city === slug);
    expect(items.filter((x) => fits(x, 130_000, "all", 1)).length).toBe(applyFilters(here, parseFilters(new URL(`https://azpo.ru${budgetHref({ href: whole }, 130_000, "all", 1)}`).searchParams)).length);
    for (const [i, p] of places.entries()) for (const beds of [null, 1, 2]) for (const sum of [65_000, 130_000, 5_000_000]) {
      const mine = items.filter((x) => x[1] === i && fits(x, sum, "all", beds)).length;
      const q = parseFilters(new URL(`https://azpo.ru${budgetHref(p, sum, "all", beds)}`).searchParams);
      const there = all.filter((x) => (slug ? x.city === slug && x.districtSlug === p.key : x.city === p.key));
      expect(mine, `${p.key} ${beds} ${sum}`).toBe(applyFilters(there, q).length);
    }
  });
});

it("the official figures of the year agree with each other", () => {
  for (const k of ["now", "before"] as const) expect(FOREIGN_PART[k].alanya < FOREIGN_PART[k].antalya && FOREIGN_PART[k].antalya < FOREIGN_PART[k].turkey).toBe(true);
  const y2025 = (p: keyof typeof FOREIGN_SALES) => FOREIGN_SALES[p].find(([y]) => y === FOREIGN_PART.year - 1)![1];
  for (const p of ["turkey", "antalya", "alanya"] as const) expect(FOREIGN_PART.before[p]).toBeLessThan(y2025(p));
});

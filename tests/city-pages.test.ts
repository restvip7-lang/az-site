import { describe, expect, it, vi } from "vitest";
import type { Property } from "@/lib/api";
import { faq, geoIndex, h1, indexableQuery, metaDescription, metaTitle, select, stats, type Query } from "@/lib/catalog";
import { CITY_KEYS, cityCtx, cityPage, countryKind } from "@/lib/city-pages";
import { withLang, type Lang } from "@/lib/lang";

// Next.js puts it on globalThis; without it withLang() can't switch the language.
await vi.hoisted(async () => {
  Object.assign(globalThis, { AsyncLocalStorage: (await import("node:async_hooks")).AsyncLocalStorage });
});

let id = 1;
const flat = (city: string, district: string | null, beds: number, price: number, more: Partial<Property> = {}): Property => ({
  id: id++, title: "", city, district, districtSlug: district, bedMin: beds, bedMax: beds, bedKnown: true, studio: beds === 0, bathrooms: 1,
  area: 40 + beds * 25, price, priceMax: null, currency: "EUR", priceEur: price, isProject: false, types: ["Квартиры"], tags: ["Вторичное жилье"], images: [], photoCount: 0, ...more,
});
const three = (city: string, district: string, base: number) => [1, 2].flatMap((b) => [0, 1, 2].map((i) => flat(city, district, b, base * b + i * 1000)));
const project = (beds: number, price: number) => flat("mersin", null, beds, price, { isProject: true, priceMax: price * 2, tags: ["Новостройка"] });
const all = [
  ...three("alanya", "payallar", 60_000), ...three("alanya", "center", 130_000), flat("alanya", "oba", 3, 1_250_000, { types: ["Виллы"] }),
  ...three("antalya", "kepez", 70_000), ...three("antalya", "konyaalti", 180_000),
  ...[1, 1, 1, 2, 0, 5].map((b, i) => project(b, 60_000 + i * 10_000)),
  ...[3, 3, 3, 4, 4, 4].map((b, i) => flat("fethiye", null, b, 300_000 + i * 50_000, { types: ["Виллы"], seaM: 400 })),
  ...[1, 1, 1].map((b, i) => flat("antalya", "aksu", b, 95_000 + i * 1000, { tags: ["Новостройка", "От застройщика"], furnished: true })),
];
const geo = geoIndex(all);
const country: Query[] = [
  { page: 1 }, { deal: "sale", type: "apartments", page: 1 }, { deal: "sale", type: "villas", page: 1 }, { deal: "sale", complexes: true, page: 1 },
  { deal: "sale", type: "apartments", feature: "new", page: 1 }, { deal: "sale", type: "apartments", feature: "from-developer", page: 1 },
];
const pages: Query[] = [...CITY_KEYS.flatMap((city) => [{ city, page: 1 }, { city, deal: "sale", type: "apartments", page: 1 }] as Query[]), ...country];
const rub = { EUR: 100, USD: 85, KZT: 0.17, TRY: 2 };
const each = (lang: Lang, f: (q: Query) => void) => withLang(lang, () => pages.forEach(f));
const ctxOf = (q: Query) => cityCtx(all, select(all, q), q, geo, rub);

describe.each(["ru", "en", "de"] as Lang[])("main city and country pages, %s", (lang) => {
  it("titles and descriptions fit the search results and differ", () => {
    const seen = new Set<string>();
    each(lang, (q) => {
      const st = stats(select(all, q));
      const t = metaTitle(q, st, geo), d = metaDescription(q, st, geo);
      expect(t.length, t).toBeLessThanOrEqual(65);
      expect(d.length, d).toBeLessThanOrEqual(160);
      expect(d.endsWith("…"), d).toBe(false);
      seen.add(t).add(d);
    });
    expect(seen.size).toBe(pages.length * 2);
  });
  it("is written in its language", () => each(lang, (q) => expect(/[а-яё]/i.test(JSON.stringify(cityPage(q)!.faq(ctxOf(q))))).toBe(lang === "ru")));
  it("texts have no holes and every page has its own questions", () => {
    const asked: string[] = [];
    each(lang, (q) => {
      const page = cityPage(q)!;
      const text = JSON.stringify([page.lead?.(ctxOf(q)) ?? "", page.parts(ctxOf(q)), page.faq(ctxOf(q))]);
      expect(text).not.toMatch(/undefined|NaN|null|\[object|  | [.,]/);
      asked.push(...page.faq(ctxOf(q)).map((f) => f.q));
    });
    // Only the question on instalments is the same everywhere.
    expect(asked.length - new Set(asked).size).toBeLessThanOrEqual(4);
  });
  it("every page of the country has a headline of its own", () => withLang(lang, () => {
    expect(new Set(country.map((q) => h1(q, geo))).size).toBe(country.length);
  }));
  it("the texts work in an almost empty city too", () => withLang(lang, () => {
    const one = [flat("alanya", null, 1, 90_000)];
    const q: Query = { city: "alanya", page: 1 };
    const c = cityCtx(one, one, q, geoIndex(one));
    expect(JSON.stringify([cityPage(q)!.parts(c), cityPage(q)!.faq(c)])).not.toMatch(/undefined|NaN|null|\[object/);
    for (const q of country) {
      const c = cityCtx(one, one, q, geoIndex(one));
      const page = cityPage(q)!;
      expect(JSON.stringify([page.lead!(c), page.parts(c), page.faq(c)])).not.toMatch(/undefined|NaN|null|\[object/);
    }
  }));
});

describe("city page data", () => {
  it("counts districts, the cheapest and the dearest metre", () => withLang("ru", () => {
    const c = ctxOf({ city: "alanya", page: 1 });
    expect(c.areas.map((a) => [a.slug, a.n])).toEqual([["payallar", 6], ["center", 6]]);
    expect([c.low?.slug, c.high?.slug]).toEqual(["payallar", "center"]);
    expect(c.areas[0].one).toBe(61_000);
  }));
  it("projects are grouped by their smallest flat, 4+1 and larger together", () => {
    const c = ctxOf({ city: "mersin", deal: "sale", type: "apartments", page: 1 });
    expect(c.entry.map((e) => [e.beds, e.n, e.median])).toEqual([[0, 1, null], [1, 3, 70_000], [2, 1, null], [4, 1, null]]);
  });
  it("the pages of the country compare its cities", () => withLang("ru", () => {
    const c = ctxOf({ deal: "sale", type: "villas", page: 1 });
    expect(c.houses.map((h) => [h.layout, h.n, h.median])).toEqual([["3+1", 4, 350_000], ["4+1", 3, 500_000]]);
    expect(c.sea(500)).toBe(6);
    expect(ctxOf({ page: 1 }).areas.map((a) => [a.slug, a.href])).toEqual([
      ["antalya", "/ru/turkey/antalya/"], ["alanya", "/ru/turkey/alanya/"], ["mersin", "/ru/turkey/mersin/"], ["fethiye", "/ru/turkey/fethiye/"],
    ]);
    expect([countryKind({ deal: "sale" }), countryKind({ deal: "sale", type: "apartments", feature: "sea-view" })]).toEqual([null, null]);
  }));
  it("other landings keep the general texts", () => {
    expect(cityPage({ city: "alanya", district: "oba" })).toBeNull();
    expect(cityPage({ city: "alanya", deal: "sale", type: "apartments", feature: "sea-view" })).toBeNull();
    expect(cityPage({ city: "istanbul" })).toBeNull();
    expect(faq({ city: "istanbul", page: 1 }, stats([]), geo).length).toBeGreaterThan(0);
  });
  it("a page with texts of its own is indexed even with the same objects as its city", () => {
    expect(indexableQuery(all, { city: "mersin", deal: "sale", type: "apartments" })).toBe(true);
    expect(indexableQuery(all, { city: "mersin", deal: "sale", complexes: true })).toBe(false);
  });
});

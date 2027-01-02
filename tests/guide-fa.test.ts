import { describe, expect, it, vi } from "vitest";
import type { Property } from "@/lib/api";
import { AREA_PAGES } from "@/lib/areas/slugs";
import { geoIndex } from "@/lib/catalog";
import { FA_BUYING_TEXTS } from "@/lib/fa/guide-buying";
import { liveCtx } from "@/lib/fa/guide-live";
import { FA_LIVING_TEXTS } from "@/lib/fa/guide-living";
import { faFeatured, faGuides } from "@/lib/fa/guide-menu";
import { FA_SLUGS, isFaSlug, type FaSlug } from "@/lib/guide/fa-slugs";
import { GUIDE_SLUGS } from "@/lib/guide/menu";
import { langHref } from "@/lib/i18n";
import { withLang } from "@/lib/lang";
import { priceCtx } from "@/lib/prices";
import { SERVICE_BY_SLUG } from "@/lib/services";

// Next.js puts it on globalThis; without it withLang() can't switch the language.
await vi.hoisted(async () => {
  Object.assign(globalThis, { AsyncLocalStorage: (await import("node:async_hooks")).AsyncLocalStorage });
});

let id = 1;
const flats = (city: string, district: string, base: number): Property[] => [1, 2].flatMap((b) => Array.from({ length: 5 }, (_, i) => ({
  id: id++, title: "", city, district, districtSlug: district, bedMin: b, bedMax: b, bedKnown: true, studio: false, bathrooms: 1, area: 40 + b * 25,
  price: base * b + i * 1000, priceMax: null, currency: "EUR", priceEur: base * b + i * 1000, isProject: false, types: ["Квартиры"], tags: [], images: [], photoCount: 0,
}) as Property));
const full = [...flats("alanya", "oba", 90_000), ...flats("alanya", "payallar", 60_000), ...flats("antalya", "konyaalti", 150_000), ...flats("istanbul", "fatih", 200_000)];
const rates = { EUR: 1, USD: 1.07, RUB: 88, TRY: 55 };
const texts = { ...FA_BUYING_TEXTS, ...FA_LIVING_TEXTS };

const page = (slug: FaSlug, all: Property[]) => {
  const geo = geoIndex(all);
  const prices = (c: "" | "alanya" | "antalya") => priceCtx(all, c, geo, rates, null);
  const base = { lira: (n: number, to = n) => `${n} تا ${to} لیر`, eur: (n: number) => `${n} یورو` };
  return texts[slug](liveCtx(base, rates, { all: prices(""), alanya: prices("alanya"), antalya: prices("antalya"), projects: { all: 9, alanya: 4, antalya: 5 } }));
};
const fa = <T>(fn: () => T) => withLang("fa", fn);

describe("guide pages in Persian only", () => {
  it.each(FA_SLUGS.map((s) => [s]))("«%s» fits the search results and has no holes", (slug) => fa(() => {
    for (const all of [full, []]) {
      const p = page(slug, all);
      expect(p.title.length, p.title).toBeLessThanOrEqual(62);
      expect(p.description.length, p.description).toBeGreaterThan(110);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
      expect(p.facts).toHaveLength(3);
      expect(p.faq.length).toBeGreaterThan(3);
      expect(p.sources.length).toBeGreaterThan(1);
      const text = JSON.stringify({ ...p, sources: [], objects: null });
      expect(text.replace('"objects":null', "")).not.toMatch(/undefined|NaN|null|false|Infinity|\[object|[а-яё]/i);
      // Arabic letters that look like the Persian ones break search and sorting.
      expect(text).not.toMatch(/[يكىة٠-٩۰-۹]/);
    }
  }));
  it("links only to pages that exist in Persian", () => fa(() => {
    for (const slug of FA_SLUGS) {
      const p = page(slug, full);
      const hrefs = [...[p.lead, p.body, ...p.faq.map((f) => f.a)].join(" ").matchAll(/\]\((\S+?)\)/g)].map((m) => m[1]).concat(p.links.map((l) => l[1]));
      for (const h of hrefs) {
        expect(h, slug).toMatch(/^\/fa\//);
        const [, section, name] = /^\/fa\/(guide|services|blog\/area-guides)\/([\w-]+)\//.exec(h) ?? [];
        if (section === "guide") expect(isFaSlug(name) || (GUIDE_SLUGS as readonly string[]).includes(name), h).toBe(true);
        if (section === "services") expect(SERVICE_BY_SLUG[name], h).toBeTruthy();
        if (section === "blog/area-guides") expect(AREA_PAGES, h).toContain(name);
      }
      expect(p.links.some((l) => l[1].endsWith(`/guide/${slug}/`))).toBe(false);
    }
  }));
  it("are in the menus of the Persian site alone", () => {
    expect(fa(() => faGuides().flatMap((g) => g.items.map((i) => i.slug)))).toEqual([...FA_SLUGS]);
    expect(withLang("ru", () => [...faGuides(), ...faFeatured()])).toEqual([]);
  });
  it("lead to the guide in another language", () => {
    expect(langHref("/fa/guide/iranians/", "ru")).toBe("/ru/guide/");
    expect(langHref("/fa/guide/iranians/", "en")).toBe("/en/guide/");
    expect(langHref("/fa/guide/costs/", "ru")).toBe("/ru/guide/costs/");
  });
});

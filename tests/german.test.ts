import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseRequest, requestHref } from "@/lib/ai-search";
import { AREA_PAGES, AREA_SLUGS } from "@/lib/areas/slugs";
import { EN_AREA_GUIDES, EN_HUB } from "@/lib/areas/en";
import { CITIZENSHIP } from "@/lib/citizenship";
import { DE_AREA_GUIDES, DE_HUB } from "@/lib/de/areas";
import { DE_GUIDE } from "@/lib/de/guide";
import { EN_GUIDE } from "@/lib/guide/en";
import { GUIDE_SLUGS } from "@/lib/guide/menu";
import { EMPTY, classicHref } from "@/lib/hero-search";
import { trIn } from "@/lib/lang";
import { SERVICES_DE } from "@/lib/de/services";
import { SERVICES_EN } from "@/lib/services-en";
import de from "@/lib/words/de.json";
import deClient from "@/lib/words/de-client.json";
import fa from "@/lib/words/fa.json";

const all: Record<string, string> = de;
const c = { byPrice: ["Kepez (≈ 1.240 €)", "Lara (≈ 2.000 €)"] };
const parts = (md: string) => md.match(/^## /gm)?.length ?? 0;
const text = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(text).join("\n") : v && typeof v === "object" ? Object.values(v).map(text).join("\n") : "");
const links = (s: string) => [...s.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);

describe("addresses", () => {
  it("every pattern with the languages knows German", () => {
    const files = (readdirSync("src", { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f));
    const lists = files.flatMap((f) => [...readFileSync(`src/${f}`, "utf8").matchAll(/\((?:\?:)?((?:ru\|)?en(?:\|\w\w)+)\)/g)].map((m) => `${f}: ${m[1]}`));
    expect(lists.length).toBeGreaterThan(3);
    expect(lists.filter((l) => !l.endsWith("en|fa|de"))).toEqual([]);
  });
});

describe("German", () => {
  it("has a text for every entry the dictionary needs, without Cyrillic", () => {
    expect(Object.keys(fa).filter((en) => !(en in all))).toEqual([]);
    for (const [en, t] of Object.entries(all)) {
      expect(t.trim(), en).not.toBe("");
      expect(t, en).not.toMatch(/[а-яё]/i);
    }
  });
  it("keeps the browser's part of the dictionary equal to the whole one", () => {
    expect(Object.entries(deClient as Record<string, string>).filter(([en, t]) => all[en] !== t)).toEqual([]);
  });
  it("falls back to English", () => {
    expect(trIn("de", "Нет перевода", "No such text in the dictionary")).toBe("No such text in the dictionary");
  });
  it("understands a request in German", () => {
    const v = {
      cities: [{ slug: "alanya", label: "Alanya", forms: ["Алания", "Alanya"] }],
      districts: [{ slug: "mahmutlar", city: "alanya", label: "Mahmutlar", forms: ["Махмутлар", "Mahmutlar"] }],
      types: [{ slug: "apartments", label: "Wohnungen", residential: true }, { slug: "villas", label: "Villen", residential: true }],
      features: [{ slug: "sea-view", label: "Meerblick" }],
    };
    const href = (q: string) => requestHref(parseRequest(q, v, "de"), v, "de");
    expect(href("Wohnung mit 2 Schlafzimmern in Mahmutlar mit Meerblick bis 200.000 Euro")).toBe("/de/turkey/alanya/mahmutlar/sale/apartments/sea-view/?rooms=2&price_to=200000");
    expect(href("Alanya bis 120 Tausend Euro")).toBe("/de/turkey/alanya/sale/apartments/?price_to=120000");
    expect(href("Villa in Alanya")).toBe("/de/turkey/alanya/sale/villas/");
    expect(classicHref({ ...EMPTY, city: "alanya", type: "apartments", max: "150.000" }, [{ value: "apartments", residential: true }], "de")).toBe("/de/turkey/alanya/sale/apartments/price-to-150000/");
  });
});

describe("German long texts match the English ones", () => {
  const ctx = { lira: (a: number, b = a) => `${a}–${b}`, eur: (a: number, b = a) => `${a}–${b}` } as never;
  it.each(GUIDE_SLUGS.map((s) => [s]))("buyer's guide «%s»", (slug) => {
    const [d, en] = [DE_GUIDE[slug](ctx), EN_GUIDE[slug](ctx)];
    expect(parts(d.body)).toBe(parts(en.body));
    expect([d.facts.length, d.faq.length, d.steps?.length, d.sources.length, d.links.length]).toEqual([en.facts.length, en.faq.length, en.steps?.length, en.sources.length, en.links.length]);
    expect(d.sources.map((s) => s.url)).toEqual(en.sources.map((s) => s.url));
    expect(d.title.length, d.title).toBeLessThanOrEqual(65);
    expect(d.description.length, d.description).toBeLessThanOrEqual(165);
    // The same amounts: a tariff changed in one language must change in the other.
    const sums = (p: typeof d) => (text([p.body, p.faq.map((f) => f.a)]).match(/\d{4,}/g) ?? []).sort();
    expect(sums(d).filter((n) => !/^20[0-3]\d$/.test(n))).toEqual(sums(en).filter((n) => !/^20[0-3]\d$/.test(n)));
  });
  it.each(AREA_SLUGS.map((s) => [s]))("district «%s»", (slug) => {
    const [d, en] = [DE_AREA_GUIDES[slug], EN_AREA_GUIDES[slug]];
    expect([parts(d.body), d.fits.length, d.mind.length, d.faq.length]).toEqual([parts(en.body), en.fits.length, en.mind.length, en.faq.length]);
    expect(d.sources).toEqual(en.sources);
    expect(d.title.length, d.title).toBeLessThanOrEqual(65);
    expect(d.description.length, d.description).toBeLessThanOrEqual(165);
  });
  it("comparison of the districts", () => {
    expect(parts(DE_HUB.body)).toBe(parts(EN_HUB.body));
    expect(DE_HUB.picks.map((p) => p.to)).toEqual(EN_HUB.picks.map((p) => p.to));
    expect(DE_HUB.faq(c).length).toBe(EN_HUB.faq(c).length);
  });
  it("citizenship and services", () => {
    const { de: d, en } = CITIZENSHIP;
    for (const k of ["GIVES", "WAYS", "INVEST", "STEPS", "DOCS", "FAQ"] as const) expect(d[k].length, k).toBe(en[k].length);
    for (const [slug, e] of Object.entries(SERVICES_EN)) {
      const s = SERVICES_DE[slug];
      expect([s?.faq?.length, s?.docs?.items.length, s?.tables?.map((t) => [t.id, t.rows.length, t.head?.length])], slug).toEqual([e.faq?.length, e.docs?.items.length, e.tables?.map((t) => [t.id, t.rows.length, t.head?.length])]);
    }
  });
  it("lead only to German pages", () => {
    const long = text([GUIDE_SLUGS.map((s) => DE_GUIDE[s](ctx)), DE_AREA_GUIDES, { ...DE_HUB, faq: DE_HUB.faq(c) }, SERVICES_DE, CITIZENSHIP.de]);
    for (const h of links(long)) {
      expect(h).toMatch(/^\/de\//);
      const area = /^\/de\/blog\/area-guides\/([\w-]+)\//.exec(h)?.[1];
      if (area) expect(AREA_PAGES, h).toContain(area);
    }
    expect(long).not.toMatch(/[а-яё]/i);
  });
});

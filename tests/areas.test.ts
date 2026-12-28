import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QUARTERS } from "@/lib/admin/objects";
import { AREAS } from "@/lib/areas/data";
import { EN_AREA_GUIDES, EN_HUB } from "@/lib/areas/en";
import { AREA_POINTS, AREA_SHAPES } from "@/lib/areas/map";
import { RU_AREA_GUIDES, RU_HUB } from "@/lib/areas/ru";
import { AREA_PAGES, AREA_SLUGS, isAreaPage } from "@/lib/areas/slugs";
import { langHref } from "@/lib/i18n";
import { middleware } from "@/middleware";

const c = { byPrice: ["Кепез (≈ 1 240 €)", "Лара (≈ 2 000 €)"] };
const parts = (md: string) => md.match(/^## /gm)?.length ?? 0;
const text = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(text).join("\n") : v && typeof v === "object" ? Object.values(v).map(text).join("\n") : "");

describe("guides to the districts of Antalya", () => {
  it.each(AREA_SLUGS.map((s) => [s]))("«%s» has the same shape in both languages", (slug) => {
    const [ru, en] = [RU_AREA_GUIDES[slug], EN_AREA_GUIDES[slug]];
    expect(parts(ru.body)).toBeGreaterThan(2);
    expect(parts(en.body)).toBe(parts(ru.body));
    expect([en.fits.length, en.mind.length, en.faq.length]).toEqual([ru.fits.length, ru.mind.length, ru.faq.length]);
    expect(en.sources).toEqual(ru.sources);
  });
  it("compares them with the same sections, picks and questions", () => {
    expect(parts(EN_HUB.body)).toBe(parts(RU_HUB.body));
    expect(EN_HUB.picks.map((p) => p.to)).toEqual(RU_HUB.picks.map((p) => p.to));
    expect(new Set(RU_HUB.picks.flatMap((p) => p.to))).toEqual(new Set(AREA_SLUGS));
    expect(EN_HUB.faq(c).length).toBe(RU_HUB.faq(c).length);
  });
  it("keeps titles and descriptions within the length of a search result", () => {
    for (const p of [...Object.values(RU_AREA_GUIDES), ...Object.values(EN_AREA_GUIDES), RU_HUB, EN_HUB]) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(62);
      expect(p.description.length, p.description).toBeLessThanOrEqual(165);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(100);
    }
  });
  it("links only pages of its own language", () => {
    const ru = text([RU_AREA_GUIDES, { ...RU_HUB, faq: RU_HUB.faq(c) }]);
    const en = text([EN_AREA_GUIDES, { ...EN_HUB, faq: EN_HUB.faq(c) }]);
    expect(ru).not.toContain("](/en/");
    expect(en).not.toContain("](/ru/");
    expect(en).not.toMatch(/[а-яё]/i);
    for (const [, to] of `${ru}\n${en}`.matchAll(/\]\(\/(?:ru|en)\/blog\/area-guides\/([a-z]+)\//g)) expect(AREA_PAGES).toContain(to);
  });
  it("has a shape on the map for every district", () => {
    expect(AREAS.map((a) => a.slug)).toEqual([...AREA_SLUGS]);
    for (const a of AREAS) for (const s of [...a.shapes, ...(a.around ? [a.around] : [])]) expect(AREA_SHAPES[s], s).toMatch(/^M/);
    expect(AREA_POINTS.airport).toHaveLength(2);
  });
});

describe("quarters named in the texts of objects", () => {
  const is = (q: keyof typeof QUARTERS, s: string) => new RegExp(QUARTERS[q], "i").test(s);
  it("finds Lara and Altıntaş in every spelling", () => {
    for (const s of ["Квартира 2+1, район Лара", "в Ларе рядом с морем", "Апартаменты в Фенере", "Гюзелоба, у пляжа"]) expect(is("lara", s), s).toBe(true);
    for (const s of ["Алтынташ, Аксу", "в Алтынташе", "Altıntaş"]) expect(is("altintas", s), s).toBe(true);
  });
  it("does not take other words for Lara", () => {
    for (const s of ["Кухня Лаванда", "Центр Муратпаши", "Квартира в Кепезе"]) expect(is("lara", s), s).toBe(false);
  });
});

describe("addresses of the district guides", () => {
  const at = (url: string) => middleware(new NextRequest(new URL(url)));
  const loc = (url: string) => at(url).headers.get("location");
  const rewrite = (url: string) => at(url).headers.get("x-middleware-rewrite");
  afterEach(() => vi.unstubAllEnvs());

  it("exist in both languages, the rest of the blog in Russian", () => {
    expect(isAreaPage("area-guides", "lara")).toBe(true);
    expect(isAreaPage("area-guides", "mahmutlar")).toBe(false);
    expect(isAreaPage("news", "lara")).toBe(false);
    expect(rewrite("https://azpo.ru/en/blog/area-guides/lara/")).toBeNull();
    expect(loc("https://azpo.ru/en/blog/area-guides/lara/")).toBeNull();
    expect(loc("https://azpo.ru/en/blog/area-guides/antalya")).toBe("https://azpo.ru/en/blog/area-guides/antalya/");
    expect(rewrite("https://azpo.ru/en/blog/area-guides/mahmutlar/")).toContain("/_old/en/blog/area-guides/mahmutlar/");
    expect(rewrite("https://azpo.ru/en/blog/area-guides/")).toContain("/_old/en/blog/area-guides/");
  });
  it("move to azpo.com with the other English pages", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://azpo.ru");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_INTL", "https://azpo.com");
    expect(loc("https://azpo.ru/en/blog/area-guides/kemer/")).toBe("https://azpo.com/en/blog/area-guides/kemer/");
    expect(loc("https://azpo.com/en/blog/area-guides/kemer/")).toBeNull();
    expect(rewrite("https://azpo.com/en/blog/area-guides/kemer/")).toBeNull();
    expect(loc("https://azpo.com/ru/blog/area-guides/kemer/")).toBe("https://azpo.ru/ru/blog/area-guides/kemer/");
  });
  it("lead the language switch to the same page", () => {
    expect(langHref("/ru/blog/area-guides/belek/", "en")).toBe("/en/blog/area-guides/belek/");
    expect(langHref("/ru/blog/area-guides/belek", "en")).toBe("/en/blog/area-guides/belek/");
    expect(langHref("/en/blog/area-guides/antalya/", "ru")).toBe("/ru/blog/area-guides/antalya/");
    expect(langHref("/ru/blog/area-guides/mahmutlar/", "en")).toBe("/en/");
    expect(langHref("/ru/blog/", "en")).toBe("/en/");
    expect(langHref("/ru/turkey", "en")).toBe("/en/turkey/");
  });
});

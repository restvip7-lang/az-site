import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { PAGES, middleware } from "@/middleware";
import { listingPath, parseSegments, type GeoIndex } from "@/lib/catalog";
import { cardPath } from "@/lib/paths";
import { pageList } from "@/lib/listing";

const req = (path: string) => new NextRequest(new URL(path, "https://azpo.ru"));
const location = (path: string) => middleware(req(path)).headers.get("location");

describe("middleware", () => {
  it("sends / to the Russian home in one hop", () => {
    const res = middleware(req("/"));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://azpo.ru/ru/");
  });
  it("adds the trailing slash and keeps the query", () => {
    expect(location("/ru/turkey?rooms=2")).toBe("https://azpo.ru/ru/turkey/?rooms=2");
  });
  it("moves old azpo.ru pages with 301", () => {
    const res = middleware(req("/ru/citizenship"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://azpo.ru/ru/services/citizenship/");
    expect(location("/en/contact-us")).toBe("https://azpo.ru/en/contacts/");
    expect(location("/exclusive")).toBe("https://azpo.ru/ru/turkey/sale/exclusive/");
    expect(location("/ru/kontakty")).toBe("https://azpo.ru/ru/contacts/");
    expect(location("/ru/contact/")).toBe("https://azpo.ru/ru/contacts/");
  });
  it("hands old catalogue URLs to the property-turkey handler without a slash hop", () => {
    for (const p of ["/ru/property-turkey/570", "/property-turkey/570", "/en/property-turkey/alanya"]) {
      const res = middleware(req(p));
      expect(res.headers.get("location")).toBeNull();
      expect(res.headers.get("x-middleware-rewrite")).toMatch(/\/(ru|en)\/property-turkey\/[^/]+\/$/);
    }
  });
  it("reads the old object pages /property-turkey-details/<id> as /property-turkey/<id>", () => {
    const cases: [string, string][] = [
      ["/ru/property-turkey-details/820", "https://azpo.ru/ru/property-turkey/820/"],
      ["/ru/property-turkey-details/820/", "https://azpo.ru/ru/property-turkey/820/"],
      ["/en/property-turkey-details/820", "https://azpo.ru/en/property-turkey/820/"],
      ["/property-turkey-details/820", "https://azpo.ru/ru/property-turkey/820/"],
    ];
    for (const [from, to] of cases) expect(middleware(req(from)).headers.get("x-middleware-rewrite")).toBe(to);
  });
  it("hands other old URLs to the catch-all without a slash hop", () => {
    const cases: [string, string][] = [
      ["/ru/objects/az1044", "https://azpo.ru/ru/objects/az1044/"],
      ["/ru/property-type/villas", "https://azpo.ru/ru/property-type/villas/"],
      ["/objects/az1044", "https://azpo.ru/ru/_old/objects/az1044/"],
      ["/nedvizhimost-v-turtsii/mahmutlar", "https://azpo.ru/ru/_old/nedvizhimost-v-turtsii/mahmutlar/"],
      ["/en/blog/some-post", "https://azpo.ru/ru/_old/en/blog/some-post/"],
      ["/vtorichnaya/", "https://azpo.ru/ru/_old/vtorichnaya/"],
    ];
    for (const [from, to] of cases) {
      const res = middleware(req(from));
      expect(res.headers.get("location")).toBeNull();
      expect(res.headers.get("x-middleware-rewrite")).toBe(to);
    }
    // The site's own pages still get the slash redirect.
    expect(location("/ru/blog")).toBe("https://azpo.ru/ru/blog/");
    expect(location("/en/services/citizenship")).toBe("https://azpo.ru/en/services/citizenship/");
  });
  it("knows every page folder of the site", () => {
    const dirs = readdirSync(join(process.cwd(), "src/app/[lang]"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("[")).map((d) => d.name).sort();
    expect([...PAGES].sort()).toEqual(dirs);
  });
  it("breaks the loop with the old site's cached 'remove the slash' redirect", () => {
    const first = middleware(req("/ru"));
    expect(first.status).toBe(308);
    expect(first.headers.get("location")).toBe("https://azpo.ru/ru/");
    expect(first.headers.get("cache-control")).toBe("no-store");
    expect(first.cookies.get("azpo_slash")?.value).toBe("/ru");
    // The browser's cache sends /ru/ back to /ru: this time the page itself, no redirect.
    const again = new NextRequest(new URL("/ru", "https://azpo.ru"), { headers: { cookie: "azpo_slash=/ru" } });
    const res = middleware(again);
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("x-middleware-rewrite")).toBe("https://azpo.ru/ru/");
    // Other redirects are cached for an hour only.
    expect(middleware(req("/")).headers.get("cache-control")).toBe("public, max-age=3600");
  });
  it("sends the old demo address to azpo.ru", () => {
    const res = middleware(new NextRequest(new URL("https://azpo.usmanov.biz/ru/turkey/?rooms=2")));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://azpo.ru/ru/turkey/?rooms=2");
  });
  it("marks filtered catalogue pages noindex", () => {
    expect(middleware(req("/ru/turkey/alanya/?price_to=100000")).headers.get("x-robots-tag")).toBe("noindex, follow");
    expect(middleware(req("/ru/turkey/alanya/")).headers.get("x-robots-tag")).toBeNull();
  });
});

describe("English", () => {
  it("serves /en/ pages and keeps old English blog URLs on the redirect lookup", () => {
    const home = middleware(req("/en/"));
    expect(home.headers.get("location")).toBeNull();
    expect(home.headers.get("x-middleware-rewrite")).toBeNull();
    expect(middleware(req("/en/blog/news/")).headers.get("x-middleware-rewrite")).toBe("https://azpo.ru/ru/_old/en/blog/news/");
    expect(middleware(req("/en/turkey/alanya/?rooms=2")).headers.get("x-robots-tag")).toBe("noindex, follow");
  });
  it("builds English catalogue URLs", () => {
    expect(listingPath({ city: "alanya", district: "mahmutlar" }, "en")).toBe("/en/turkey/alanya/mahmutlar/");
    expect(cardPath({ id: 1046, city: "antalya", districtSlug: "konyaalti" }, "en")).toBe("/en/turkey/antalya/konyaalti/sale/id1046/");
  });
});

describe("catalogue URLs", () => {
  const geo = {
    cities: new Map([["alanya", { count: 2, districts: new Map([["mahmutlar", { count: 1, name: "Mahmutlar" }]]) }]]),
  } as unknown as GeoIndex;
  it("parses city, district, type and card URLs", () => {
    expect(parseSegments(["alanya", "mahmutlar"], geo)).toEqual({ kind: "listing", q: { page: 1, city: "alanya", district: "mahmutlar" } });
    expect(parseSegments(["alanya", "mahmutlar", "sale", "id1046"], geo)).toMatchObject({ kind: "card", id: 1046 });
    expect(parseSegments(["alanya", "page-1"], geo)).toEqual({ kind: "redirect", to: "/ru/turkey/alanya/" });
    expect(parseSegments(["nowhere"], geo)).toBeNull();
  });
  it("builds the same URLs back", () => {
    expect(listingPath({ city: "alanya", district: "mahmutlar" })).toBe("/ru/turkey/alanya/mahmutlar/");
    expect(listingPath({ city: "alanya", page: 3 })).toBe("/ru/turkey/alanya/page-3/");
    expect(cardPath({ id: 1046, city: "antalya", districtSlug: "konyaalti" })).toBe("/ru/turkey/antalya/konyaalti/sale/id1046/");
  });
  it("has landings across all types for citizenship, residence permit, investment and hot offers", () => {
    expect(parseSegments(["alanya", "sale", "citizenship"], geo)).toEqual({ kind: "listing", q: { page: 1, city: "alanya", deal: "sale", feature: "citizenship" } });
    expect(listingPath({ deal: "sale", feature: "hot" })).toBe("/ru/turkey/sale/hot/");
    expect(parseSegments(["sale", "apartments", "hot"], geo)).toBeNull();
    expect(parseSegments(["sale", "sea-view"], geo)).toBeNull();
  });
});

describe("pageList", () => {
  it("shows every page up to seven", () => {
    expect(pageList(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it("puts gaps (0) around the current page", () => {
    expect(pageList(1, 8)).toEqual([1, 2, 3, 4, 0, 8]);
    expect(pageList(5, 12)).toEqual([1, 0, 4, 5, 6, 0, 12]);
    expect(pageList(8, 8)).toEqual([1, 0, 5, 6, 7, 8]);
  });
  it("shows a single skipped page instead of a gap", () => {
    expect(pageList(5, 8)).toEqual([1, 0, 4, 5, 6, 7, 8]);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { absUrl, hrefFor, splitDomains } from "@/lib/domains";
import { languageAlternates } from "@/lib/i18n";

const at = (url: string) => middleware(new NextRequest(new URL(url)));
const loc = (url: string) => at(url).headers.get("location");
const rewrite = (url: string) => at(url).headers.get("x-middleware-rewrite");

describe("one domain (no NEXT_PUBLIC_SITE_URL_INTL)", () => {
  it("keeps paths relative", () => {
    expect(splitDomains()).toBe(false);
    expect(hrefFor("/en/turkey/")).toBe("/en/turkey/");
    expect(languageAlternates("/turkey/")).toEqual({ ru: "/ru/turkey/", en: "/en/turkey/", fa: "/fa/turkey/", de: "/de/turkey/", "x-default": "/ru/turkey/" });
    expect(loc("https://azpo.ru/en/turkey")).toBe("https://azpo.ru/en/turkey/");
  });
});

describe("Russian on azpo.ru, other languages on azpo.com", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://azpo.ru");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_INTL", "https://azpo.com/");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("builds addresses on the language's domain", () => {
    expect(absUrl("/en/turkey/")).toBe("https://azpo.com/en/turkey/");
    expect(absUrl("/fa/turkey/")).toBe("https://azpo.com/fa/turkey/");
    expect(absUrl("/ru/turkey/")).toBe("https://azpo.ru/ru/turkey/");
    expect(hrefFor("/admin/")).toBe("https://azpo.ru/admin/");
  });
  it("links language versions across the domains, x-default English", () => {
    expect(languageAlternates("/turkey/")).toEqual({
      ru: "https://azpo.ru/ru/turkey/",
      en: "https://azpo.com/en/turkey/",
      fa: "https://azpo.com/fa/turkey/",
      de: "https://azpo.com/de/turkey/",
      "x-default": "https://azpo.com/en/turkey/",
    });
    expect(languageAlternates("/blog/", ["ru"])).toEqual({ ru: "https://azpo.ru/ru/blog/" });
  });
  it("sends each home to its language", () => {
    expect(loc("https://azpo.ru/")).toBe("https://azpo.ru/ru/");
    expect(loc("https://azpo.com/")).toBe("https://azpo.com/en/");
    expect(loc("https://www.azpo.com/")).toBe("https://azpo.com/en/");
  });
  it("moves English pages off azpo.ru and Russian pages and the admin off azpo.com, in one hop", () => {
    const res = at("https://azpo.ru/en/turkey/alanya?rooms=2");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://azpo.com/en/turkey/alanya/?rooms=2");
    expect(loc("https://azpo.ru/en/")).toBe("https://azpo.com/en/");
    expect(loc("https://azpo.com/ru/turkey/")).toBe("https://azpo.ru/ru/turkey/");
    expect(loc("https://azpo.com/ru")).toBe("https://azpo.ru/ru/");
    expect(loc("https://azpo.com/admin/leads/")).toBe("https://azpo.ru/admin/leads/");
  });
  it("sends old English pages straight to azpo.com", () => {
    expect(loc("https://azpo.ru/en/contact-us")).toBe("https://azpo.com/en/contacts/");
    expect(loc("https://azpo.com/contact-us")).toBe("https://azpo.com/en/contacts/");
    expect(loc("https://azpo.com/exclusive")).toBe("https://azpo.com/en/turkey/sale/exclusive/");
    expect(loc("https://azpo.ru/exclusive/")).toBe("https://azpo.ru/ru/turkey/sale/exclusive/");
    expect(loc("https://azpo.com/citizenship/")).toBe("https://azpo.com/en/services/citizenship/");
    expect(loc("https://azpo.ru/citizenship")).toBe("https://azpo.ru/ru/services/citizenship/");
  });
  it("treats old azpo.com addresses without a language as English", () => {
    expect(rewrite("https://azpo.com/property-turkey/570")).toBe("https://azpo.com/en/property-turkey/570/");
    expect(rewrite("https://azpo.com/objects/az1044")).toBe("https://azpo.com/en/_old/objects/az1044/");
    expect(rewrite("https://azpo.com/blog/shopping-in-alanya/")).toBe("https://azpo.com/en/_old/en/blog/shopping-in-alanya/");
    expect(rewrite("https://azpo.ru/blog/some-post/")).toBe("https://azpo.ru/ru/_old/blog/some-post/");
    expect(rewrite("https://azpo.ru/objects/az1044")).toBe("https://azpo.ru/ru/_old/objects/az1044/");
    // Old English catalogue and blog addresses on azpo.ru are resolved there, straight to azpo.com.
    expect(rewrite("https://azpo.ru/en/property-turkey/alanya")).toBe("https://azpo.ru/en/property-turkey/alanya/");
    expect(rewrite("https://azpo.ru/en/blog/some-post")).toBe("https://azpo.ru/ru/_old/en/blog/some-post/");
  });
  it("serves robots.txt, sitemaps and llms.txt per domain", () => {
    expect(rewrite("https://azpo.com/robots.txt")).toBe("https://azpo.com/intl/robots.txt");
    expect(rewrite("https://azpo.com/sitemap.xml")).toBe("https://azpo.com/intl/sitemap.xml");
    expect(rewrite("https://azpo.com/llms.txt")).toBe("https://azpo.com/intl/llms.txt");
    expect(rewrite("https://azpo.ru/robots.txt")).toBeNull();
    expect(loc("https://azpo.ru/robots.txt")).toBeNull();
    expect(loc("https://azpo.ru/sitemap-objects-en.xml")).toBe("https://azpo.com/sitemap-objects-en.xml");
    expect(loc("https://azpo.com/sitemap-blog-ru.xml")).toBe("https://azpo.ru/sitemap-blog-ru.xml");
    expect(loc("https://azpo.com/sitemap-objects-en.xml")).toBeNull();
  });
  it("leaves other hosts (server checks, a bare IP) as they are", () => {
    expect(loc("http://127.0.0.1:3000/en/turkey/")).toBeNull();
    expect(rewrite("http://127.0.0.1:3000/robots.txt")).toBeNull();
  });
});

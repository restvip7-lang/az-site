import { NextResponse, type NextRequest } from "next/server";
import { isAreaPage } from "@/lib/areas/slugs";
import { absUrl, baseFor, hostOf, intlUrl, ruUrl, splitDomains } from "@/lib/domains";
import { LANGS } from "@/lib/langs";

// URL hygiene from the SEO spec, all in one hop:
// - "/" → 308 "/ru/" (the site's main language; azpo.ru is a Russian-language domain); the other languages live under /en/, /fa/;
// - URLs without a trailing slash → 308 to the slash form;
// - old azpo.ru and demo URLs → 301/308 to the new structure;
// - catalogue URLs with filter parameters → "X-Robots-Tag: noindex, follow" (their canonical is the clean URL).
// Two domains (NEXT_PUBLIC_SITE_URL_INTL set, see lib/domains): Russian on azpo.ru, every other language on azpo.com.
// - azpo.ru/en/… → azpo.com/en/…, azpo.com/ru/… and azpo.com/admin/… → azpo.ru;
// - azpo.com/ → /en/; old azpo.com addresses without a language were English and go to the English pages;
// - robots.txt, sitemap.xml and llms.txt answer for the domain they are asked on.

/** First path segments that are real routes; everything else is an old or unknown URL. */
const TOP_LEVEL: string[] = [...LANGS, "admin", "sitemaps"];
const OLD = "_old";
/** The site's own pages under /ru/ and /en/ (folders of src/app/[lang]); any other path there is an old or unknown URL. */
export const PAGES = ["about", "alerts", "blog", "careers", "contacts", "faq", "favorites", "germany", "guide", "kazakhstan", "prices", "privacy", "property-turkey", "reviews", "services", "team", "transfer", "turkey"];

const FILTER_PARAMS = ["price_from", "price_to", "rooms", "sort", "view", "q", "cur", "area_from", "area_to"];

/** Old static pages, as paths after the language prefix. */
const LEGACY_PAGES: Record<string, string> = {
  citizenship: "services/citizenship/",
  about: "about/",
  "contact-us": "contacts/",
  contact: "contacts/",
  contacts: "contacts/",
  kontakty: "contacts/",
  "azpo-tv": "about/",
  // The short link for social networks: azpo.ru/exclusive.
  exclusive: "turkey/sale/exclusive/",
};

// URLs are built from scratch: a clone of req.nextUrl keeps the slash style of the request,
// so "/ru" + "/" would come out as "/ru" again.
const target = (req: NextRequest, path: string) => new URL(`${path}${req.nextUrl.search}`, req.url);
// Browsers keep a permanent redirect without a lifetime forever: ours live an hour, so a later change can't strand anyone.
const permanent = (req: NextRequest, path: string, status = 308) => {
  const res = NextResponse.redirect(target(req, path), status);
  res.headers.set("Cache-Control", "public, max-age=3600");
  return res;
};

/** A permanent redirect to a site path, on the domain of its language when there are two. */
const go = (req: NextRequest, path: string, status = 308) => {
  if (!splitDomains()) return permanent(req, path, status);
  const res = NextResponse.redirect(new URL(`${absUrl(path)}${req.nextUrl.search}`), status);
  res.headers.set("Cache-Control", "public, max-age=3600");
  return res;
};

/** The host the visitor asked for (nginx passes it on), without the port and "www.". */
const requestHost = (req: NextRequest) => (req.headers.get("host") ?? req.nextUrl.host).split(":")[0].toLowerCase().replace(/^www\./, "");

/** Files that differ per domain: on azpo.com they come from /intl/…. */
const INTL_FILES = ["/robots.txt", "/sitemap.xml", "/llms.txt"];
const SITEMAP_FILE = /^\/sitemap-[a-z]+-([a-z]+)\.xml$/;

/**
 * The old azpo.ru removed the trailing slash with a permanent redirect, and browsers remember it: /ru/ → /ru from
 * their cache, our /ru → /ru/, and round again. The slash redirect is never cached and leaves a short mark; a
 * request that comes back without the slash right after it gets the page instead of another redirect.
 */
const SLASH_MARK = "azpo_slash";
function addSlash(req: NextRequest, pathname: string) {
  if (req.cookies.get(SLASH_MARK)?.value === pathname) {
    const res = NextResponse.rewrite(target(req, `${pathname}/`));
    res.cookies.delete(SLASH_MARK);
    return res;
  }
  const res = NextResponse.redirect(target(req, `${pathname}/`), 308);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(SLASH_MARK, pathname, { maxAge: 10, path: "/", httpOnly: true, sameSite: "lax", secure: req.nextUrl.protocol === "https:" });
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // The demo address moved to azpo.ru with the launch on our own server.
  if (req.nextUrl.hostname === "azpo.usmanov.biz") return NextResponse.redirect(new URL(`${pathname}${req.nextUrl.search}`, "https://azpo.ru"), 308);

  // Which domain was asked for. Anything else (the server's own checks, a bare IP) is served as azpo.ru.
  const split = splitDomains();
  const host = split ? requestHost(req) : "";
  const onIntl = split && host === hostOf(intlUrl());
  const onRu = split && host === hostOf(ruUrl());

  // robots.txt, sitemaps and llms.txt: each domain lists only its own pages.
  if (INTL_FILES.includes(pathname) || SITEMAP_FILE.test(pathname)) {
    const lang = SITEMAP_FILE.exec(pathname)?.[1];
    if (lang && ((onIntl && lang === "ru") || (onRu && lang !== "ru"))) {
      const res = NextResponse.redirect(new URL(pathname, baseFor(lang)), 301);
      res.headers.set("Cache-Control", "public, max-age=3600");
      return res;
    }
    if (onIntl && !lang) return NextResponse.rewrite(new URL(`/intl${pathname}`, req.url));
    return NextResponse.next();
  }

  const parts = pathname.split("/").filter(Boolean);
  const hasLang = (LANGS as readonly string[]).includes(parts[0]);
  const rest = hasLang ? parts.slice(1) : parts;
  const slashed = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // The old site opened an object at /property-turkey/820 and at /property-turkey-details/820.
  const details = rest[0] === "property-turkey-details";
  const catalogue = details || rest[0] === "property-turkey";
  // The blog is not in English, except the guides to the districts of Antalya: /en/blog/… are old addresses.
  const oldBlog = parts[0] === "en" && rest[0] === "blog" && !(rest.length === 3 && isAreaPage(rest[1], rest[2]));

  if (onIntl) {
    // azpo.com: the English home; Russian pages and the admin (its sign-in and keys belong to azpo.ru) on azpo.ru.
    if (pathname === "/" || pathname === "/index.php" || pathname === "/index.html") return go(req, "/en/");
    if (parts[0] === "ru" || parts[0] === "admin") return go(req, parts[0] === "ru" ? slashed : pathname, 301);
  } else if (onRu && hasLang && parts[0] !== "ru") {
    // azpo.ru/en/…: the English pages live on azpo.com. Old English addresses (/en/blog/…, /en/property-turkey/…,
    // /en/contact-us) are resolved below, straight to their final address there.
    const old = oldBlog || catalogue || (rest.length === 1 && LEGACY_PAGES[rest[0]]);
    if (!old) return go(req, slashed, 301);
  }

  // The language of addresses without one: old azpo.com pages were English, old azpo.ru pages Russian.
  const bare = onIntl ? "en" : "ru";

  if (pathname === "/" || pathname === "/index.php" || pathname === "/index.html") return go(req, "/ru/");

  // Old static pages: /citizenship, /ru/about, /en/contact-us … (an /en/ one goes to the English page).
  const legacy = rest.length === 1 && LEGACY_PAGES[rest[0]] ? `/${hasLang ? parts[0] : bare}/${LEGACY_PAGES[rest[0]]}` : undefined;
  if (legacy && legacy !== pathname) return go(req, legacy, 301);

  // Old catalogue URLs (/property-turkey/1044, /en/property-turkey/alanya, /ru/property-turkey/570 …) are
  // resolved by the property-turkey handler, which knows the data and redirects straight to the final URL,
  // in English for /en/ ones.
  if (catalogue && (details || parts[0] !== "ru" || !pathname.endsWith("/"))) {
    return NextResponse.rewrite(target(req, `/${[hasLang ? parts[0] : bare, "property-turkey", ...rest.slice(1)].join("/")}/`));
  }

  // Any other old URL (/en/blog/…, /some-page/) goes to the catch-all, which looks it up among the redirects set
  // in the admin and the old azpo.ru addresses, and otherwise answers with the site's 404 page. /en/blog/… are old
  // URLs too. No slash hop first: the old address redirects once.
  // Old azpo.com articles without a language (/blog/<post>/) were the English blog: looked up as /en/blog/<post>/.
  const oldPath = onIntl && parts[0] === "blog" ? `/en${slashed}` : slashed;
  if (!TOP_LEVEL.includes(parts[0]) || oldBlog) return NextResponse.rewrite(new URL(`/${bare}/${OLD}${oldPath}`, req.url));
  if (hasLang && rest.length && !PAGES.includes(rest[0]) && slashed !== pathname) return NextResponse.rewrite(target(req, slashed));

  if (!pathname.endsWith("/")) return addSlash(req, pathname);

  if (hasLang && parts[1] === "turkey" && FILTER_PARAMS.some((k) => searchParams.has(k))) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, follow");
    return res;
  }
  return NextResponse.next();
}

export const config = {
  // Everything except Next internals, API routes and files with an extension (images, robots.txt, sitemaps…).
  // Plus the per-domain files (robots.txt, sitemaps, llms.txt).
  matcher: ["/((?!_next/|api/|admin/api/|.*opengraph-image|.*\\.[a-zA-Z0-9]+$).*)", "/(robots\\.txt|sitemap\\.xml|llms\\.txt|sitemap-[a-z]+-[a-z]+\\.xml)"],
};

import { NextResponse, type NextRequest } from "next/server";

// URL hygiene from the SEO spec, all in one hop:
// - "/" → 308 "/ru/" (the site's main language; azpo.ru is a Russian-language domain); English lives under /en/;
// - URLs without a trailing slash → 308 to the slash form;
// - old azpo.ru and demo URLs → 301/308 to the new structure;
// - catalogue URLs with filter parameters → "X-Robots-Tag: noindex, follow" (their canonical is the clean URL).

/** First path segments that are real routes; everything else is an old or unknown URL. */
const TOP_LEVEL = ["ru", "en", "admin", "sitemaps"];
const OLD = "_old";
/** The site's own pages under /ru/ and /en/ (folders of src/app/[lang]); any other path there is an old or unknown URL. */
export const PAGES = ["about", "blog", "contacts", "faq", "favorites", "privacy", "property-turkey", "reviews", "services", "team", "transfer", "turkey"];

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

  if (pathname === "/" || pathname === "/index.php" || pathname === "/index.html") return permanent(req, "/ru/");

  const parts = pathname.split("/").filter(Boolean);
  const hasLang = parts[0] === "ru" || parts[0] === "en";
  const rest = hasLang ? parts.slice(1) : parts;

  // Old static pages: /citizenship, /ru/about, /en/contact-us … (an /en/ one goes to the English page).
  const legacy = rest.length === 1 && LEGACY_PAGES[rest[0]] ? `/${parts[0] === "en" ? "en" : "ru"}/${LEGACY_PAGES[rest[0]]}` : undefined;
  if (legacy && legacy !== pathname) return permanent(req, legacy, 301);

  // Old catalogue URLs (/property-turkey/1044, /en/property-turkey/alanya, /ru/property-turkey/570 …) are
  // resolved by the property-turkey handler, which knows the data and redirects straight to the final URL,
  // in English for /en/ ones.
  if (rest[0] === "property-turkey" && (parts[0] !== "ru" || !pathname.endsWith("/"))) {
    return NextResponse.rewrite(target(req, `/${parts[0] === "en" ? "en" : "ru"}/${rest.join("/")}/`));
  }

  // Any other old URL (/en/blog/…, /some-page/) goes to the /ru/ catch-all, which looks it up among
  // the redirects set in the admin and the old azpo.ru addresses, and otherwise answers with the site's 404 page.
  // The blog is Russian only, so /en/blog/… are old URLs too. No slash hop first: the old address redirects once.
  const slashed = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (!TOP_LEVEL.includes(parts[0]) || (parts[0] === "en" && parts[1] === "blog")) return NextResponse.rewrite(new URL(`/ru/${OLD}${slashed}`, req.url));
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
  matcher: ["/((?!_next/|api/|admin/api/|.*opengraph-image|.*\\.[a-zA-Z0-9]+$).*)"],
};

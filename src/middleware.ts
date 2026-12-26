import { NextResponse, type NextRequest } from "next/server";

// URL hygiene from the SEO spec, all in one hop:
// - "/" → 308 "/ru/" (the site's main language; azpo.ru is a Russian-language domain); English lives under /en/;
// - URLs without a trailing slash → 308 to the slash form;
// - old azpo.ru and demo URLs → 301/308 to the new structure;
// - catalogue URLs with filter parameters → "X-Robots-Tag: noindex, follow" (their canonical is the clean URL).

/** First path segments that are real routes; everything else is an old or unknown URL. */
const TOP_LEVEL = ["ru", "en", "admin", "sitemaps"];
const OLD = "_old";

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
const permanent = (req: NextRequest, path: string, status = 308) => NextResponse.redirect(target(req, path), status);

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

  if (!pathname.endsWith("/")) return permanent(req, `${pathname}/`);

  if (hasLang && parts[1] === "turkey" && FILTER_PARAMS.some((k) => searchParams.has(k))) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, follow");
    return res;
  }
  // Any other old URL (/en/blog/…, /some-page/) goes to the /ru/ catch-all, which looks it up among
  // the redirects set in the admin and otherwise answers with the site's 404 page.
  // The blog is Russian only, so /en/blog/… are old URLs too.
  if (!TOP_LEVEL.includes(parts[0]) || (parts[0] === "en" && parts[1] === "blog")) return NextResponse.rewrite(new URL(`/ru/${OLD}${pathname}`, req.url));
  return NextResponse.next();
}

export const config = {
  // Everything except Next internals, API routes and files with an extension (images, robots.txt, sitemaps…).
  matcher: ["/((?!_next/|api/|admin/api/|.*opengraph-image|.*\\.[a-zA-Z0-9]+$).*)"],
};

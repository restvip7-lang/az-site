import { NextResponse, type NextRequest } from "next/server";
import { getAllProperties, toCard } from "@/lib/api";
import { FEATURE_BY_SLUG, PAGE_SIZE, geoIndex, parseSegments, select } from "@/lib/catalog";
import { clientBot } from "@/lib/alert-bot";
import { readWhat, sayWhat } from "@/lib/alert-query";
import { applyFilters, parseFilters } from "@/lib/listing";
import { withLang } from "@/lib/lang";

// JSON for "show more" and for GET filters on a landing page. Reads the cached catalogue only,
// so user requests never hit the AZPO API directly.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const path = sp.get("path") ?? "";
  const m = path.match(/^\/(ru|en|fa|de)\/turkey\/(.*)$/);
  if (!m) return NextResponse.json({ error: "bad path" }, { status: 400 });

  const all = await getAllProperties();
  const parsed = parseSegments(m[2].split("/").filter(Boolean), geoIndex(all));
  if (!parsed || parsed.kind !== "listing") return NextResponse.json({ error: "not a listing" }, { status: 404 });

  const items = applyFilters(select(all, parsed.q), parseFilters(sp), (t) => FEATURE_BY_SLUG[t]?.test);
  const cache = { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" };
  // The hero search only needs the number for its button.
  if (sp.get("count")) return NextResponse.json({ total: items.length }, { headers: cache });
  // The subscription form names the search in words.
  if (sp.get("say")) {
    const what = readWhat(path, sp, geoIndex(all));
    const telegram = !!(await clientBot().catch(() => null));
    return NextResponse.json({ total: items.length, telegram, say: what && withLang(m[1], () => sayWhat(what)) }, { headers: cache });
  }
  const page = Math.max(1, Number(sp.get("page")) || 1);
  // The teasers' names, links and chips follow the language of the page that asks.
  const slice = withLang(m[1], () => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => toCard(p, 1)));
  return NextResponse.json(
    { items: slice, total: items.length, page, pages: Math.max(1, Math.ceil(items.length / PAGE_SIZE)) },
    { headers: cache },
  );
}

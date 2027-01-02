import { getAllProperties } from "@/lib/api";
import { geoIndex, h1, parseSegments, priceOf, select, stats } from "@/lib/catalog";
import { objects } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { isLang, tr, withLang } from "@/lib/lang";
import { OG_SIZE, localPhotoDataUrl, ogLang, ogCard, ogPhoto, photoDataUrl } from "@/lib/og";
import { DEST_IMG } from "@/components/CatalogHeader";
import { objectName } from "@/lib/paths";

// Open Graph images: an object card (/api/og/1046.jpg, in English /api/og/en-1046.jpg) and a catalogue landing
// (/api/og/landing.jpg?p=/ru/turkey/alanya/mahmutlar/): its photo, title and price. An Unsplash photo of an
// article or a service (/api/og/photo-1593201357902-a707a6c672a4.jpg): the photo alone.
export const revalidate = 86400;

const HEADERS = { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" };
const notFound = () => new Response("Not found", { status: 404 });

const photoOf = (src: string | undefined) =>
  src?.startsWith("/") ? localPhotoDataUrl(src, OG_SIZE.width, OG_SIZE.height) : photoDataUrl(src, OG_SIZE.width, OG_SIZE.height);

/** The share picture of a catalogue landing: its title and "N objects · from X". */
async function landing(seg: string[]) {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  const parsed = parseSegments(seg, geo);
  if (parsed?.kind !== "listing") return notFound();
  const q = { ...parsed.q, page: 1 };
  const items = select(all, q);
  const st = stats(items);
  // The same photo as the page header: the city photo, or the first good listing photo of the place.
  const img = (q.city && !q.district && DEST_IMG[q.city]) || items.find((p) => p.images[0] && p.photoCount > 5)?.images[0] || DEST_IMG[q.city ?? ""] || "/img/dest/istanbul.webp";
  const badge = [st.n ? objects(st.n) : "", st.min ? tr(`от ${priceOf(st.min)}`, `from ${priceOf(st.min)}`, { fa: `از ${priceOf(st.min)}`, de: `ab ${priceOf(st.min)}` }) : ""].filter(Boolean).join(" · ");
  const jpeg = await ogCard({ photo: await photoOf(img), kicker: tr("Каталог AZPO", "AZPO catalogue"), title: h1(q, geo), badge });
  return new Response(jpeg, { headers: HEADERS });
}

async function object(id: number) {
  const p = (await getAllProperties()).find((x) => x.id === id);
  if (!p) return notFound();
  // Without its own photo the object gets the photo of its city, or of Turkey.
  const photo = (await photoOf(p.images[0])) ?? (await photoOf(DEST_IMG[p.city] ?? "/img/dest/istanbul.webp"));
  const where = `${p.districtSlug ? `${districtName(p.districtSlug, p.district)}, ` : ""}${cityName(p.city)}`;
  const jpeg = await ogCard({ photo, kicker: `${where} · ID ${p.id}`, title: objectName(p, { where: false }), badge: priceOf(p) });
  return new Response(jpeg, { headers: HEADERS });
}

export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = (await params).file;
  if (file === "landing.jpg") {
    const [lang, country, ...seg] = (new URL(req.url).searchParams.get("p") ?? "").split("/").filter(Boolean);
    return isLang(lang) && country === "turkey" ? withLang(ogLang(lang), () => landing(seg)) : notFound();
  }
  const unsplash = file.match(/^(photo-[A-Za-z0-9-]+)\.jpg$/)?.[1];
  if (unsplash) {
    const src = `https://images.unsplash.com/${unsplash}?fm=jpg&fit=crop&w=1200&h=630&q=75`;
    const jpeg = await ogPhoto(src);
    return jpeg ? new Response(jpeg, { headers: HEADERS }) : Response.redirect(src);
  }
  const [, lang = "ru", id] = file.match(/^(?:(en|fa|de)-)?(\d+)\.jpg$/) ?? [];
  return id ? withLang(ogLang(lang), () => object(Number(id))) : notFound();
}

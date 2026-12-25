// Addresses of the azpo.ru of past years that search engines still show (audit 22.12.2026):
// /nedvizhimost-v-turtsii/mahmutlar, /apartments/kestel/, /vtorichnaya/, /objects/az1044/, /grazhdanstvo/, /blog/… .
// Each one leads to the page of the new site with the same content, in one redirect.
import { getAllProperties, getPropertyDetails } from "./api";
import { cardPath, geoIndex, listingPath, type GeoIndex, type Query } from "./catalog";
import { publishedArticles } from "./admin/articles";
import { redirectFor } from "./admin/seo";
import { blogPath } from "./blog";
import { routes } from "./routes";

type Q = Omit<Query, "page">;

/** Old transliterations: alaniya → alanya, antaliya → antalya, gazipasha → gazipasa. */
function placeOf(raw: string, geo: GeoIndex): Q | null {
  const tries = new Set([raw, raw.replace(/iya$/, "ya")]);
  for (const t of [...tries]) tries.add(t.replace(/sh/g, "s").replace(/ch/g, "c").replace(/zh/g, "z"));
  for (const t of tries) {
    if (geo.cities.has(t)) return { city: t };
    for (const [city, c] of geo.cities) if (c.districts.has(t)) return { city, district: t };
  }
  return null;
}

const TYPE: Record<string, string> = {
  apartments: "apartments", kvartiry: "apartments", villas: "villas", villy: "villas", villa: "villas",
  penthausy: "penthouses", dupleksy: "duplexes", kommercheskaya: "commercial", oteli: "hotels",
};

/** Old selections; a feature that needs a type gets flats, which most of them were. */
const FEATURE: Record<string, Q> = {
  vtorichnaya: { type: "apartments", feature: "resale" },
  nedorogo: { type: "apartments", feature: "cheap" },
  elitnaya: { type: "apartments", feature: "luxury" },
  "u-morya": { type: "apartments", feature: "first-line" },
  "vid-na-more": { type: "apartments", feature: "sea-view" },
  novostrojka: { type: "apartments", feature: "new" },
  novostrojki: { type: "apartments", feature: "new" },
};

const listing = (q: Q) => listingPath({ ...q, deal: q.type || q.feature ? "sale" : undefined });

async function articleBySlug(slug: string) {
  const a = (await publishedArticles()).find((x) => x.slug === slug);
  return a ? blogPath(a.category, a.slug) : null;
}

/** The English blog of the old azpo.ru (17 posts of 2025): the new site has no English blog, so each post leads
 *  to the English page closest to its subject. */
const EN_BLOG: [RegExp, (r: ReturnType<typeof routes>) => string][] = [
  [/citizenship/, (r) => r.service("citizenship")],
  [/residence/, (r) => r.service("residence-permit")],
  [/airport/, (r) => r.transfer],
  [/antalya|belek/, (r) => `${r.catalog}antalya/`],
  [/alanya/, (r) => `${r.catalog}alanya/`],
  [/where-to-buy/, (r) => r.catalog],
  [/living|healthcare|tourist-tax/, (r) => r.service("after-sales")],
  [/buy|tax-in-turkey|foreigners/, (r) => r.service("due-diligence")],
];

/** The new address for an old one (path in Russian, with or without /ru/, or the old English blog), or null. */
export async function oldUrlTarget(path: string): Promise<string | null> {
  const seg = decodeURIComponent(path).toLowerCase().split("/").filter(Boolean);
  if (seg[0] === "en") {
    // /en/blog/<post>/ and the doubled /en/en/blog/<post>/ of the old WordPress.
    const at = seg.indexOf("blog");
    if (at < 1 || seg.slice(1, at).some((s) => s !== "en")) return null;
    const en = routes("en");
    const post = seg.slice(at + 1).join("/");
    return (post && EN_BLOG.find(([re]) => re.test(post))?.[1](en)) || en.home;
  }
  while (seg[0] === "ru") seg.shift();
  if (!seg.length) return null;
  const r = routes("ru");

  // Old blog addresses: /blog/<post>/ and /ru/ru/blog/<post>/ → the post's address in the new blog.
  if (seg[0] === "blog") {
    if (seg.length === 1) return r.blog;
    return (await redirectFor(`/ru/blog/${seg.slice(1).join("/")}/`)) ?? r.blog;
  }

  // Services.
  if (seg[0] === "grazhdanstvo" && seg.length === 1) return r.service("citizenship");
  if (/^vnzh-v-turc/.test(seg[0]) || (seg[0] === "uslugi" && /^vid-na-zhitelstvo|^vnzh/.test(seg[1] ?? ""))) return r.service("residence-permit");
  if (seg[0] === "uslugi" && /^grazhdanstvo/.test(seg[1] ?? "")) return r.service("citizenship");
  if (/^nalogi-na-nedvizhimost/.test(seg[0]) || (seg[0] === "uslugi" && /^oformlenie-nedvizhimosti/.test(seg[1] ?? ""))) {
    return (await articleBySlug("protsedura-pokupki-nedvizhimosti-v-turtsii")) ?? r.service("legal-consultation");
  }
  if (seg[0] === "uslugi") return r.services;

  const all = await getAllProperties();
  const geo = geoIndex(all);

  // Objects: /objects/az1044/, /nedvizhimost/az1044/.
  const az = (seg[0] === "objects" || seg[0] === "nedvizhimost") && seg[1]?.match(/^az-?(\d+)$/);
  if (az) {
    const id = Number(az[1]);
    const p = all.find((x) => x.id === id) ?? (await getPropertyDetails(id))?.property;
    return p ? cardPath(p, "ru") : r.catalog;
  }

  // Places and types: /nedvizhimost-v-turtsii/mahmutlar, /apartments/kestel/, /villas/alaniya/, /antaliya/.
  if (seg[0] === "nedvizhimost-v-turtsii" || seg[0] === "nedvizhimost") {
    return listing((seg[1] && placeOf(seg[1], geo)) || {});
  }
  if (seg[0] === "property-type" && seg[1] && TYPE[seg[1]]) return listing({ type: TYPE[seg[1]] });
  if (TYPE[seg[0]]) {
    const type = TYPE[seg[0]];
    const next = seg[1];
    if (next && FEATURE[next]) return listing({ type, feature: FEATURE[next].feature });
    return listing({ ...((next && placeOf(next, geo)) || {}), type });
  }
  if (seg.length === 1 && FEATURE[seg[0]]) return listing(FEATURE[seg[0]]);
  if (seg.length === 1) {
    const place = placeOf(seg[0], geo);
    if (place) return listing(place);
  }
  return null;
}

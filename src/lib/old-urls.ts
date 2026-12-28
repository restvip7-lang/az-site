// Addresses of the azpo.ru of past years that search engines still show (audit 22.12.2026):
// /nedvizhimost-v-turtsii/mahmutlar, /apartments/kestel/, /vtorichnaya/, /objects/az1044/, /grazhdanstvo/, /blog/… .
// Each one leads to the page of the new site with the same content, in one redirect.
import { getAllProperties, getPropertyDetails } from "./api";
import { TYPE_BY_SLUG, cardPath, geoIndex, listingPath, type GeoIndex, type Query } from "./catalog";
import { publishedArticles } from "./admin/articles";
import { redirectFor } from "./admin/seo";
import { blogPath } from "./blog";
import { routes } from "./routes";

type Q = Omit<Query, "page">;

/** Old place words that no rule turns into ours (Metrika, 2019–2026). City "" = no such place now: the catalogue. */
const OLD_PLACE: Record<string, [city: string, district?: string]> = {
  stambul: ["istanbul"], fethie: ["fethiye"], konyaalty: ["antalya", "konyaalti"], konyalty: ["antalya", "konyaalti"],
  konakly: ["alanya", "konakli"], kalkan: ["antalya", "kas"], lara: ["antalya", "muratpasa"],
  doshemealty: ["antalya", "dosemealti"], kargydzhak: ["alanya", "kargicak"], dzhikdzhilli: ["alanya", "cikcili"],
  okurdzhalar: ["alanya", "okurcalar"], "alaniya-czentr": ["alanya", "center"], side: ["antalya"],
  bejoglu: ["istanbul", "beyoglu"], bakyrkyoj: ["istanbul", "bakirkoy"], bejlikdyuzyu: ["istanbul", "beylikduzu"],
  kadykyoj: ["istanbul", "kadikoy"], bejkoz: ["istanbul", "beykoz"], bagdzhylar: ["istanbul", "bagcilar"],
  uskyudar: ["istanbul", "uskudar"], saryer: ["istanbul", "sariyer"], byuyukchekmedzhe: ["istanbul", "buyukcekmece"],
  zejtinburnu: ["istanbul"], atashehir: ["istanbul"], avdzhylar: ["istanbul"], chekmekyoj: ["istanbul"],
  esenyurt: ["istanbul"], bahcheshehir: ["istanbul"], "fatih-stambul": ["istanbul"], levent: ["istanbul"],
  umranie: ["istanbul"], izmir: [""], mugla: [""],
};

/** Old transliterations: alaniya → alanya, antaliya → antalya, gazipasha → gazipasa. Only places the catalogue has. */
function placeOf(raw: string, geo: GeoIndex): Q | null {
  const alias = OLD_PLACE[raw];
  if (alias) {
    const [city, district] = alias;
    const c = geo.cities.get(city);
    if (!c) return {};
    return district && c.districts.has(district) ? { city, district } : { city };
  }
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
  commercial: "commercial", hotels: "hotels", penthouses: "penthouses", duplex: "duplexes", dupleks: "duplexes",
  doma: "villas", studii: "apartments", odnokomnatnye: "apartments",
};
/** Old words for what the catalogue has no page of (land): the catalogue itself. */
const NO_PAGE = new Set(["zemlya", "land"]);

/** Old selections; a feature that needs a type gets flats, which most of them were. */
const FEATURE: Record<string, Q> = {
  vtorichnaya: { type: "apartments", feature: "resale" },
  nedorogo: { type: "apartments", feature: "cheap" },
  elitnaya: { type: "apartments", feature: "luxury" },
  "u-morya": { type: "apartments", feature: "first-line" },
  "vid-na-more": { type: "apartments", feature: "sea-view" },
  novostrojka: { type: "apartments", feature: "new" },
  novostrojki: { type: "apartments", feature: "new" },
  "new-buildings": { type: "apartments", feature: "new" },
};

const listing = (q: Q) => listingPath({ ...q, deal: q.type || q.feature ? "sale" : undefined });

/** Old catalogue segments in any order: a place, a type, a selection (/nedvizhimost-v-turtsii/apartments/,
 *  /villas/alaniya/, /apartments/vtorichnaya/). Unknown words are skipped; null when nothing is recognised. */
export function oldListing(seg: string[], geo: GeoIndex): Q | null {
  let q: Q = {};
  let known = false;
  for (const s of seg) {
    const place = placeOf(s, geo);
    if (place) {
      known = true;
      if (!q.city) q = { ...q, ...place };
      // /nedvizhimost/antaliya-konyaalty-…: the city first, then its district.
      else if (place.district && !q.district && place.city === q.city) q.district = place.district;
    } else if (TYPE[s] && !q.type) { q.type = TYPE[s]; known = true; }
    else if (FEATURE[s] && !q.feature) { q.feature = FEATURE[s].feature; known = true; }
    else if (NO_PAGE.has(s)) known = true;
  }
  if (!known) return null;
  // A selection needs a type: flats, which most old selections were; hotels and offices have no selections.
  if (q.feature && !q.type) q.type = "apartments";
  if (q.feature && q.type && !TYPE_BY_SLUG[q.type]?.residential) delete q.feature;
  return q;
}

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
  [/tax-in-turkey/, (r) => r.guidePage("taxes")],
  [/buy|foreigners/, (r) => r.guide],
];

/** Old posts whose subject has a post in the new blog or a page of the buyer's guide (also under /news/ and /blog/). */
const OLD_POST: [RegExp, string | ((r: ReturnType<typeof routes>) => string)][] = [
  [/^(car-in-turkey(-2)?|the-new-law-on-the-import-of-foreign-cars-in-turkey-2|kak-inostranczu-kupit-novoe-avto-v-turczii)$/, "pravila-vvoza-avtomobilya-v-turtsiyu"],
  [/^potrebitelskaya-korzina-v-turczii$/, "stoimost-zhizni-v-turtsii"],
  [/^(insurance-in-turkey-2|strahovanie-zdorovya-dlya-inostrancze)$/, "strahovka-v-turtsii"],
  [/^kommunalnye-platezhi-v-turczii$/, (r) => r.guidePage("aidat")],
  [/^(tapu-tapu-svidetelstvo-.*|chto-za-takoe-iskan-.*)$/, (r) => r.guidePage("tapu")],
  [/^(oformlenie-nedvizhimosti-v-turczii|protsedura-pokupki-nedvizhimosti-v-turtsii|vozmozhnye-riski-pri-pokupke-nedvizhimosti-v-turczii|pokupka-nedvizhimosti-v-turczii-chto-vazhno-znat|stoit-li-pokupat-nedvizhimost-v-turczii|pokupka-zhilya-v-turczii-komu-doveryat)$/, (r) => r.guide],
];

/** Old one-word pages of the company and the services. */
const OLD_PAGE: [RegExp, (r: ReturnType<typeof routes>) => string][] = [
  [/^otzyvy$/, (r) => r.reviews],
  [/^komanda-azpo$/, (r) => r.team],
  [/^(o-kompanii|hakkimizda|dokumenty-kompanii)$/, (r) => r.about],
  [/^vakansii$/, (r) => r.contacts],
  [/^oznakomitelnyj-tur$/, (r) => r.service("viewing-tour")],
  [/^politika-konfidenczialnosti$/, (r) => r.privacy],
  [/^faq$/, (r) => r.faq],
  [/^home$/, (r) => r.home],
  [/^(map|filter|nashi-obekty|aktsii)$/, (r) => r.catalog],
  [/^(nedvizhimost-pod-grazhdanstvo|nedvizhimost-grazhdanstvo|kakoe-zhile-podhodit-pod-grazhdanstvo-turczii|kakie-preimushhestva-daet-grazhdanstvo-turczii|vazhnye-izmeneniya-v-zakon-o-poluchenii-grazhdanstva-turczii|kak-stat-grazhdaninom-tureczkoj-respubliki-.*)$/, (r) => r.service("citizenship")],
  [/^(nedvizhimost-pod-vnzh|vid-na-zhitelstvo-v-turczii|poluchenie-vnzh-v-turczii-pri-pokupke-nedvizhimosti)$/, (r) => r.service("residence-permit")],
];

/** Old landing pages of the catalogue, as the words of the listing they mean. */
const OLD_LANDING: Record<string, string[]> = {
  "kvartiry-v-alanii": ["kvartiry", "alaniya"],
  "nedvizhimost-v-alanii-ot-zastrojshhika": ["alaniya", "novostrojki"],
  "nedvizhimost-v-avsallare": ["avsallar"],
  "kupit-kvartiru-v-beleke": ["belek"],
  "nedvizhimost-v-kemere": ["kemer"],
  "kommercheskaya-i-chastnaya-nedvizhimost": ["commercial"],
  "elitnaya-nedvizhimost-v-turczii": ["kvartiry", "elitnaya"],
};

async function oldPost(slug: string, r: ReturnType<typeof routes>) {
  const to = OLD_POST.find(([re]) => re.test(slug))?.[1];
  if (typeof to === "function") return to(r);
  return to ? ((await articleBySlug(to).catch(() => null)) ?? r.blog) : null;
}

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

  // Probes and files (/blog/wp-admin/, /news/wp-login.php, /default.asp) stay 404.
  if (seg.some((s) => s.includes(".") || s.startsWith("wp-"))) return null;

  // Old posts with a new post on the same subject: /car-in-turkey/, /news/…, /blog/….
  const post = await oldPost((seg[0] === "news" || seg[0] === "blog" ? seg[1] : seg[0]) ?? "", r);
  if (post) return post;

  // Old blog addresses: /blog/<post>/ and /ru/ru/blog/<post>/ → the post's address in the new blog.
  if (seg[0] === "blog") {
    if (seg.length === 1) return r.blog;
    return (await redirectFor(`/ru/blog/${seg.slice(1).join("/")}/`)) ?? r.blog;
  }
  // Old news: the section, or the same post if the new blog has it; news of 2020–2022 stay 404.
  if (seg[0] === "news") return seg.length === 1 ? `${r.blog}news/` : await articleBySlug(seg[1]).catch(() => null);

  const page = seg.length === 1 && OLD_PAGE.find(([re]) => re.test(seg[0]));
  if (page) return page[1](r);

  // Services.
  if (seg[0] === "grazhdanstvo" && seg.length === 1) return r.service("citizenship");
  if (/^vnzh-v-turc/.test(seg[0]) || (seg[0] === "uslugi" && /^vid-na-zhitelstvo|^vnzh/.test(seg[1] ?? ""))) return r.service("residence-permit");
  if (seg[0] === "uslugi" && /^grazhdanstvo/.test(seg[1] ?? "")) return r.service("citizenship");
  if (/^nalogi-na-nedvizhimost/.test(seg[0]) || (seg[0] === "uslugi" && /^oformlenie-nedvizhimosti/.test(seg[1] ?? ""))) {
    return /^nalogi/.test(seg[0]) ? r.guidePage("taxes") : r.guide;
  }
  if (seg[0] === "uslugi") return r.services;

  // Old amenity lists (/infrastructure/zakrytyj-bassejn/page/7/, /property-feature/dzhakuzi/): the new catalogue
  // has no such filter, so the catalogue.
  if (seg[0] === "infrastructure" || seg[0] === "property-feature") return r.catalog;

  const all = await getAllProperties();
  const geo = geoIndex(all);

  // Objects: /objects/az1044/, /objects/az1044-2/, /nedvizhimost/az1044/, /nedvizhimost/antaliya-konyaalty-az56924/.
  const az = (seg[0] === "objects" || seg[0] === "nedvizhimost") && seg[1]?.match(/^(?:(.+)-)?az-?(\d+)(?:-\d+)?$/);
  if (az) {
    const id = Number(az[2]);
    const p = all.find((x) => x.id === id) ?? (await getPropertyDetails(id))?.property;
    if (p) return cardPath(p, "ru");
    // A removed object: the place named before its number, if any.
    const words = az[1]?.split("-") ?? [];
    const pairs = words.slice(1).map((w, i) => `${words[i]}-${w}`);
    return listing(oldListing([...words, ...pairs], geo) ?? {});
  }
  if (seg.length === 1 && OLD_LANDING[seg[0]]) return listing(oldListing(OLD_LANDING[seg[0]], geo) ?? {});

  // Rentals are not on the site (sales only for now): the catalogue.
  if (seg[0] === "rent" || seg[0] === "arenda") return r.catalog;
  // /nedvizhimost-v-turtsii-status/for-rent/mahmutlar/ (rent → catalogue), …/for-sale/<place or type>/.
  if (seg[0] === "nedvizhimost-v-turtsii-status") {
    if (seg[1] !== "for-sale") return r.catalog;
    return listing(oldListing(seg.slice(2), geo) ?? {});
  }

  // Places, types and selections: /nedvizhimost-v-turtsii/apartments/, /nedvizhimost-v-turtsii/mahmutlar,
  // /property-type/villas/, /apartments/kestel/, /villas/alaniya/, /vtorichnaya/, /antaliya/.
  if (seg[0] === "nedvizhimost-v-turtsii" || seg[0] === "nedvizhimost" || seg[0] === "property-type") {
    return listing(oldListing(seg.slice(1), geo) ?? {});
  }
  const q = oldListing(seg, geo);
  // A lone unknown word stays a 404; a known first word (type, selection, place) leads to its listing.
  if (q && (TYPE[seg[0]] || FEATURE[seg[0]] || placeOf(seg[0], geo))) return listing(q);
  return null;
}

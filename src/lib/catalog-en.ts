// English texts of the catalogue landings: the same structure as the Russian ones in catalog.ts
// (spec 7 templates), written for English-speaking buyers. Called from catalog.ts when the page is /en/.
import type { Property } from "./api";
import {
  FEATURE_BY_SLUG, TYPES, TYPE_BY_SLUG, geoOf, isHub, kindOf, phrase, priceOf, type GeoIndex, type LayoutRow, type Query, type SeoBlock, type Stats,
} from "./catalog";
import { hasCityPage } from "./city-pages";
import { formatPrice, num, pluralEn } from "./format";
import { CITIES, cityName, districtName } from "./geo";

const objectsN = (n: number) => `${n} ${pluralEn(n, "property", "properties")}`;
const offers = (n: number) => `${n} ${pluralEn(n, "listing", "listings")}`;
const projectsN = (n: number) => `${n} ${pluralEn(n, "project", "projects")}`;
const typeN = (n: number, q: Query) => {
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  return t ? `${n} ${n === 1 ? t.forms[0] : t.forms[2]}` : objectsN(n);
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const maxPrice = (st: Stats) => (st.max && st.max !== st.min ? formatPrice(st.max.priceMax ?? st.max.price, st.max.currency) : "");

function phraseEn(q: Query, geo?: GeoIndex) {
  const g = geoOf(q, geo).in;
  if (q.complexes) return `New-build projects ${g}`;
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const f = q.feature ? FEATURE_BY_SLUG[q.feature] : null;
  if (!t) return f ? `${f.noun ?? `Property ${f.suffix}`} ${g}` : `Property ${g}`;
  if (f?.prefix) return `${f.prefix} ${t.lower} ${g}`;
  return `${t.name}${f?.suffix ? ` ${f.suffix}` : ""} ${g}`;
}

function h1En(q: Query, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  if (isHub(k)) return hasCityPage(q) ? `Property for sale ${g}` : `Property ${g}`;
  if (k === "deal") return `Property for sale ${g}`;
  if (k === "type") return `${TYPE_BY_SLUG[q.type!].name} for sale ${g}`;
  return phrase(q, geo);
}

function metaTitleEn(q: Query, st: Stats, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo);
  const year = new Date().getFullYear();
  const min = priceOf(st.min);
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  let title: string;
  if (!st.n) title = `${h1En(q, geo)} | AZPO Estate`;
  else if (k === "country") title = `Property in Turkey: ${objectsN(st.n)} | AZPO Estate`;
  else if (k === "city") title = `Property ${g.in}, Turkey: ${objectsN(st.n)} | AZPO`;
  else if (k === "district") title = `Property ${g.in}, ${cityName(q.city!)}: ${year} prices | AZPO`;
  else if (k === "deal") title = `Buy property ${g.in}: ${objectsN(st.n)} from ${min}`;
  else if (k === "type") title = `Buy ${t!.acc} ${g.in}: ${typeN(st.n, q)} from ${min}`;
  else if (k === "complexes") title = `New-build projects ${g.in}: ${projectsN(st.n)}`;
  else title = `${phraseEn(q, geo)}: ${offers(st.n)}`;
  return q.page > 1 ? `${title}, page ${q.page}` : title;
}

function metaDescriptionEn(q: Query, st: Stats, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  const min = priceOf(st.min);
  const now = new Date();
  if (!st.n) return `${h1En(q, geo)}: properties selected for your request, document checks and full support with the purchase from AZPO Estate.`;
  if (isHub(k) || k === "deal")
    return `Property for sale ${g}: ${objectsN(st.n)} from ${min}. Apartments, villas, new builds and resale homes with legal support from AZPO Estate.`;
  if (k === "type")
    return `${typeN(st.n, q)} for sale ${g} from owners and developers. Prices from ${min}, updated ${MONTHS[now.getMonth()]} ${now.getFullYear()}. Full purchase support from AZPO.`;
  if (k === "complexes")
    return `${projectsN(st.n)} by developers ${g}: prices from ${min}, under construction and completed. Selection, developer checks and purchase support from AZPO.`;
  return `${phraseEn(q, geo)}: ${offers(st.n)} from ${min}. Photos, prices, layouts, document checks and purchase support from AZPO Estate.`;
}

function leadEn(q: Query, st: Stats, geo?: GeoIndex, layouts: LayoutRow[] = []) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  if (!st.n) return "There are no properties in this selection right now. Similar options are below, and an AZPO specialist will find a property for your request.";
  const from = st.min && q.feature !== "citizenship" ? ` from ${priceOf(st.min)}` : "";
  if (isHub(k)) {
    const now = new Date();
    const typical = layouts.length
      ? ` A typical ${layouts.slice(0, 3).map((r) => `${r.layout} flat costs about €${r.median.toLocaleString("en-US")}`).join(", a ")} (AZPO catalogue, ${MONTHS[now.getMonth()]} ${now.getFullYear()}).`
      : "";
    return `${objectsN(st.n)} ${g}: apartments, villas and new builds${from}.${typical} Selection, document checks and support until you receive the title deed (TAPU).`;
  }
  if (k === "deal") return `${objectsN(st.n)} for sale ${g}${from}.`;
  if (k === "type") return `${typeN(st.n, q)} for sale ${g}${from}.`;
  if (k === "complexes") return `${projectsN(st.n)} by developers ${g}${from}: prices by layout, completion dates and payment terms.`;
  return `${phraseEn(q, geo)}: ${offers(st.n)}${from}.`;
}

const CITY_ABOUT: Record<string, string> = {
  alanya: "Alanya is a resort town on the eastern part of the Antalya coast, about two hours from Antalya airport and 40 minutes from Gazipaşa airport. Buyers are drawn by the mild climate, long beaches and some of the most affordable prices on the coast, and a large international community makes moving easier.",
  antalya: "Antalya is the largest city of the Turkish Riviera, with an international airport, good healthcare, universities and year-round city life. People buy here both to move and to rent out: demand holds all year, not only in the season.",
  istanbul: "Istanbul is Turkey's economic centre and the country's largest property market. It has the major developer projects, business and transport infrastructure, and a purchase here is often seen as a long-term investment and a route to citizenship.",
  fethiye: "Fethiye lies where the Mediterranean meets the Aegean, with bays, islands and the famous Ölüdeniz beach. The market is calmer than in the big resorts, and demand is mainly for villas and low-rise complexes.",
  belek: "Belek is a resort area near Antalya airport known for golf courses, premium hotels and sandy beaches. Villas and apartments here are bought for holidays and for renting out to tourists.",
  mersin: "Mersin is a large port city on the eastern Mediterranean coast with a lower entry price than Antalya and Alanya. Buyers are attracted by new seaside complexes and the potential for price growth.",
  bodrum: "Bodrum is a prestigious Aegean resort with yacht marinas, bays and villas. A large share of properties are high-end, and a purchase here is usually a holiday home with status.",
};

const DISTRICT_ABOUT: Record<string, string> = {
  "alanya/center": "Alanya Centre is the historic district by the castle and Cleopatra Beach: the promenade, shops, restaurants and all city services within walking distance.",
  "alanya/oba": "Oba is a green residential district east of the centre of Alanya with hospitals, shopping centres and schools. It is chosen by those who move to live here all year round.",
  "alanya/mahmutlar": "Mahmutlar is one of Alanya's most popular districts with international buyers, east of the centre: a long promenade, a wide choice of complexes with pools and affordable prices.",
  "alanya/kargicak": "Kargıcak is a district east of Mahmutlar with hillside projects with views and new premium complexes.",
  "alanya/cikcili": "Cikcilli is a district on the hills above Oba and Tosmur with panoramic views of the sea and the castle and quiet residential streets.",
  "alanya/kestel": "Kestel is a coastal district between Tosmur and Mahmutlar with beaches, new complexes and a relaxed atmosphere.",
  "alanya/tosmur": "Tosmur is a small district by the Dimçay river next to the centre of Alanya: a beach, quiet streets and a quick drive into town.",
  "alanya/avsallar": "Avsallar is a resort district west of Alanya by the sandy beaches of İncekum, with a wide choice of new complexes at affordable prices.",
  "alanya/kleopatra": "The Cleopatra Beach area is the western part of central Alanya, by one of the best-known beaches in Turkey.",
  "alanya/konakli": "Konaklı is a district west of the centre of Alanya with beaches, new projects and an easy-going resort life.",
  "antalya/konyaalti": "Konyaaltı is a western district of Antalya along the beach of the same name, with parks, a promenade and mountain views.",
  "antalya/muratpasa": "Muratpaşa is the central district of Antalya with the Kaleiçi old town, Lara beach and well-developed city infrastructure.",
  "antalya/aksu": "Aksu is an eastern district of Antalya near the airport and the Lara resort area, where many new complexes are being built.",
  "antalya/kepez": "Kepez is a large residential district in the north of Antalya with affordable prices and new city projects.",
  "antalya/dosemealti": "Döşemealtı is a district in the north of Antalya with villas and low-rise housing among pine trees.",
  "antalya/kemer": "Kemer is a resort district south-west of Antalya between the mountains and the sea.",
};

function geoAboutEn(q: Query, geo?: GeoIndex) {
  if (q.city && q.district) {
    const raw = geo?.cities.get(q.city)?.districts.get(q.district)?.name;
    return DISTRICT_ABOUT[`${q.city}/${q.district}`] ?? `${districtName(q.district, raw)} is a district of ${cityName(q.city)} where AZPO selects apartments, villas and developer projects.`;
  }
  if (q.city) return CITY_ABOUT[q.city] ?? `${cityName(q.city)} is one of the destinations where AZPO selects property.`;
  return "Turkey is one of the most accessible seaside property markets for foreigners: citizens of most countries can buy without restrictions, the title deed (TAPU) is issued within a few weeks, ownership can lead to a residence permit, and a purchase from $400,000 to citizenship.";
}

function seoTextEn(q: Query, items: Property[], st: Stats, geo?: GeoIndex): SeoBlock[] {
  const k = kindOf(q);
  const g = geoOf(q, geo);
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const f = q.feature ? FEATURE_BY_SLUG[q.feature] : null;
  const out: SeoBlock[] = [];
  const byType = TYPES.map((tt) => [tt, items.filter((p) => p.types.includes(tt.api)).length] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const mix = byType.slice(0, 4).map(([tt, n]) => `${n} ${n === 1 ? tt.forms[0] : tt.forms[2]}`);

  out.push({
    h: k === "complexes" ? `Developer projects ${g.in}` : `${t ? t.name : "Property"} ${g.in}${f ? `: ${f.label.toLowerCase()}` : ""}`,
    p: [
      geoAboutEn(q, geo),
      st.n
        ? `The AZPO catalogue currently has ${objectsN(st.n)} ${g.in}${!t && mix.length > 1 ? `, including ${mix.join(", ")}` : ""}. ${st.projects && k !== "complexes" ? `${projectsN(st.projects)} are new builds from developers with prices by layout. ` : ""}The catalogue is updated daily: sold properties are removed and new ones appear automatically.`
        : "There are no properties in this selection right now, but the AZPO catalogue is updated every day. Leave a request and a specialist will send suitable options as soon as they appear.",
    ],
  });

  if (st.n) {
    const max = maxPrice(st);
    const parts = [`Prices ${g.in} start from ${priceOf(st.min)}${max ? `, with the most expensive listings up to ${max}` : ""}.`];
    if (st.avgM2) parts.push(`The average price per square metre in finished properties is about €${num(st.avgM2)} (dollar prices converted to euros at the ECB rate).`);
    const shares = [
      st.newCount && `${pct(st.newCount, st.n)}% are new builds`,
      st.resaleCount && `${pct(st.resaleCount, st.n)}% are resale homes`,
      st.seaView && `${pct(st.seaView, st.n)}% have a sea view`,
    ].filter(Boolean);
    if (shares.length) parts.push(`Of all listings, ${shares.join(", ")}.`);
    if (st.citizenship) parts.push(`${objectsN(st.citizenship)} ${st.citizenship === 1 ? "qualifies" : "qualify"} for Turkish citizenship.`);
    out.push({ h: `${t ? t.name : "Property"} prices ${g.in}`, p: [parts.join(" ")] });
  }

  const segment = [f?.about, t?.about, k === "complexes" ? "Developer projects are residential complexes under construction or recently completed. Prices are given from and to by layout, and payment is often possible in instalments until completion. Before buying, AZPO lawyers check the developer, the building permits and the contract." : null].filter((x): x is string => !!x);
  if (!segment.length) segment.push("The catalogue has apartments, villas, penthouses and duplexes, both finished homes and developer projects under construction. Use the selections below to narrow down by type, budget and features.");
  out.push({ h: f ? `Good to know: ${f.label.toLowerCase()}` : t ? `Good to know when buying ${t.lower}` : "What you can buy", p: segment });

  out.push({
    h: "How to buy with AZPO",
    p: [
      "AZPO has worked on the Turkish market since 2003 and has offices in Alanya and Antalya. A specialist selects properties for your budget and purpose, arranges viewings in person or by video call, and the legal department checks the title deed (TAPU), encumbrances, the occupancy permit (iskan) and any debts before you pay a deposit.",
      "After the deal, AZPO helps with the residence permit, utility connections, renovation and furniture, and with renting the property out.",
    ],
  });
  return out;
}

function faqEn(q: Query, st: Stats, geo?: GeoIndex): { q: string; a: string }[] {
  const g = geoOf(q, geo).in;
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const what = q.complexes ? "an apartment in a new build" : t ? t.acc : "property";
  const items: { q: string; a: string }[] = [];
  if (st.n) {
    const max = maxPrice(st);
    items.push({
      q: `How much does ${what} cost ${g}?`,
      a: `The AZPO catalogue currently has ${objectsN(st.n)} ${g} priced from ${priceOf(st.min)}${max ? ` to ${max}` : ""}.${st.avgM2 ? ` The average price per square metre in finished properties is about €${num(st.avgM2)}.` : ""} Please check the price and payment terms of a particular property with a specialist: developers update their price lists from time to time.`,
    });
  }
  items.push({
    q: `Can I get Turkish citizenship by buying property ${g}?`,
    a: `Yes, if the property is worth at least $400,000 and you commit not to sell it for three years. ${st.citizenship ? `${objectsN(st.citizenship)} ${g} in the AZPO catalogue ${st.citizenship === 1 ? "qualifies" : "qualify"} for this programme.` : "An AZPO specialist will select suitable properties."} The company's lawyers handle the process from the valuation to the passport.`,
  });
  items.push({
    q: `Can I buy property ${g} remotely?`,
    a: "Yes. An AZPO specialist will give you an online viewing, the lawyers will check the property documents, and the deal can be completed with a notarised power of attorney without travelling to Turkey.",
  });
  items.push({
    q: "What costs are there besides the price of the property?",
    a: "The main payment is the title deed (TAPU) registration fee, 4% of the price stated in the deal; by law it is split between buyer and seller, but in practice the buyer often pays it. There are also translation and notary fees, the compulsory DASK earthquake insurance and utility connections. An AZPO specialist will calculate the exact costs for the chosen property.",
  });
  if (st.projects && !q.complexes)
    items.push({
      q: `Are there new builds from developers ${g}?`,
      a: `Yes, the catalogue has ${projectsN(st.projects)} by developers ${g}. Many developers sell apartments during construction with instalments until completion.`,
    });
  return items.slice(0, 6);
}

/** Labels of the "Popular" block, in the order of catalog.ts popular(). */
const popularLabelsEn = (g: string) => [
  `Apartments ${g}`, `Villas ${g}`, "Apartments with sea view", "Beachfront apartments", "Affordable apartments", "Luxury apartments",
  "Apartments from the developer", "Resale homes", "For citizenship", "New builds from developers", `Penthouses ${g}`, `Duplexes ${g}`,
];

export const cityExists = (key: string) => Boolean(CITIES[key]);

export const CATALOG_EN = {
  phrase: phraseEn, h1: h1En, metaTitle: metaTitleEn, metaDescription: metaDescriptionEn, lead: leadEn, geoAbout: geoAboutEn, seoText: seoTextEn, faq: faqEn, popular: popularLabelsEn,
};

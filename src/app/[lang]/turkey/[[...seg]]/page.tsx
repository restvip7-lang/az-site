import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SOLD_DAYS, getAllProperties, getPropertyDetails, getRemovedObject, priceInEur, toCard, type Property } from "@/lib/api";
import {
  FEATURE_BY_SLUG, PAGE_SIZE, TYPED_FEATURES, TYPELESS_FEATURES, TYPES, cardPath, childGeo, crumbs, faq, geoIndex, geoOf, h1, indexableQuery, isHub, kindOf, layoutRows, lead,
  listingPath, metaDescription, metaTitle, neighbourHubs, otherTypes, parseSegments, phrase, popular, priceOf, refine,
  sameElsewhere, select, seoText, stats, type GeoIndex, type Query,
} from "@/lib/catalog";
import { cityCtx, cityPage, countryKind, type CountryKind, type PriceTables } from "@/lib/city-pages";
import { cityName, districtName } from "@/lib/geo";
import { OG_LOCALE, alternates } from "@/lib/i18n";
import { curLang, isEn, setLang, tr, notRu } from "@/lib/lang";
import { landingOg, objectOg } from "@/lib/og-default";
import { objectName } from "@/lib/paths";
import { R } from "@/lib/routes";
import { INDEXABLE, JsonLd, absUrl } from "@/lib/site";
import { articlesHere, type ArticleRow } from "@/lib/admin/articles";
import { redirectFor, seoFor, withSeo, type SeoRow } from "@/lib/admin/seo";
import ExclusiveHero from "@/components/ExclusiveHero";
import ExclusiveSoon from "@/components/ExclusiveSoon";
import ConsultCard, { type Expert } from "@/components/ConsultCard";
import { formExperts } from "@/lib/team";
import CatalogHeader, { DEST_IMG } from "@/components/CatalogHeader";
import CatalogListing, { type Nav } from "@/components/CatalogListing";
import LeadForm from "@/components/LeadForm";
import { getRubRates, type RubRates } from "@/lib/fx";
import { perEur } from "@/lib/guide";
import ObjectPage, { objectH1 } from "@/components/ObjectPage";
import { AreaTeaser } from "@/components/area-page";
import { PriceTeaser } from "@/components/prices-page";
import { isPriceCity } from "@/lib/prices/slugs";
import { GuideTeaser } from "@/components/blog";
import { areaFor } from "@/lib/areas";
import { blogPath } from "@/lib/blog";
import { landingOf, type Landing } from "@/lib/landings";
import { AreaPrices, CityText, EntryPrices, HousePrices, PageJumps, RubPrices, type AreaKind } from "@/components/city-page";
import { Breadcrumbs, Faq, GeoCards, LayoutPrices, LinkBlock, PriceStats, SeoText } from "@/components/catalog-blocks";

// Landing pages and cards are regenerated in the background every 10 minutes (ISR);
// the first request to a page renders it, later ones get the cached HTML.
export const revalidate = 600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ lang: string; seg?: string[] }> };

async function resolve(seg: string[] = []) {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  let parsed = parseSegments(seg, geo);
  // A card whose district (or city) has no other objects left: …/kestel/sale/id1046/ with Kestel no longer
  // in the catalogue. It is still a card URL, the object page decides (a sold object, or a redirect).
  const last = decodeURIComponent(seg[seg.length - 1] ?? "").match(/^id(\d+)$/i);
  if (!parsed && last && seg[seg.length - 2] === "sale") parsed = { kind: "card", id: Number(last[1]), q: { page: 1 } };
  return { all, geo, parsed };
}

const DAY = 86_400_000;
/** A sold object past its time: its URL leads to the listing of its district, or city, or the catalogue. */
const soldLong = (sold: Date | null) => sold !== null && Date.now() - new Date(sold).getTime() > SOLD_DAYS * DAY;
function placeOf(p: { city: string; districtSlug: string | null }, geo: GeoIndex) {
  const city = geo.cities.get(p.city);
  if (!city) return listingPath({});
  return listingPath({ city: p.city, district: p.districtSlug && city.districts.has(p.districtSlug) ? p.districtSlug : undefined });
}

const robots = (index: boolean) => (INDEXABLE && index ? { index: true, follow: true } : { index: false, follow: true });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, seg } = await params;
  setLang(lang);
  const { all, geo, parsed } = await resolve(seg);
  if (!parsed || parsed.kind === "redirect") return {};

  if (parsed.kind === "card") {
    const d = await getPropertyDetails(parsed.id);
    if (!d) return {};
    const p = { ...d.property, priceEur: all.find((x) => x.id === parsed.id)?.priceEur ?? null };
    const price = priceOf(p);
    const base = objectName(p);
    const sold = tr("продано", "sold");
    let title = d.sold ? `${base} — ${sold} (ID ${p.id})` : tr(`${base} — купить за ${price} (ID ${p.id})`, `${base} for sale, ${price} (ID ${p.id})`, { fa: `فروش ${base}، ${price} (ID ${p.id})`, de: `${base} kaufen, ${price} (ID ${p.id})` });
    if (title.length > 70) title = `${base} — ${d.sold ? sold : price} (ID ${p.id})`;
    const text = d.description;
    const desc = text
      ? text.replace(/\s+/g, " ").slice(0, 155).replace(/\s\S*$/, "") + "…"
      : tr(`${objectH1(p)}. Цена ${price}. Фото, планировка и характеристики, проверка документов AZPO.`, `${objectH1(p)}. Price ${price}. Photos, layout and features, document checks by AZPO.`, { fa: `${objectH1(p)}. قیمت ${price}. عکس، پلان و مشخصات، بررسی مدارک توسط AZPO.`, de: `${objectH1(p)}. Preis ${price}. Fotos, Grundriss und Ausstattung, Prüfung der Unterlagen durch AZPO.` });
    const path = cardPath(p);
    return withSeo({
      title: { absolute: title },
      description: desc,
      // The English page of an object exists in the hreflang set only with an English description (spec 4.3):
      // without one it stays reachable for visitors but is not indexed.
      alternates: alternates(path, d.langs),
      robots: robots(d.langs.includes(curLang())),
      // A sold object has no price picture: the site's default image is used.
      openGraph: { type: "website", siteName: "AZPO Estate", locale: OG_LOCALE[curLang()], title, description: desc, url: path, ...(d.sold ? {} : { images: [objectOg(p.id, curLang(), base)] }) },
    }, await seoFor(path));
  }

  const q = parsed.q;
  const items = select(all, q);
  const st = stats(items);
  const title = metaTitle(q, st, geo);
  const description = metaDescription(q, st, geo);
  const path = listingPath(q);
  return withSeo({
    title: { absolute: title },
    description,
    alternates: alternates(path),
    // Pages 2+ are indexable with a self canonical (spec 8.2); thresholds and duplicates decide the rest.
    robots: robots(indexableQuery(all, q)),
    openGraph: {
      type: "website", siteName: "AZPO Estate", locale: OG_LOCALE[curLang()], title, description, url: path,
      images: [landingOg(listingPath({ ...q, page: 1 }), h1(q, geo))],
    },
  }, await seoFor(path));
}

/** A URL that matches nothing: a redirect from the admin, or the 404 page. */
async function missing(seg: string[] = []): Promise<never> {
  const to = await redirectFor(`${R.catalog}${seg.join("/")}/`);
  if (to) permanentRedirect(to);
  notFound();
}

export default async function Catalog({ params }: Props) {
  const { lang, seg } = await params;
  setLang(lang);
  const { all, geo, parsed } = await resolve(seg);
  if (!parsed) return missing(seg);
  if (parsed.kind === "redirect") permanentRedirect(parsed.to);

  if (parsed.kind === "card") {
    const d = await getPropertyDetails(parsed.id);
    if (!d) {
      // A deleted object: its old URL leads to where it was rather than to a 404.
      const gone = await getRemovedObject(parsed.id);
      if (gone) permanentRedirect(placeOf(gone, geo));
      return missing(seg);
    }
    const listed = all.find((x) => x.id === d.property.id);
    // Not in the catalogue and not sold: a draft or an object that is not there any more.
    if (!listed && !d.sold) return missing(seg);
    // Sold long ago (spec 3.3: 60–90 days): the page has done its job, the URL leads to the district.
    if (soldLong(d.sold)) permanentRedirect(placeOf(d.property, geo));
    const p: Property = { ...d.property, images: d.property.images, priceEur: listed?.priceEur ?? (await priceInEur(d.property)) };
    // One canonical URL per object: a moved district or a wrong path answers with a redirect.
    const canonical = cardPath(p);
    const asked = `${R.catalog}${(seg ?? []).join("/")}/`;
    if (decodeURIComponent(asked) !== canonical) permanentRedirect(canonical);
    return <ObjectPage d={{ ...d, property: p }} all={all} geo={geo} rates={await getRubRates()} tryPerEur={(await perEur()).rates.TRY} experts={await formExperts()} />;
  }

  const q = parsed.q;
  // The district guide from the blog, if there is one for this district.
  const guide = q.district && q.page === 1 && !isEn()
    ? (await articlesHere()).find((a) => a.category === "area-guides" && a.geo === `${q.city}/${q.district}`) ?? null
    : null;
  // Roubles and tenge are shown on the Russian pages of the whole country only.
  const rub = countryKind(q) && !notRu() ? await getRubRates() : null;
  // The exclusives page opens with the most telling price comparison of its own list.
  const best = q.feature === "exclusive" && q.page === 1 ? select(all, q).filter((p) => p.saving).sort((a, b) => b.saving! - a.saving!)[0] : undefined;
  const info = best && (await getPropertyDetails(best.id));
  return <Listing best={info && { p: best, complex: info.complex, market: info.market.map((m) => m.price) }} q={q} all={all} geo={geo} seo={await seoFor(listingPath(q))} guide={guide} experts={await formExperts()} rub={rub} />;
}

/** Headings of the price tables on the pages of the whole country. */
const AREA_TITLES: Record<CountryKind, [ru: string, en: string, fa: string, de: string]> = {
  home: ["Цены на недвижимость", "Property prices", "قیمت ملک", "Immobilienpreise"],
  apartments: ["Цены на квартиры", "Apartment prices", "قیمت آپارتمان", "Wohnungspreise"],
  houses: ["Цены на дома и виллы", "Villa and house prices", "قیمت خانه و ویلا", "Preise für Häuser und Villen"],
  complexes: ["Цены в новостройках", "New development prices", "قیمت پروژه‌های نوساز", "Preise für Neubauten"],
  new: ["Цены на новые квартиры", "New-build prices", "قیمت آپارتمان نوساز", "Preise für neue Wohnungen"],
  developer: ["Цены от застройщиков", "Developer prices", "قیمت‌های سازندگان", "Preise beim Bauträger"],
};

function Listing({ best, q, all, geo, seo, guide, experts, rub }: { best?: { p: Property; complex: string | null; market: number[] } | null; q: Query; rub: RubRates | null; all: Property[]; geo: GeoIndex; seo: SeoRow | null; guide: ArticleRow | null; experts: Expert[] }) {
  const k = kindOf(q);
  const area = q.page === 1 ? areaFor(q) : null;
  const items = select(all, q);
  const st = stats(items);
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  if (q.page > pages) notFound();
  const pageItems = items.slice((q.page - 1) * PAGE_SIZE, q.page * PAGE_SIZE).map((p) => toCard(p, 1));
  const g = geoOf(q, geo);
  const basePath = listingPath({ ...q, page: 1 });

  // Filter navigation: every option is a clean landing URL.
  const rest = { deal: q.deal, type: q.type, feature: q.feature, complexes: q.complexes };
  const nav: Nav = {
    cities: [...geo.cities.keys()].map((c) => ({ value: c, label: cityName(c), href: listingPath({ city: c, ...rest }) })),
    districts: q.city
      ? [...(geo.cities.get(q.city)?.districts ?? [])].sort((a, b) => b[1].count - a[1].count).map(([d, v]) => ({ value: d, label: `${districtName(d, v.name)} (${v.count})`, href: listingPath({ city: q.city, district: d, ...rest }) }))
      : [],
    types: TYPES.filter((t) => all.some((p) => p.types.includes(t.api))).map((t) => ({ value: t.slug, label: t.name, href: listingPath({ city: q.city, district: q.district, deal: "sale", type: t.slug, feature: t.residential && !(q.feature && FEATURE_BY_SLUG[q.feature].onlyTypeless) ? q.feature : undefined }) })),
    features: q.complexes ? [] : q.type
      ? TYPED_FEATURES.map((f) => ({ value: f.slug, label: f.label, href: listingPath({ city: q.city, district: q.district, deal: "sale", type: q.type, feature: f.slug }) }))
      : TYPELESS_FEATURES.filter((f) => !f.onlyTypeless || f.slug === q.feature || all.some(f.test)).map((f) => ({ value: f.slug, label: f.label, href: listingPath({ city: q.city, district: q.district, deal: "sale", feature: f.slug }) })),
    current: { city: q.city, district: q.district, type: q.type, feature: q.feature },
    reset: listingPath({ city: q.city, district: q.district, deal: q.deal }),
  };

  // Header photo: city photo, or the first listing photo of the district.
  const img = (q.city && !q.district && DEST_IMG[q.city]) || items.find((p) => p.images[0] && p.photoCount > 5)?.images[0] || (q.city ? DEST_IMG[q.city] : undefined);

  const children = isHub(k) ? childGeo(all, q, geo) : [];
  const childImages: Record<string, string | undefined> = {};
  for (const c of children) {
    const city = c.href.split("/")[3];
    childImages[c.href] = !q.city ? DEST_IMG[city] : all.find((p) => listingPath({ city: p.city, district: p.districtSlug ?? undefined }) === c.href && p.images[0])?.images[0];
  }

  const typeRows = isHub(k)
    ? TYPES.map((t) => {
        const its = items.filter((p) => p.types.includes(t.api));
        const s = stats(its);
        return { label: t.name, n: its.length, from: priceOf(s.min), avgM2: s.avgM2 };
      }).filter((r) => r.n > 0)
    : [];
  // City and district pages: apartment prices by layout (table + the first lines of the page).
  // Alanya, Antalya, Mersin and the main pages of the whole country have texts, questions and price tables of their own.
  const own = items.length ? cityPage(q) : null;
  const ctx = own && cityCtx(all, items, q, geo, rub);
  const has = (t: PriceTables) => !!own && (own.tables ?? (q.city ? ["layouts", "entry"] : [])).includes(t);
  const layouts = (isHub(k) && q.city) || has("layouts") ? layoutRows(items) : [];
  const entry = ctx && has("entry") && !layouts.length && ctx.entry.length > 1 ? ctx.entry : [];
  const houses = ctx && has("houses") && ctx.houses.length > 1 ? ctx.houses : [];
  const inRub = !rub || !has("rub") ? []
    : houses.length ? houses.map((h) => ({ name: `Дом ${h.layout}${h.layout === "5+1" ? " и больше" : ""}`, eur: h.median }))
    : layouts.slice(0, 4).map((l) => ({ name: `Квартира ${l.layout}`, eur: l.median }));
  const country = countryKind(q);
  const areaKind: AreaKind = isHub(k) ? "all" : country === "houses" ? "houses" : country === "complexes" || country === "developer" ? "projects" : "flats";
  const what = AREA_TITLES[country ?? "apartments"];

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: h1(q, geo),
    numberOfItems: items.length,
    itemListElement: pageItems.map((p, i) => ({ "@type": "ListItem", position: (q.page - 1) * PAGE_SIZE + i + 1, url: absUrl(p.href), name: p.name })),
  };

  const parent = crumbs(q, geo).slice(-2)[0];
  const landing = landingOf(q);
  // No exclusives yet: instead of an empty list, how they get here and the newest objects of the catalogue.
  const soon = q.feature === "exclusive" && !items.length ? newest(all.filter((p) => !q.city || p.city === q.city)).map((p) => toCard(p, 1)) : null;
  const faqItems = landing
    ? [...landing.faq, ...faq(q, st, geo).filter((i) => !landing.skip?.test(i.q))].slice(0, 8)
    : own && ctx ? own.faq(ctx) : faq(q, st, geo);
  const jumps: [string, string][] = own && ctx && q.page === 1
    ? [
        ...(ctx.areas.length > 1 ? [["districts", q.city ? tr("Цены по районам", "Prices by district") : tr("Цены по городам", "Prices by city")] as [string, string]] : []),
        ...(layouts.length || entry.length || houses.length ? [["layouts", houses.length ? tr("Цены по числу спален", "Prices by bedrooms") : tr("Цены по планировкам", "Prices by layout")] as [string, string]] : []),
        ...(inRub.length ? [["rub", "Цены в рублях"] as [string, string]] : []),
        ["about", own.about],
        ["faq", tr("Вопросы и ответы", "Questions and answers")],
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-5 sm:px-6">
      <Breadcrumbs items={crumbs(q, geo)} current={q.page > 1 ? tr(`Страница ${q.page}`, `Page ${q.page}`, { fa: `صفحهٔ ${q.page}`, de: `Seite ${q.page}` }) : undefined} />
      <JsonLd data={itemListLd} />
      <CatalogHeader title={seo?.h1 ?? h1(q, geo)} sub={seo?.intro ?? (own?.lead && ctx ? own.lead(ctx) : lead(q, st, geo, layouts))} img={img} eyebrow={q.page > 1 ? tr(`Страница ${q.page} из ${pages}`, `Page ${q.page} of ${pages}`, { fa: `صفحهٔ ${q.page} از ${pages}`, de: `Seite ${q.page} von ${pages}` }) : tr("Каталог AZPO", "AZPO catalogue")} />
      {landing && q.page === 1 && (q.feature === "exclusive"
        ? <ExclusiveHero l={landing} best={best?.p} complex={best?.complex} market={best?.market} />
        : <LandingTerms l={landing} />)}
      {jumps.length > 0 && <PageJumps items={jumps} />}
      {children.length > 0 && <GeoCards title={q.city ? tr(`Районы: ${cityName(q.city)}`, `Districts of ${cityName(q.city)}`, { fa: `محله‌های ${cityName(q.city)}`, de: `Stadtteile von ${cityName(q.city)}` }) : tr("Города", "Cities")} items={children} images={childImages} />}
      {k === "city" && q.city === "alanya" && q.page === 1 && !isEn() && (
        <p className="-mt-6 mb-10">
          <Link href={`${blogPath("area-guides")}#compare`} className="text-sm font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors duration-150 hover:decoration-brand-500">
            {tr("Сравнить районы Алании: где тише, ближе к морю и дешевле →", "Compare the areas of Alanya: quieter, closer to the sea, cheaper →")}
          </Link>
        </p>
      )}
      {k === "city" && q.city === "antalya" && q.page === 1 && (
        <p className="-mt-6 mb-10">
          <Link href={R.areas} className="text-sm font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors duration-150 hover:decoration-brand-500">
            {tr("Районы Анталии на карте: море, расстояния и цены →", "Areas of Antalya on the map: the sea, distances and prices →")}
          </Link>
        </p>
      )}

      {soon ? <ExclusiveSoon others={soon} /> : <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <CatalogListing key={basePath} initial={pageItems} total={items.length} page={q.page} pages={pages} basePath={basePath} nav={nav} complexes={!!q.complexes} exclusives={items.some((p) => p.exclusive)} />
        <div className="hidden lg:block"><ConsultCard experts={experts} context={h1(q, geo)} /></div>
      </div>}

      {!items.length && !soon && parent && (
        <p className="mt-6"><Link href={parent.href} className="btn btn-ghost">{tr("Смотреть", "See")}: {parent.name}</Link></p>
      )}

      {isHub(k) ? (
        <LinkBlock id="popular-h" title={tr(`Популярное ${g.in}`, `Popular ${g.in}`, { fa: `جست‌وجوهای پرطرفدار ${g.in}`, de: `Beliebte Suchanfragen ${g.in}` })} items={popular(all, q, geo)} />
      ) : (
        <LinkBlock id="refine-h" title={q.feature === "exclusive" ? tr("Другие подборки", "Other selections") : tr("Уточнить запрос", "Refine your search")} items={refine(all, q)} />
      )}

      {guide && <GuideTeaser a={guide} />}
      {area && <AreaTeaser a={area} />}
      {q.page === 1 && !own && <SeoText blocks={landing?.text ?? seoText(q, items, st, geo)} />}
      {q.page === 1 && ctx && <AreaPrices cities={!q.city} kind={areaKind} title={q.city ? isHub(k) ? tr(`Цены по районам: ${cityName(q.city)}`, `Prices by district: ${cityName(q.city)}`, { fa: `قیمت محله‌های ${cityName(q.city)}`, de: `Preise nach Stadtteil: ${cityName(q.city)}` }) : tr(`Цены на квартиры ${g.in} по районам`, `Apartment prices ${g.in} by district`, { fa: `قیمت آپارتمان ${g.in} به تفکیک محله`, de: `Wohnungspreise ${g.in} nach Stadtteil` }) : tr(`${what[0]} по городам Турции`, `${what[1]} by city in Turkey`, { fa: `${what[2]} در شهرهای ترکیه`, de: `${what[3]} nach Städten der Türkei` })} rows={ctx.areas} />}
      {q.page === 1 && isHub(k) && <PriceStats title={tr(`Цены на недвижимость ${g.in}`, `Property prices ${g.in}`, { fa: `قیمت ملک ${g.in}`, de: `Immobilienpreise ${g.in}` })} rows={typeRows} />}
      {q.page === 1 && layouts.length > 0 && <LayoutPrices title={country ? tr(`${what[0]} по планировкам`, `${what[1]} by layout`, { fa: `${what[2]} به تفکیک نوع واحد`, de: `${what[3]} nach Grundriss` }) : tr(`Цены на квартиры ${g.in} по планировкам`, `Apartment prices ${g.in} by layout`, { fa: `قیمت آپارتمان ${g.in} به تفکیک نوع واحد`, de: `Wohnungspreise ${g.in} nach Grundriss` })} rows={layouts} />}
      {q.page === 1 && entry.length > 0 && <EntryPrices title={country ? tr(`${what[0]} по планировкам`, `${what[1]} by layout`, { fa: `${what[2]} به تفکیک نوع واحد`, de: `${what[3]} nach Grundriss` }) : tr(`Цены на квартиры ${g.in} по планировкам`, `Apartment prices ${g.in} by layout`, { fa: `قیمت آپارتمان ${g.in} به تفکیک نوع واحد`, de: `Wohnungspreise ${g.in} nach Grundriss` })} rows={entry} />}
      {q.page === 1 && houses.length > 0 && <HousePrices title={tr(`${what[0]} по числу спален`, `${what[1]} by bedrooms`, { fa: `${what[2]} به تفکیک تعداد اتاق خواب`, de: `${what[3]} nach Schlafzimmern` })} rows={houses} />}
      {q.page === 1 && rub && inRub.length > 0 && <RubPrices title={`${what[0]} в рублях и тенге`} rows={inRub} rates={rub} />}
      {q.page === 1 && ctx && (!q.city || isPriceCity(q.city)) && <PriceTeaser slug={q.city && isPriceCity(q.city) ? q.city : ""} />}
      {q.page === 1 && own && ctx && <CityText title={own.about} parts={own.parts(ctx)} />}
      {q.page === 1 && <Faq items={faqItems} />}

      <LinkBlock id="neighbours-h" title={tr("Соседние районы", "Neighbouring districts")} items={neighbourHubs(all, q, geo)} />
      <LinkBlock id="types-h" title={tr(`Другие типы ${g.in}`, `Other property types ${g.in}`, { fa: `انواع دیگر املاک ${g.in}`, de: `Andere Immobilienarten ${g.in}` })} items={otherTypes(all, q)} />
      <LinkBlock
        id="elsewhere-h"
        title={(() => {
          const what = phrase({ ...q, district: undefined, city: undefined, page: 1 }, geo).replace(/ (в|in|in der|در) (Турции|Turkey|Türkei|ترکیه)$/, "");
          return q.district ? tr(`${what} в соседних районах`, `${what} in neighbouring districts`, { fa: `${what} در محله‌های مجاور`, de: `${what} in benachbarten Stadtteilen` }) : tr(`${what} в других городах`, `${what} in other cities`, { fa: `${what} در شهرهای دیگر`, de: `${what} in anderen Städten` });
        })()}
        items={sameElsewhere(all, q, geo)}
      />

      <section aria-labelledby="useful-h" className="mt-12">
        <h2 id="useful-h" className="mb-4 flex items-center gap-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {tr("Покупателю", "For buyers")}
        </h2>
        <ul className="flex flex-wrap gap-2 text-sm font-bold">
          {([
            ["citizenship", tr("Гражданство за инвестиции", "Citizenship by investment")], ["residence-permit", tr("ВНЖ при покупке недвижимости", "Residence permit through property")],
            ["due-diligence", tr("Юридическая проверка объекта", "Legal check of the property")], ["after-sales", tr("Сервис после покупки", "After-sales service")],
          ]).map(([s, l]) => (
            <li key={s}><Link href={R.service(s)} className="inline-block rounded-full bg-white px-4 py-2.5 text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] hover:text-brand-500 hover:ring-brand-500/40">{l}</Link></li>
          ))}
        </ul>
      </section>

      <section id="request" className="mt-16 grid scroll-mt-28 overflow-hidden rounded-[40px] bg-brand-500 text-white lg:grid-cols-[1.2fr_1fr]" aria-labelledby="cta-h">
        <div className="hatch-light p-6 sm:p-10">
          <h2 id="cta-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{landing?.cta ?? tr("Не нашли подходящий вариант? Подберём по запросу", "Haven't found the right property? We'll find one for you")}</h2>
          <p className="mt-3 max-w-lg text-pretty text-white/80">{landing?.ctaSub ?? tr("Расскажите о бюджете и задачах: специалист AZPO пришлёт подборку в WhatsApp или Telegram, включая объекты, которых ещё нет на сайте.", "Tell us your budget and goals: an AZPO specialist will send a selection via WhatsApp or Telegram, including properties not yet on the website.")}</p>
        </div>
        <div className="bg-brand-700/40 p-6 sm:p-10"><LeadForm form="catalog" dark context={h1(q, geo)} /></div>
      </section>
    </div>
  );
}

/** The three newest ready homes with enough photos, one per district. */
function newest(all: Property[]) {
  const seen = new Set<string>();
  return [...all].sort((a, b) => b.id - a.id).filter((p) => {
    const place = `${p.city}/${p.districtSlug}`;
    // "Эксклюзивная вилла…" in a title would read as one of the exclusives.
    if (p.isProject || !p.images[0] || p.photoCount < 4 || seen.has(place) || /эксклюзив|exclusive/i.test(p.title)) return false;
    seen.add(place);
    return true;
  }).slice(0, 3);
}

/** Terms of a landing across all types (citizenship, residence permit, investment, hot offers): facts, service link, form. */
function LandingTerms({ l }: { l: Landing }) {
  const more = l.service && <Link href={R.service(l.service)} className="btn btn-ghost !px-4 !py-2.5 text-sm">{l.serviceLabel}</Link>;
  const get = <a href="#request" className="btn btn-primary shrink-0 !px-4 !py-2.5 text-sm">{tr("Получить подборку", "Get a selection")}</a>;
  return (
    <section aria-labelledby="terms-h" className="mb-8 rounded-[30px] bg-white p-5 ring-1 ring-brand-500/8 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="terms-h" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{l.title}</h2>
        <div className="hidden gap-2 sm:flex">{more}{get}</div>
      </div>
      {/* Phone: the facts scroll sideways, so the listings stay near the top. */}
      <dl className={`no-scrollbar -mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 ${l.facts.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {l.facts.map(([k, v]) => (
          <div key={k} className="w-[230px] shrink-0 snap-start rounded-[20px] bg-brand-50 p-4 sm:w-auto">
            <dt className="text-lg font-bold tracking-tight text-brand-500">{k}</dt>
            <dd className="mt-1 text-pretty text-sm leading-snug text-ink/75">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-center gap-4 sm:hidden">
        {get}
        {l.service && <Link href={R.service(l.service)} className="text-sm font-bold leading-tight text-brand-500 underline decoration-brand-500/30 underline-offset-4">{l.serviceLabel}</Link>}
      </div>
    </section>
  );
}

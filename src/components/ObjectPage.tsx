import Link from "next/link";
import type { Property } from "@/lib/api";
import { CONTACTS, nearLabel, toCard, type Near } from "@/lib/api";
import { lineOf } from "@/lib/contacts";
import type { MapPoint } from "@/lib/map-point";
import {
  INDEX_MIN, TYPED_FEATURES, TYPES, crumbs, listingPath, select, type GeoIndex, type Query,
} from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import Price from "./Price";
import type { RubRates } from "@/lib/fx";
import { cityIn, cityName, districtName } from "@/lib/geo";
import { objectName, roomsLabel } from "@/lib/paths";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { comma, curLang, soft, tr, type Lang } from "@/lib/lang";
import { sayWhat, whatPath, type AlertWhat } from "@/lib/alert-query";
import AlertButton from "./AlertButton";
import Gallery from "./Gallery";
import AskButton from "./AskButton";
import { PdfButton, PriceCard, SectionTabs, ShareButton } from "./object-parts";
import type { Expert } from "./ConsultCard";
import Badge from "./Badge";
import { badgesOf } from "@/lib/badges";
import Collapsible from "./Collapsible";
import { FactIcon, MessengerIcon, type FactIconName } from "./icons";
import FavButton from "./FavButton";
import PropertyCard, { HIGHLIGHT } from "./PropertyCard";
import { Breadcrumbs } from "./catalog-blocks";
import InstallmentCalc from "./InstallmentCalc";
import ObjectCosts from "./ObjectCosts";
import ObjectMap from "./ObjectMap";
import TrackView from "./TrackView";
import JivoChatButton from "./JivoChatButton";
import PriceCompare from "./PriceCompare";
import { SectionHead, mark } from "./ui";

/** Speech bubble, the same as the dock's «Написать». */
const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M21 14.5a2 2 0 0 1-2 2H8.5L4 20.5V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM8.5 8.5h8M8.5 12h5" />
  </svg>
);

export type Details = {
  property: Property;
  description: string | null;
  facts: [string, string | null][];
  features: string[];
  map: string | null;
  point: MapPoint | null;
  near: Near[];
  /** Monthly fee of the building, lira. */
  aidat: number | null;
  /** Languages with a description. */
  langs: Lang[];
  title: string | null;
  /** Sold: the page stays (spec 3.3) with a banner, no price and similar objects first. */
  sold: Date | null;
  exclusiveWhy: string | null;
  complex: string | null;
  market: { area: number; floor: number | null; furnished: boolean; sea: boolean; price: number }[];
  marketAt: Date | null;
};

export const typeOf = (p: Property) => TYPES.find((t) => p.types.includes(t.api));

/** "Квартира 2+1, 110 м², Махмутлар" — H1 template from the spec. */
export function objectH1(p: Property) {
  const where = p.districtSlug ? districtName(p.districtSlug, p.district) : cityName(p.city);
  return [objectName(p, { where: false }).replace(/[,،] \d+\s(м²|m²|متر مربع)$/, ""), p.area ? `${p.area} ${tr("м²", "m²")}` : null, where].filter(Boolean).join(comma(curLang()));
}

/** Similar objects: same district and type within ±20% of the price, then the same city. */
function similar(all: Property[], p: Property) {
  const t = typeOf(p);
  const near = (x: Property) => !p.priceEur || !x.priceEur || Math.abs(x.priceEur - p.priceEur) <= p.priceEur * 0.2;
  const pool = all.filter((x) => x.id !== p.id && x.city === p.city && (!t || x.types.includes(t.api)));
  const ranked = [
    ...pool.filter((x) => x.districtSlug === p.districtSlug && near(x)),
    ...pool.filter((x) => x.districtSlug !== p.districtSlug && near(x)),
    ...pool.filter((x) => !near(x)),
  ];
  return ranked.slice(0, 8);
}

/** Icon for a fact row of "Краткая информация", picked by its label. */
function factIcon(label: string): FactIconName {
  const l = label.toLowerCase();
  if (l === "id") return "id";
  if (/город|район|city|district|локац|شهر|محله|stadt|^ort$/.test(l)) return "pin";
  if (/планиров|спальн|layout|bedroom|پلان|اتاق|grundriss|schlafzimmer/.test(l)) return "bed";
  if (/площад|area|m²|м²|متراژ|fläche/.test(l)) return "area";
  if (/сануз|ванн|bath|سرویس|bäder|^bad/.test(l)) return "bath";
  if (/этаж|floor|طبقه|etage/.test(l)) return "floor";
  if (/год|year|сдач|سال|baujahr|fertigstellung/.test(l)) return "year";
  if (/мор|sea|пляж|beach|دریا|ساحل|meer|strand/.test(l)) return "sea";
  return "type";
}

const NEAR_ICON: Record<Near["key"], FactIconName> = { sea: "sea", shopping: "cart", hospital: "hospital", airport: "plane" };
/** A label in the middle of a phrase; German nouns keep their capital letter. */
const small = (s: string) => (curLang() === "de" ? s : s.toLowerCase());
/** Minutes on foot at 80 metres a minute. */
const walk = (metres: number) => Math.max(1, Math.round(metres / 80));

/** "≈ 14,3 млн ₽ · 85,2 млн ₸ · 165 000 $": the price in the buyers' own currencies (Bank of Russia rates). */
function converted(price: number, currency: "USD" | "EUR", r: RubRates) {
  const ru = curLang() === "ru";
  const rub = price * r[currency];
  const big = (n: number, sign: string) => !ru
    ? `${sign} ${(n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })}m`
    : `${(n / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} млн ${sign}`;
  const other = currency === "EUR" ? formatPrice(Math.round(rub / r.USD / 1000) * 1000, "USD") : formatPrice(Math.round(rub / r.EUR / 1000) * 1000, "EUR");
  return [big(rub, ru ? "₽" : "RUB"), big(rub / r.KZT, ru ? "₸" : "KZT"), other];
}

export default function ObjectPage({ d, all, geo, rates, tryPerEur, experts }: { d: Details; all: Property[]; geo: GeoIndex; rates?: RubRates | null; tryPerEur: number; experts: Expert[] }) {
  const p = d.property;
  const t = typeOf(p);
  // Crumbs only through listings that exist: a sold object may have been the last one of its district.
  const inGeo = geo.cities.get(p.city);
  const q: Query = {
    city: inGeo ? p.city : undefined,
    district: inGeo && p.districtSlug && inGeo.districts.has(p.districtSlug) ? p.districtSlug : undefined,
    deal: "sale", type: t?.slug, page: 1,
  };
  const sold = d.sold;
  const name = objectName(p);
  const geoQ = { city: p.city, district: p.districtSlug ?? undefined };
  const placeLink = "text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors hover:decoration-brand-500";

  // Chips from the object's characteristics to the matching landing pages (district level when it has enough objects).
  const landing = (extra: Omit<Query, "page" | "city" | "district">, label: string) => {
    const district = { ...geoQ, deal: "sale" as const, ...extra };
    const city = { city: p.city, deal: "sale" as const, ...extra };
    const qq = select(all, district).length >= INDEX_MIN ? district : city;
    return { href: listingPath(qq), label };
  };
  const chips = [
    p.districtSlug && { href: listingPath(geoQ), label: `${tr("Недвижимость", "Property")}: ${districtName(p.districtSlug, p.district)}` },
    t && landing({ type: t.slug }, `${t.name}: ${p.districtSlug ? districtName(p.districtSlug, p.district) : cityName(p.city)}`),
    ...(t?.residential
      ? TYPED_FEATURES.filter((f) => !f.slug.startsWith("price-") && f.test(p)).slice(0, 6).map((f) => landing({ type: t.slug, feature: f.slug }, f.label))
      : []),
    p.isProject && landing({ complexes: true }, tr("Новостройки от застройщиков", "New builds from developers")),
  ].filter((x): x is { href: string; label: string } => !!x);

  const facts: [string, string | null][] = [
    ["ID", String(p.id)],
    [tr("Город", "City"), cityName(p.city)],
    [tr("Район", "District"), p.districtSlug ? districtName(p.districtSlug, p.district) : null],
    [tr("Тип", "Type"), t?.sg ?? (p.isProject ? tr("Проект застройщика", "Developer project") : null)],
    [tr("Планировка", "Layout"), roomsLabel(p) || null],
    [tr("Площадь", "Area"), p.area ? `${p.areaMax ? `${p.area}–${p.areaMax}` : p.area} ${tr("м²", "m²")}` : null],
    [tr("Санузлы", "Bathrooms"), p.bathrooms ? (p.bathroomsMax ? `${p.bathrooms}–${p.bathroomsMax}` : String(p.bathrooms)) : null],
    [tr("Статус", "Status"), p.tags.includes("Новостройка") || p.isProject ? tr("Новостройка", "New build") : p.tags.includes("Вторичное жилье") ? tr("Вторичное жильё", "Resale") : null],
    // The distances stand by the map.
    ...d.facts.filter(([k]) => !d.near.some((n) => nearLabel(n.key) === k)),
  ];

  const url = absUrl(`${R.catalog}${p.city}/${p.districtSlug ? `${p.districtSlug}/` : ""}sale/id${p.id}/`);
  const house = t?.slug === "villas" ? "House" : t?.slug === "commercial" || t?.slug === "hotels" ? "Accommodation" : "Apartment";
  const listingLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": `${url}#listing`,
    name,
    url,
    image: p.images.slice(0, 10),
    description: d.description?.slice(0, 500) ?? name,
    offers: {
      "@type": p.priceMax ? "AggregateOffer" : "Offer",
      priceCurrency: p.currency,
      ...(p.priceMax ? { lowPrice: p.price, highPrice: p.priceMax } : { price: p.price }),
      availability: sold ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      seller: { "@id": `${SITE_URL}/#organization` },
    },
    about: {
      "@type": house,
      name,
      ...(p.area ? { floorSize: { "@type": "QuantitativeValue", value: p.area, unitCode: "MTK" } } : {}),
      ...(p.bedMin ? { numberOfRooms: p.bedMin + 1, numberOfBedrooms: p.bedMin } : {}),
      ...(p.bathrooms ? { numberOfBathroomsTotal: p.bathrooms } : {}),
      address: {
        "@type": "PostalAddress",
        addressCountry: "TR",
        addressLocality: cityName(p.city),
        ...(p.districtSlug ? { addressRegion: districtName(p.districtSlug, p.district) } : {}),
      },
    },
  };
  const sim = similar(all, p).map((x) => toCard(x, 1));
  const conv = !sold && p.price && rates ? converted(p.price, p.currency, rates) : null;
  const perM2 = !sold && !p.priceMax && p.priceEur && p.area ? formatPrice(Math.round(p.priceEur / p.area), "EUR") : null;
  // An exclusive is sold by its owner or by AZPO: no developer's instalment plan, even in a new building.
  const instalments = !sold && !!p.price && !p.exclusive && (p.isProject || TYPED_FEATURES.some((f) => (f.slug === "from-developer" || f.slug === "new") && f.test(p)));
  const layouts = p.isProject ? (d.facts.find(([k]) => k === tr("Планировки", "Layouts"))?.[1]?.split(", ").filter(Boolean) ?? []) : [];
  const waText = tr(`Здравствуйте! Интересует объект ID ${p.id}`, `Hello! I am interested in property ID ${p.id}`, { fa: `سلام! دربارهٔ ملک ID ${p.id} اطلاعات بیشتری می‌خواهم`, de: `Guten Tag! Ich interessiere mich für die Immobilie ID ${p.id}` });
  /** What the manager sees in a request from this page. */
  const askAbout = sold ? `похожий на проданный объект ID ${p.id} — ${p.title}` : `просмотр объекта ID ${p.id} — ${p.title}`;
  const h2 = "mb-4 text-xl font-bold text-ink";
  const box = "scroll-mt-36 rounded-[30px] bg-white p-6 sm:p-8";
  const where = p.districtSlug ? districtName(p.districtSlug, p.district) : cityName(p.city);
  const marks = badgesOf(p, 5);
  const fact = (ru: string, en: string) => d.facts.find(([k]) => k === tr(ru, en))?.[1] ?? null;

  // Five tiles under the photos: the facts a buyer compares first, the ones this object has.
  const floor = fact("Этаж", "Floor");
  const floors = fact("Этажность", "Floors in building");
  const year = d.facts.find(([k]) => k === tr("Год сдачи", "Completion") || k === tr("Год постройки", "Year built"));
  const tiles = ([
    [roomsLabel(p) || null, tr("планировка", "layout")],
    [p.area ? `${p.areaMax ? `${p.area}–${p.areaMax}` : p.area} ${tr("м²", "m²")}` : null, tr("площадь", "area")],
    [floor ? (floors ? tr(`${floor} из ${floors}`, `${floor} of ${floors}`, { fa: `${floor} از ${floors}`, de: `${floor} von ${floors}` }) : floor) : null, tr("этаж", "floor")],
    [fact("До моря", "To the sea"), tr("до моря", "to the sea")],
    [year?.[1] ?? null, year ? small(year[0]) : ""],
    [p.bathrooms ? (p.bathroomsMax ? `${p.bathrooms}–${p.bathroomsMax}` : String(p.bathrooms)) : null, tr("санузлы", "bathrooms")],
    [fact("Мебель", "Furniture") ? tr("Есть", "Yes") : null, tr("мебель", "furniture")],
  ] as [string | null, string][]).filter(([v]) => v).slice(0, 5);

  const costs = !sold && !!p.price && !!p.priceEur && (p.isProject || !!t?.residential);
  const compare = !sold && !!p.exclusive && !!p.saving;
  const tabs = [
    d.description && { id: "about", label: tr("Описание", "Description") },
    compare && { id: "compare", label: tr("Сравнение цен", "Price comparison") },
    { id: "facts", label: tr("Характеристики", "Details") },
    layouts.length > 0 && { id: "layouts", label: tr("Планировки", "Layouts") },
    d.features.length > 0 && { id: "infra", label: tr("Инфраструктура", "Facilities") },
    instalments && { id: "instalments", label: tr("Рассрочка", "Instalments") },
    costs && { id: "costs", label: tr("Расходы", "Costs") },
    (d.map || d.near.length > 0) && { id: "location", label: tr("Расположение", "Location") },
    !sold && sim.length > 0 && { id: "similar", label: tr("Похожие", "Similar") },
  ].filter((x): x is { id: string; label: string } => !!x);

  // A subscription to objects like this one: the same place, type and layout, up to a fifth dearer.
  const like: AlertWhat = {
    q: { city: q.city, district: q.district, type: t?.slug },
    f: { price_to: p.priceEur ? Math.ceil((p.priceEur * 1.2) / 10_000) * 10_000 : undefined, rooms: p.isProject || !t?.residential ? undefined : p.studio ? 0 : Math.min(p.bedMin, 5) || undefined },
  };
  const [likePath, likeFilters = ""] = whatPath(like, curLang()).split("?");
  const alertBox = !sold && (
    <section aria-labelledby="alert-h" className={`${sim.length ? "mt-6" : "mt-20"} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[30px] bg-white p-6 sm:px-8`}>
      <div className="min-w-0 flex-1 basis-72">
        <h2 id="alert-h" className="text-lg font-bold text-ink">{tr("Напишем, когда появится похожий", "We will write when a similar one appears")}</h2>
        <p className="mt-1 text-pretty text-[15px] text-slate-600">{sayWhat(like)}</p>
      </div>
      <AlertButton path={likePath} filters={likeFilters} place="object" className="btn btn-ghost">{tr("Сообщить о похожих", "Notify me of similar ones")}</AlertButton>
    </section>
  );

  const similarBlock = sim.length > 0 && (
    <section id="similar" className={`scroll-mt-36 ${sold ? "mb-12" : "mt-20"}`} aria-label={tr("Похожие объекты", "Similar properties")}>
      <SectionHead title={mark(tr("Похожие *объекты*", "Similar *properties*"))} action={t && q.city ? <Link href={listingPath({ city: p.city, deal: "sale", type: t.slug })} className="btn btn-ghost">{tr(`Все ${t.lower} в ${cityIn(p.city)}`, `All ${t.lower} in ${cityIn(p.city)}`, { fa: `همهٔ املاک از نوع ${t.lower} در ${cityIn(p.city)}`, de: `Alle ${t.lower} in ${cityIn(p.city)}` })}</Link> : undefined} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{sim.map((s) => <li key={s.id}><PropertyCard p={s} /></li>)}</ul>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-5 sm:px-6">
      <JsonLd data={listingLd} />
      <TrackView goal="object_view" params={{ id: p.id, sold: sold ? 1 : 0 }} />
      <Breadcrumbs items={crumbs(q, geo)} current={`ID ${p.id}`} />
      {sold && (
        <>
          <section role="status" aria-labelledby="sold-h" className="hatch-light mb-10 overflow-hidden rounded-[40px] bg-ink p-6 text-white sm:p-9">
            <p className="eyebrow text-sky">ID {p.id} · {where}</p>
            <h2 id="sold-h" className="mt-2 text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Этот объект продан", "This property has been sold")}</h2>
            <p className="mt-3 max-w-2xl text-pretty text-white/80">
              {tr("Его уже купили, но похожие предложения есть: они ниже. Оставьте заявку, и специалист AZPO подберёт варианты с такой же планировкой и бюджетом, включая объекты, которых ещё нет на сайте.", "It has already been bought, but there are similar properties below. Leave a request and an AZPO specialist will find options with the same layout and budget, including properties not yet on the website.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <AskButton title={tr("Подберём похожий объект", "We'll find a similar property")} context={askAbout} className="btn bg-sky text-ink hover:brightness-110">{tr("Подобрать похожий", "Find a similar one")}</AskButton>
              <AlertButton path={likePath} filters={likeFilters} place="sold" className="btn border border-white/30 text-white hover:bg-white/10">{tr("Сообщить о похожих", "Notify me of similar ones")}</AlertButton>
              {q.city && <Link href={listingPath({ city: q.city, district: q.district })} className="btn border border-white/30 text-white hover:bg-white/10">{tr("Недвижимость", "Property")}: {q.district ? where : cityName(p.city)}</Link>}
            </div>
          </section>
          {similarBlock}
        </>
      )}

      {/* Title row: H1, where and ID, the staff's own title; favourites and sharing on the right. */}
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="me-auto min-w-0">
          {!sold && marks.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{marks.map((b, i) => <Badge key={b.key} b={b} lang={curLang()} size="md" accent={i === 0} />)}</div>}
          <h1 className="text-balance text-[26px] font-bold leading-tight text-ink sm:text-[32px]">{objectH1(p).replace(/ (?=м²|m²|متر مربع)/, "\u00a0")}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[15px] text-slate-600">
            <FactIcon name="pin" size={16} className="text-brand-500" />
            {/* District and city lead to their catalogue pages. */}
            <span>
              {p.districtSlug && <><Link href={listingPath(geoQ)} className={placeLink}>{where}</Link>{comma(curLang())}</>}
              <Link href={listingPath({ city: p.city })} className={placeLink}>{cityName(p.city)}</Link>
            </span>
            <span className="tabular-nums">· ID {p.id}</span>
          </p>
          {d.title && <p className="mt-1 text-pretty text-[15px] text-ink/70">{d.title}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {!sold && <FavButton id={p.id} variant="page" />}
          {!sold && <PdfButton id={p.id} />}
          <ShareButton title={name} compact />
        </div>
      </div>

      <div className="mt-5"><Gallery images={p.images} title={name} /></div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div id="lead" className="h-fit scroll-mt-28 lg:sticky lg:top-24 lg:order-last">
          <PriceCard
            sold={!!sold}
            value={p.price}
            currency={p.currency}
            from={!!p.priceMax}
            note={[conv && `≈ ${conv.slice(0, 2).join(" · ")}`, perM2 && `${perM2}/${tr("м²", "m²")}`].filter(Boolean).join(" · ") || null}
            instalments={instalments}
            saving={compare ? p.saving : null}
            experts={experts}
            waText={sold ? tr(`Здравствуйте! Ищу объект, похожий на проданный ID ${p.id}`, `Hello! I am looking for a property similar to the sold ID ${p.id}`, { fa: `سلام! به دنبال ملکی مشابه ملک فروخته‌شدهٔ ID ${p.id} هستم`, de: `Guten Tag! Ich suche eine Immobilie ähnlich der verkauften ID ${p.id}` }) : waText}
            context={askAbout}
          />
        </div>

        <div className="min-w-0">
          {tiles.length > 0 && (
            <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:px-0">
              {tiles.map(([v, l]) => (
                <li key={l} className="min-w-[112px] shrink-0 rounded-[20px] bg-white px-4 py-3">
                  <b className="block text-[20px] leading-tight tabular-nums text-ink">{v}</b>
                  <span className="text-[13px] text-slate-600">{l}</span>
                </li>
              ))}
            </ul>
          )}
          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={tr("Подборки с этим объектом", "Selections with this property")}>
              {chips.map((c) => (
                <li key={c.href + c.label}>
                  <Link href={c.href} className={`inline-block rounded-full px-3.5 py-2 text-xs font-bold transition-[box-shadow,color,filter] ${HIGHLIGHT[c.label] ? `${HIGHLIGHT[c.label]} hover:brightness-110` : "bg-white text-brand-500 ring-1 ring-brand-500/15 hover:ring-brand-500/50"}`}>{c.label}</Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5"><SectionTabs items={tabs} /></div>

          <div className="mt-3 space-y-5">
            {d.description && (
              <section id="about" aria-labelledby="about-h" className={box}>
                <h2 id="about-h" className={h2}>{tr("Описание", "Description")}</h2>
                <Collapsible><div className="max-w-none whitespace-pre-line text-pretty text-[15px] leading-relaxed text-ink/85">{d.description}</div></Collapsible>
              </section>
            )}
            {!sold && p.exclusive && <PriceCompare p={p} d={d} floor={floor} sea={d.features.includes(tr("Вид на море", "Sea view"))} full={compare} />}
            <section id="facts" aria-labelledby="facts-h" className={box}>
              <h2 id="facts-h" className={h2}>{tr("Характеристики", "Details")}</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                {facts.filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="relative min-h-10 min-w-0 ps-[3.25rem]">
                    <dt className="text-sm font-bold text-ink">
                      <span aria-hidden className="absolute start-0 top-0 flex h-10 w-10 items-center justify-center rounded-[12px] bg-sand text-brand-500"><FactIcon name={factIcon(k)} /></span>
                      {k}
                    </dt>
                    <dd className="mt-0.5 text-sm tabular-nums text-slate-600">{soft(v)}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {layouts.length > 0 && (
              <section id="layouts" aria-labelledby="layouts-h" className={box}>
                <h2 id="layouts-h" className={h2}>{tr("Планировки в комплексе", "Layouts in the complex")}</h2>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {layouts.map((l) => (
                    <li key={l}>
                      <a
                        href={`${lineOf(curLang()).whatsapp}?text=${encodeURIComponent(tr(`Здравствуйте! Пришлите планировку ${l} и цены в комплексе ID ${p.id}`, `Hello! Please send the ${l} layout and prices for complex ID ${p.id}`, { fa: `سلام! لطفاً پلان ${l} و قیمت‌های مجتمع ID ${p.id} را بفرستید`, de: `Guten Tag! Bitte schicken Sie mir den Grundriss ${l} und die Preise für die Wohnanlage ID ${p.id}` }))}`}
                        target="_blank"
                        rel="noopener"
                        className="group flex h-full flex-col rounded-[20px] border border-line p-4 transition-colors hover:border-brand-500"
                      >
                        <span className="text-2xl font-bold tabular-nums text-brand-500">{l}</span>
                        <span className="mt-1 text-[13px] text-slate-600">{/^0\+1|студ/i.test(l) ? tr("студия", "studio") : tr(`${l.split("+")[0]} спальн. и гостиная`, `${l.split("+")[0]} bed + living room`, { fa: `${l.split("+")[0]} اتاق خواب + پذیرایی`, de: `${l.split("+")[0]} SZ + Wohnzimmer` })}</span>
                        <span className="mt-3 text-[13px] font-bold text-[#0f7f43] group-hover:underline">{tr("Планировка и цена в WhatsApp", "Layout and price on WhatsApp")}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {d.features.length > 0 && (
              <section id="infra" aria-labelledby="infra-h" className={box}>
                <h2 id="infra-h" className={h2}>{tr("Инфраструктура", "Facilities")}</h2>
                <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {d.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 rounded-[14px] bg-sand px-3 py-2.5 text-sm text-ink">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-permit" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{f}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {instalments && <div id="instalments" className="scroll-mt-36 [&>section]:mt-0"><InstallmentCalc price={p.price!} currency={p.currency} id={p.id} /></div>}
            {costs && (
              <ObjectCosts
                id={p.id}
                title={name}
                price={p.priceEur!}
                listed={{ value: p.price!, currency: p.currency }}
                area={p.area ?? 60}
                isNew={p.isProject || p.tags.includes("Новостройка")}
                from={!!p.priceMax}
                aidat={d.aidat}
                tryPerEur={tryPerEur}
                alanya={p.city === "alanya"}
                className={box}
              />
            )}
            {(d.map || d.near.length > 0) && (
              <section id="location" aria-labelledby="location-h" className={box}>
                <h2 id="location-h" className={h2}>{tr("Расположение", "Location")}</h2>
                {d.near.length > 0 && (
                  <ul className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {d.near.map((n) => (
                      <li key={n.key} className="rounded-[20px] bg-sand p-4">
                        <FactIcon name={NEAR_ICON[n.key]} size={22} className="text-brand-500" />
                        <b className="mt-2 block text-[19px] leading-tight tabular-nums text-ink">{n.text}</b>
                        <span className="mt-0.5 block text-[13px] leading-snug text-slate-600">{small(nearLabel(n.key))}</span>
                        {n.metres <= 1500 && <span className="block text-[13px] leading-snug text-slate-600">{tr(`≈ ${walk(n.metres)} мин пешком`, `≈ ${walk(n.metres)} min on foot`, { fa: `≈ ${walk(n.metres)} دقیقه پیاده`, de: `≈ ${walk(n.metres)} Gehminuten` })}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {d.point && <ObjectMap point={d.point} title={tr(`Карта: ${where}`, `Map: ${where}`, { fa: `نقشه: ${where}`, de: `Karte: ${where}` })} />}
                <p className={`${d.point ? "mt-3" : ""} text-pretty text-[15px] text-ink/80`}>{where}{p.districtSlug ? `${comma(curLang())}${cityName(p.city)}` : ""}. {d.point ? tr("Точка на карте может стоять рядом с домом: точный адрес эксперт назовёт перед просмотром.", "The pin may stand next to the building: the expert gives the exact address before the viewing.") : tr("Точный адрес эксперт назовёт перед просмотром.", "The expert gives the exact address before the viewing.")}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {d.map && <a href={d.map} target="_blank" rel="noopener" className={`btn ${d.point ? "btn-ghost" : "btn-primary"}`}>{/yandex\./.test(d.map) ? tr("Открыть в Яндекс Картах", "Open in Yandex Maps") : tr("Открыть в Google Картах", "Open in Google Maps")}</a>}
                  {p.districtSlug && <Link href={listingPath(geoQ)} className="btn btn-ghost">{tr("Все объекты района", "All properties in the area")}</Link>}
                </div>
              </section>
            )}
            <section aria-labelledby="safe-h" className={box}>
              <h2 id="safe-h" className={h2}>{tr("Купить безопасно", "Buy safely")}</h2>
              <p className="max-w-2xl text-pretty text-ink/80">
                {tr("До задатка юристы AZPO проверяют ТАПУ, обременения, искан и долги по объекту, а у новостроек — застройщика и разрешения на строительство.", "Before you pay a deposit, AZPO lawyers check the title deed (TAPU), encumbrances, the occupancy permit (iskan) and any debts, and for new builds the developer and the building permits.")}
              </p>
              <Link href={R.service("due-diligence")} className="mt-4 inline-flex items-center gap-2 font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{tr("Как проходит проверка", "How the check works")}</Link>
            </section>
          </div>
        </div>
      </div>
      {!sold && similarBlock}
      {alertBox}

      {/* Phone: a bar about this object over the site-wide one, with its price and the ways to ask about it. */}
      {!sold && (
        <nav data-own-bar aria-label={tr("Связаться по объекту", "Ask about this property")} className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-2 border-t border-black/5 bg-white px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-16px_rgb(22_52_87/0.5)] lg:hidden">
          <AskButton title={tr("Запись на просмотр", "Book a viewing")} context={askAbout} className="min-w-0 flex-1 text-start">
            <span className="block truncate text-lg font-bold leading-tight tabular-nums text-brand-500">{p.priceMax ? tr("от ", "from ") : ""}<Price value={p.price} currency={p.currency} /></span>
            <span className="block text-xs text-slate-500">ID {p.id} · {tr("записаться на просмотр", "book a viewing")}</span>
          </AskButton>
          <JivoChatButton label={tr("Онлайн-чат", "Live chat")} className="h-11 w-11 items-center justify-center rounded-full bg-sand text-brand-500"><ChatIcon /></JivoChatButton>
          <a href={`${lineOf(curLang()).whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white"><MessengerIcon name="whatsapp" /></a>
          <a href={CONTACTS.telegram} target="_blank" rel="noopener" aria-label="Telegram" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2AABEE] text-white"><MessengerIcon name="telegram" /></a>
          <a href={lineOf(curLang()).phoneHref} aria-label={tr("Позвонить", "Call")} className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white"><MessengerIcon name="phone" size={19} /></a>
        </nav>
      )}
    </div>
  );
}

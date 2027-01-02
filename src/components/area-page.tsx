// Pages of /blog/area-guides/ about Antalya: a guide to one district and the comparison of all of them.
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { getAllProperties, toCard } from "@/lib/api";
import { priceOf } from "@/lib/catalog";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { formatPrice, num, objects } from "@/lib/format";
import { AREAS, areaData, areaGuide, areaHub, areaIn, areaLive, areaName, areasChecked, eur, priceQuestion, type AreaData, type AreaLive, type AreaSlug } from "@/lib/areas";
import { AREAS_CHECKED } from "@/lib/areas/data";
import { AREA_POINTS, AREA_SHAPES } from "@/lib/areas/map";
import { isArea } from "@/lib/areas/slugs";
import { blogPath } from "@/lib/blog";
import { geoIn } from "@/lib/geo";
import { OG_LOCALE, alternates } from "@/lib/i18n";
import { comma, curLang, isEn, tr } from "@/lib/lang";
import type { Source } from "@/lib/legal";
import { Markdown, headingId, parseBlocks, plainText } from "@/lib/markdown";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import AreaCompare, { type AreaRow } from "./AreaCompare";
import AreaMap from "./AreaMap";
import MapArt, { MapPlane, MapPoint } from "./AreaMapArt";
import Collapsible from "./Collapsible";
import LeadForm from "./LeadForm";
import PropertyCard from "./PropertyCard";
import { Breadcrumbs, Faq, LayoutPrices } from "./catalog-blocks";
import { PageJumps } from "./city-page";
import { MessengerIcon } from "./icons";
import { PriceTeaser } from "./prices-page";
import { Arrow, ArrowDot, Check } from "./ui";

/** Everything but houses: a district where these are a minority is a district of villas. */
const FLATS = ["Квартиры", "Пентхаусы", "Дуплексы", "Коммерческая", "Отели"];
const FOLD_HEIGHT = 290;
const FOLD_CHARS = 1000;
const card = "rounded-[28px] bg-white ring-1 ring-brand-500/8 sm:rounded-[32px]";
const h2 = "text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl";

const sectionsOf = (body: string) =>
  body.trim().split(/^## /m).filter((s) => s.trim()).map((s) => {
    const [h, ...rest] = s.split("\n");
    const md = rest.join("\n").trim();
    return { h: h.trim(), id: headingId(h), md, table: /^\|/m.test(md), long: plainText(md).length > FOLD_CHARS };
  });

function TextParts({ parts }: { parts: ReturnType<typeof sectionsOf> }) {
  return parts.map((s) => {
    const text = <div className="[&>div>*:first-child]:mt-0 [&>div>*:last-child]:mb-0"><Markdown blocks={parseBlocks(s.md)} stack /></div>;
    return (
      <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className={`min-w-0 scroll-mt-28 p-5 sm:p-9 ${card}`}>
        <h2 id={`${s.id}-h`} className="mb-4 text-balance text-[1.35rem] font-bold leading-tight tracking-tight text-ink sm:text-[1.75rem]">{s.h}</h2>
        {s.table ? text : <Collapsible folded={s.long} height={FOLD_HEIGHT} more={tr("Читать полностью", "Read more")}>{text}</Collapsible>}
      </section>
    );
  });
}

const km = (n: number) => `${n} ${tr("км", "km")}`;
const BEACH = { sand: () => tr("песок", "sand"), pebble: () => tr("галька", "pebble"), rocks: () => tr("скалы и площадки", "cliffs and platforms"), none: () => "" };
const TRAM = { yes: () => tr("есть", "yes"), near: () => tr("рядом, на трассе", "nearby, on the main road"), no: () => tr("нет", "no") };
const seaOf = (a: AreaData) => (a.sea ? tr(`${km(a.sea)} до пляжа`, `${km(a.sea)} to the beach`, { fa: `${km(a.sea)} تا ساحل`, de: `${km(a.sea)} zum Strand` }) : tr(`у моря, ${BEACH[a.beach]()}`, `by the sea, ${BEACH[a.beach]()}`, { fa: `کنار دریا، ${BEACH[a.beach]()}`, de: `am Meer, ${BEACH[a.beach]()}` }));
const wayOf = (w: { km: number; min: number }) => `${km(w.km)}${comma(curLang())}${w.min} ${tr("мин", "min")}`;

/** The district on a part of the map. */
function AreaView({ a, className = "" }: { a: AreaData; className?: string }) {
  const [x, y, w] = a.view;
  const size = w / 24;
  return (
    <MapArt viewBox={`${x} ${y} ${w} ${w * 0.72}`} title={tr(`${areaName(a)} на карте Анталии`, `${areaName(a)} on the map of Antalya`, { fa: `${areaName(a)} روی نقشهٔ آنتالیا`, de: `${areaName(a)} auf der Karte von Antalya` })} tramWidth={w / 200} className={className} marks={
        <>
          <MapPlane size={size} />
          <MapPoint at={AREA_POINTS.oldTown} label={tr("Калеичи", "Kaleiçi")} side="left" size={size * 0.86} />
          {a.slug === "lara" && <MapPoint at={AREA_POINTS.office} label={tr("офис AZPO", "AZPO office")} side="below" size={size * 0.86} />}
          {a.slug === "kemer" && <MapPoint at={AREA_POINTS.kemer} label={tr("центр Кемера", "Kemer town")} size={size * 0.86} />}
        </>
      }>
      {a.around && <path d={AREA_SHAPES[a.around]} className="fill-brand-100 stroke-brand-500/40" strokeWidth={w / 300} />}
      {a.shapes.map((s) => <path key={s} d={AREA_SHAPES[s]} className="fill-brand-500 stroke-white" strokeWidth={w / 200} strokeLinejoin="round" />)}
    </MapArt>
  );
}

const Osm = () => <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="absolute bottom-2.5 end-4 text-[11px] text-brand-900/60 underline-offset-2 hover:underline">© OpenStreetMap</a>;

/** Links between the pages: the comparison and the eight guides. */
function AreaNav({ current }: { current?: AreaSlug }) {
  const item = "flex h-full items-center rounded-full bg-white px-4 py-2.5 text-[15px] font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] hover:text-brand-500 hover:ring-brand-500/40 aria-[current=page]:bg-brand-500 aria-[current=page]:text-white";
  return (
    <nav aria-label={tr("Районы Анталии", "Areas of Antalya")} className="mt-5">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <li className="shrink-0 max-sm:-order-2"><Link href={R.areas} className={item}>{tr("Все районы на карте", "All areas on the map")}</Link></li>
        {AREAS.map((a) => <li key={a.slug} className={`shrink-0 ${a.slug === current ? "max-sm:-order-1" : ""}`}><Link href={R.area(a.slug)} aria-current={a.slug === current ? "page" : undefined} className={item}>{areaName(a)}</Link></li>)}
      </ul>
    </nav>
  );
}

function Checked({ sources }: { sources: Source[] }) {
  return (
    <aside className="mt-10 rounded-[20px] bg-white p-5 text-sm leading-relaxed text-ink/75 ring-1 ring-brand-500/8 sm:p-6">
      <p className="font-bold text-ink">{tr(`Сведения проверены ${areasChecked()}`, `Facts checked on ${areasChecked()}`, { fa: `اطلاعات در ${areasChecked()} بررسی شده است`, de: `Angaben geprüft: ${areasChecked()}` })}</p>
      <p className="mt-1">{tr("Цены считаются по каталогу AZPO и меняются вместе с ним. Время в пути указано без пробок. Источники:", "Prices are counted from the AZPO catalogue and change with it. Travel times are without traffic. Sources:")}</p>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 sm:gap-x-8">
        {sources.map((s) => (
          <li key={s.name} className="flex gap-2">
            <span aria-hidden className="text-brand-500">·</span>
            {s.url ? <a href={s.url} target="_blank" rel="noopener" className="text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{s.name}</a> : <span>{s.name}</span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}

function AskForm({ title, context }: { title: string; context: string }) {
  return (
    <section id="lead" className="scroll-mt-28 pt-12 sm:pt-16">
      <div className="mx-auto max-w-3xl rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-9">
        <h2 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
        <p className="mb-6 mt-2 text-pretty text-ink/65">{tr("Оставьте телефон: специалист AZPO ответит в WhatsApp или Telegram.", "Leave your phone number: an AZPO specialist will reply on WhatsApp or Telegram.")}</p>
        <LeadForm form="article" context={context} />
      </div>
    </section>
  );
}

export async function areaMetadata(slug: string): Promise<Metadata> {
  const url = R.area(slug);
  const p = isArea(slug) ? areaGuide(slug) : areaHub(await getAllProperties());
  return withSeo({
    title: { absolute: p.title },
    description: p.description,
    alternates: alternates(url),
    openGraph: { type: "article", title: p.h1, description: p.description, url, siteName: "AZPO Estate", locale: OG_LOCALE[curLang()], images: [{ url: "/img/dest/antalya.webp" }] },
  }, await seoFor(url));
}

const crumbs = (last?: { name: string; href: string }) => [
  { name: tr("Главная", "Home"), href: R.home },
  ...(isEn() ? [] : [{ name: tr("Блог", "Blog"), href: blogPath() }, { name: tr("Гайды по районам", "Area guides"), href: blogPath("area-guides") }]),
  { name: tr("Районы Анталии", "Areas of Antalya"), href: R.areas },
  ...(last ? [last] : []),
];

const articleLd = (p: { h1: string; description: string }, url: string, about: string[]) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: p.h1,
  description: p.description,
  inLanguage: curLang(),
  mainEntityOfPage: absUrl(url),
  image: absUrl("/img/dest/antalya.webp"),
  datePublished: AREAS_CHECKED,
  dateModified: AREAS_CHECKED,
  about: about.map((name) => ({ "@type": "Place", name, address: { "@type": "PostalAddress", addressRegion: "Antalya", addressCountry: "TR" } })),
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
});

function Hero({ h1, lead, facts, children }: { h1: string; lead: string; facts?: [string, string][]; children?: ReactNode }) {
  return (
    <section className="px-2 sm:px-4">
      <div className={`mx-auto grid max-w-[1600px] gap-2 ${children ? "lg:grid-cols-[1.25fr_1fr]" : ""}`}>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:p-14">
          <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 end-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
          <h1 className="max-w-4xl text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{h1}</h1>
          <p className="mt-4 max-w-3xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{lead}</p>
          {facts && (
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-3">
              {facts.map(([l, v]) => (
                <div key={l} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-[13px] leading-snug text-white/70 sm:text-sm">{l}</dt>
                  <dd className="text-lg font-bold leading-tight tracking-tight tabular-nums sm:text-xl">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

/** Lara and Altıntaş have no page of their own in the catalogue: the link says which municipality it opens. */
const catalogLabel = (a: AreaData, live: AreaLive) =>
  !live.whole ? tr("Объекты в Анталии", "Property in Antalya")
  : a.quarter ? tr(`Все объекты ${geoIn(a.place.city, a.place.district)}: ${live.whole}`, `All ${objects(live.whole)} ${geoIn(a.place.city, a.place.district)}`, { fa: `همهٔ ${objects(live.whole)} ${geoIn(a.place.city, a.place.district)}`, de: `Alle ${objects(live.whole)} ${geoIn(a.place.city, a.place.district)}` })
  : tr(`Объекты в каталоге: ${live.whole}`, `${objects(live.whole)} in the catalogue`, { fa: `${objects(live.whole)} در فهرست`, de: `${objects(live.whole)} im Katalog` });

/* ───────────────────────── A guide to one district ───────────────────────── */

export default async function AreaGuidePage({ slug }: { slug: AreaSlug }) {
  const a = areaData(slug);
  const g = areaGuide(slug);
  const name = areaName(a);
  const url = R.area(slug);
  const [all, seo] = await Promise.all([getAllProperties(), seoFor(url)]);
  const live = areaLive(all, a);
  const price = priceQuestion(a, live);
  const parts = sectionsOf(g.body);
  const picks = [...live.items].sort((p, q) => Number(q.images.length > 0) - Number(p.images.length > 0)).slice(0, 3).map((p) => toCard(p));
  const jumps: [string, string][] = [
    ...parts.map((s) => [s.id, s.h] as [string, string]),
    ...(live.layouts.length ? [["layouts", tr("Цены на квартиры", "Flat prices")] as [string, string]] : []),
    ["faq", tr("Вопросы", "Questions")],
  ];
  const facts: [string, string][] = [
    [tr("море", "the sea"), seaOf(a)],
    [tr("до старого города", "to the old town"), a.centre.km ? wayOf(a.centre) : tr("вы в центре", "you are in it")],
    [tr("до аэропорта", "to the airport"), wayOf(a.airport)],
    [tr("трамвай", "tram"), TRAM[a.tram]()],
    ...(live.m2 ? [[tr("средний м² в квартирах", "average m² in flats"), eur(live.m2)] as [string, string]] : live.from ? [[tr("цены в каталоге", "prices in the catalogue"), `${tr("от", "from")} ${priceOf(live.from)}`] as [string, string]] : []),
    ...(a.people ? [[slug === "altintas" ? tr("жителей в Аксу", "residents of Aksu") : tr("жителей", "residents"), `≈ ${num(Math.round(a.people / 1000))} ${tr("тыс.", "thousand")}`] as [string, string]] : []),
  ];

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd data={articleLd(g, url, [a.name[2]])} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]"><Breadcrumbs items={crumbs({ name, href: url })} /></div>
      <Hero h1={seo?.h1 ?? g.h1} lead={seo?.intro ?? g.lead} facts={facts}>
        <div className="relative min-h-[260px] overflow-hidden rounded-[32px] sm:min-h-[340px] sm:rounded-[40px]">
          <AreaView a={a} className="absolute inset-0 h-full w-full" />
          <Osm />
        </div>
      </Hero>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <AreaNav current={slug} />

        <section aria-label={tr("Кому подойдёт и что учесть", "Who it suits and what to consider")} className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2">
          <div className={`p-6 sm:p-8 ${card}`}>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Кому подойдёт", "Who it suits")}</h2>
            <ul className="mt-4 grid gap-3 leading-snug text-ink/85">
              {g.fits.map((t) => <li key={t} className="flex gap-3"><Check className="mt-0.5 shrink-0" /><span className="text-pretty">{t}</span></li>)}
            </ul>
          </div>
          <div className={`p-6 sm:p-8 ${card}`}>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Что учесть", "What to consider")}</h2>
            <ul className="mt-4 grid gap-3 leading-snug text-ink/85">
              {g.mind.map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fff0d6] text-xs font-bold text-[#8a5a00]">!</span>
                  <span className="text-pretty">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="mt-6 lg:hidden"><PageJumps items={jumps} /></div>

        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4"><TextParts parts={parts} /></div>
          <aside className="grid gap-4 lg:sticky lg:top-28">
            <nav aria-label={tr("На этой странице", "On this page")} className="hidden rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8 lg:block">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-ink">{tr("На этой странице", "On this page")}</p>
              <ul className="mt-3 grid gap-2.5 text-[15px] leading-snug">
                {jumps.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-ink transition-colors hover:text-brand-500">{label}</a></li>)}
              </ul>
            </nav>
            <div className="relative isolate overflow-hidden rounded-[28px] bg-brand-700 p-6 text-white">
              <div aria-hidden className="absolute -end-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
              <p className="text-lg font-bold leading-snug">{tr(`Покажем квартиры ${areaIn(a)}`, `We will show you homes ${areaIn(a)}`, { fa: `آپارتمان‌های ${areaIn(a)} را به شما نشان می‌دهیم`, de: `Wir zeigen Ihnen Wohnungen ${areaIn(a)}` })}</p>
              <p className="mt-2 text-pretty text-[15px] leading-relaxed text-white/80">{tr("Напишите бюджет и что для вас важно. Специалист AZPO пришлёт подборку и ответит на вопросы о районе.", "Tell us your budget and what matters to you. An AZPO specialist will send a selection and answer questions about the area.")}</p>
              <div className="mt-4 grid gap-2">
                <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />Telegram</a>
              </div>
            </div>
          </aside>
        </div>

        {live.layouts.length > 0 && <LayoutPrices title={tr(`Цены на квартиры ${areaIn(a)}`, `Flat prices ${areaIn(a)}`, { fa: `قیمت آپارتمان ${areaIn(a)}`, de: `Wohnungspreise ${areaIn(a)}` })} rows={live.layouts} />}

        {picks.length > 0 && (
          <section aria-labelledby="here-h" className="mt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="here-h" className={h2}>{tr(`Что продаётся ${areaIn(a)}`, `For sale ${areaIn(a)}`, { fa: `املاک برای فروش ${areaIn(a)}`, de: `Zum Verkauf ${areaIn(a)}` })}</h2>
              <Link href={live.href} className="btn btn-ghost">{catalogLabel(a, live)} <Arrow /></Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{picks.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
          </section>
        )}

        <Faq items={[...g.faq, ...(price ? [price] : [])]} title={tr(`Вопросы о районе ${name}`, `Questions about ${name}`, { fa: `سؤالات متداول دربارهٔ ${name}`, de: `Fragen zu ${name}` })} />
        <AskForm title={tr(`Подберём жильё ${areaIn(a)}`, `We will find you a home ${areaIn(a)}`, { fa: `${areaIn(a)} خانهٔ مناسب شما را پیدا می‌کنیم`, de: `Wir finden eine Immobilie ${areaIn(a)} für Sie` })} context={`${tr("Гид по району", "Area guide")}: ${name}`} />
        <Checked sources={g.sources} />
      </div>
    </div>
  );
}

/* ───────────────────────── All districts together ───────────────────────── */

export async function AreasPage() {
  const url = R.areas;
  const [all, seo] = await Promise.all([getAllProperties(), seoFor(url)]);
  const h = areaHub(all);
  const parts = sectionsOf(h.body);
  const lives = AREAS.map((a) => ({ a, live: areaLive(all, a), short: areaGuide(a.slug).short }));
  const mapRows = lives.map(({ a, live, short }) => ({
    slug: a.slug, name: areaName(a), short, shapes: a.shapes, around: a.around, label: a.label, line: a.line,
    facts: [
      [tr("Море", "The sea"), seaOf(a)],
      [tr("До старого города", "To the old town"), a.centre.km ? wayOf(a.centre) : tr("вы в центре", "you are in it")],
      [tr("До аэропорта", "To the airport"), wayOf(a.airport)],
      [tr("Трамвай", "Tram"), TRAM[a.tram]()],
      ...(live.m2 ? [[tr("Средний м² в квартирах", "Average m² in flats"), eur(live.m2)]] : []),
      ...(live.from ? [[tr("Цены", "Prices"), `${tr("от", "from")} ${formatPrice(live.from.price, live.from.currency)}`]] : []),
    ] as [string, string][],
    guide: R.area(a.slug), catalog: live.href, count: catalogLabel(a, live),
  }));
  const rows: AreaRow[] = lives.map(({ a, live }) => ({
    slug: a.slug, name: areaName(a), guide: R.area(a.slug), catalog: live.href, sea: a.sea, beach: a.beach, centre: a.centre.km, airport: a.airport.km, tram: a.tram,
    m2: live.m2, count: live.n, from: live.from ? { price: live.from.price, currency: live.from.currency, eur: live.from.priceEur ?? 0 } : null,
    houses: live.n > 0 && live.items.filter((p) => p.types.some((x) => FLATS.includes(x))).length / live.n < 0.6,
  }));
  const jumps: [string, string][] = [
    ["choose", tr("Как выбрать", "How to choose")], ["compare", tr("Таблица", "Table")],
    ...parts.map((s) => [s.id, s.h] as [string, string]), ["faq", tr("Вопросы", "Questions")],
  ];

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd data={articleLd(h, url, AREAS.map((a) => a.name[2]))} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]"><Breadcrumbs items={crumbs()} /></div>
      <Hero h1={seo?.h1 ?? h.h1} lead={seo?.intro ?? h.lead} />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <section aria-label={tr("Районы на карте", "Areas on the map")} className="mt-6"><AreaMap rows={mapRows} /></section>
        <div className="mt-6"><PageJumps items={jumps} /></div>

        <section id="choose" aria-labelledby="choose-h" className="scroll-mt-28 pt-12 sm:pt-16">
          <h2 id="choose-h" className={h2}>{tr("Какой район вам подойдёт", "Which area suits you")}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {h.picks.map((p) => (
              <li key={p.h} className="flex flex-col rounded-[24px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[28px] sm:p-6">
                <h3 className="text-lg font-bold leading-snug text-ink">{p.h}</h3>
                <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/75">{p.p}</p>
                <p className="mt-auto flex flex-wrap gap-2 pt-4">
                  {p.to.map((s) => <Link key={s} href={R.area(s)} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-4 py-2.5 text-[15px] font-bold text-brand-500 transition-colors hover:bg-brand-500 hover:text-white">{areaName(areaData(s))} <ArrowDot size={14} /></Link>)}
                </p>
              </li>
            ))}
            <li className="flex flex-col rounded-[24px] bg-brand-500 p-5 text-white sm:rounded-[28px] sm:p-6">
              <h3 className="text-lg font-bold leading-snug">{tr("Не можете выбрать?", "Can't decide?")}</h3>
              <p className="mt-2 text-pretty text-[15px] leading-relaxed text-white/85">{tr("Покажем два или три района за один день и сравним их на месте.", "We will show you two or three areas in one day so you can compare them on the spot.")}</p>
              <p className="mt-auto pt-4"><a href="#lead" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[15px] font-bold text-brand-500 transition-colors hover:bg-sand">{tr("Написать нам", "Write to us")} <ArrowDot size={14} /></a></p>
            </li>
          </ul>
        </section>

        <section id="compare" aria-labelledby="compare-h" className="scroll-mt-28 pt-12 sm:pt-16">
          <h2 id="compare-h" className={`mb-6 ${h2}`}>{tr("Сравнение районов Анталии", "Areas of Antalya compared")}</h2>
          <AreaCompare rows={rows} note={tr(
            "Цена м² средняя по готовым квартирам каталога AZPO, прочерк значит, что их пока мало. Муратпаша посчитана без Лары: у Лары своя строка. Расстояния указаны на машине от центра района.",
            "The price per m² is the average for ready flats in the AZPO catalogue; a dash means there are too few of them. Muratpaşa is counted without Lara, which has its own row. Distances are by car from the centre of the area.",
          )} />
          <PriceTeaser slug="antalya" />
        </section>

        <div className="mt-12 grid gap-3 sm:mt-16 sm:gap-4 lg:grid-cols-2 lg:items-start"><TextParts parts={parts} /></div>

        <Faq items={h.faq} title={tr("Вопросы о районах Анталии", "Questions about the areas of Antalya")} />
        <AskForm title={tr("Поможем выбрать район и квартиру", "We will help you choose the area and the flat")} context={tr("Районы Анталии", "Areas of Antalya")} />
        <Checked sources={h.sources} />
      </div>
    </div>
  );
}

/* ───────────────────────── Links from other pages ───────────────────────── */

/** On a page of the catalogue: the guide to this district (or, for the whole city, the map of the districts). */
export function AreaTeaser({ a }: { a: AreaData }) {
  const g = areaGuide(a.slug);
  const more = AREAS.filter((x) => x.quarter === "lara" && x.place.district === a.place.district && x.slug !== a.slug);
  return (
    <section aria-label={tr("Гид по району", "Area guide")} className={`group relative mt-16 grid overflow-hidden sm:grid-cols-[minmax(0,2fr)_3fr] ${card} sm:!rounded-[40px]`}>
      <div className="relative aspect-[16/9] overflow-hidden sm:aspect-auto sm:min-h-[260px]"><AreaView a={a} className="absolute inset-0 h-full w-full" /></div>
      <div className="flex flex-col justify-center p-6 sm:p-10">
        <h2 className="text-balance text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
          <Link href={R.area(a.slug)} className="after:absolute after:inset-0 group-hover:text-brand-500">{g.h1}</Link>
        </h2>
        <p className="mt-3 max-w-xl text-pretty leading-relaxed text-ink/75">{g.short}</p>
        <p className="mt-5 text-[15px] font-bold text-brand-500">{tr("Кварталы, пляж, дорога, плюсы и минусы →", "Neighbourhoods, beach, transport, pros and cons →")}</p>
        <p className="relative z-10 mt-4 flex w-fit flex-wrap gap-2 text-sm font-bold">
          {more.map((x) => <Link key={x.slug} href={R.area(x.slug)} className="rounded-full bg-sand px-4 py-2.5 text-ink transition-colors hover:bg-brand-500 hover:text-white">{tr(`Гид: ${areaName(x)}`, `Guide: ${areaName(x)}`, { fa: `راهنمای ${areaName(x)}`, de: `Ratgeber: ${areaName(x)}` })}</Link>)}
          <Link href={R.areas} className="rounded-full bg-sand px-4 py-2.5 text-ink transition-colors hover:bg-brand-500 hover:text-white">{tr("Все районы на карте", "All areas on the map")}</Link>
        </p>
      </div>
    </section>
  );
}

/** In the list of area guides: Antalya as one block with links to all its pages. */
export function AreasBanner() {
  return (
    <section aria-labelledby="antalya-h" className={`mb-14 grid overflow-hidden lg:grid-cols-[1.1fr_1fr] ${card} sm:!rounded-[40px]`}>
      <div className="order-2 p-6 sm:p-10 lg:order-1">
        <h2 id="antalya-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl"><Link href={R.areas} className="transition-colors hover:text-brand-500">{tr("Районы Анталии на карте", "Areas of Antalya on the map")}</Link></h2>
        <p className="mt-3 max-w-xl text-pretty leading-relaxed text-ink/75">{tr("Где море и песок, где трамвай и аэропорт рядом и сколько стоит метр. Восемь гидов и таблица сравнения.", "Where the sea and the sand are, where the tram and the airport are close and what a square metre costs. Eight guides and a comparison table.")}</p>
        <ul className="mt-5 flex flex-wrap gap-2 text-[15px] font-bold">
          {AREAS.map((a) => <li key={a.slug}><Link href={R.area(a.slug)} className="inline-block rounded-full bg-sand px-4 py-2.5 text-ink transition-colors hover:bg-brand-500 hover:text-white">{areaName(a)}</Link></li>)}
        </ul>
        <Link href={R.areas} className="btn btn-primary mt-6">{tr("Сравнить районы", "Compare the areas")} <Arrow /></Link>
      </div>
      <Link href={R.areas} aria-label={tr("Районы Анталии на карте", "Areas of Antalya on the map")} className="relative order-1 min-h-[220px] overflow-hidden lg:order-2">
        <MapArt viewBox="120 90 640 420" title={tr("Карта районов Анталии", "Map of the areas of Antalya")} className="absolute inset-0 h-full w-full" slice marks={<MapPlane size={20} />}>
          {AREAS.filter((a) => !a.quarter).map((a) => a.shapes.map((s) => <path key={s} d={AREA_SHAPES[s]} className="fill-brand-500/75 stroke-white" strokeWidth="2.5" strokeLinejoin="round" />))}
        </MapArt>
      </Link>
    </section>
  );
}

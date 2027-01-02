// Pages of /prices/: what a home costs in Turkey, in Alanya and in Antalya, counted from the catalogue,
// with a short review of the market from official statistics.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { getAllProperties, type Property } from "@/lib/api";
import { geoIndex, listingPath, select } from "@/lib/catalog";
import { topExclusives } from "@/lib/exclusive";
import { getRubRates } from "@/lib/fx";
import { cityName, districtName } from "@/lib/geo";
import { perEur } from "@/lib/guide";
import { OG_LOCALE, alternates } from "@/lib/i18n";
import { comma, curLang, isEn, tr, dayLocale, locale } from "@/lib/lang";
import { Markdown, headingId, parseBlocks, plainText } from "@/lib/markdown";
import { cardPath, objectName } from "@/lib/paths";
import { PRICE_CITIES, budgetData, districtRows, priceCtx, pricePage, type Cell, type PlaceRow, type PriceCity, type PriceCtx, type PriceSlug, type SeaRow } from "@/lib/prices";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR, MARKET_CHECKED, marketSources } from "@/lib/prices/market";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import BudgetFinder, { type BudgetRates } from "./BudgetFinder";
import Collapsible from "./Collapsible";
import ForeignSales from "./ForeignSales";
import LeadForm from "./LeadForm";
import Price from "./Price";
import PriceBars, { type BarGroup } from "./PriceBars";
import { Art, type ArtName } from "./art";
import { Breadcrumbs, Faq, InfoTable, RulesSources } from "./catalog-blocks";
import { PageJumps, RubPrices } from "./city-page";
import { Arrow, ArrowDot } from "./ui";
import { withCur } from "@/lib/format";

const FOLD_HEIGHT = 290;
const FOLD_CHARS = 1000;
/** Tenge for one euro on 28.12.2026, for when today's rate can't be loaded (the others are in lib/guide/costs). */
const KZT_FALLBACK = 491;
const card = "rounded-[28px] bg-white ring-1 ring-brand-500/8 sm:rounded-[32px]";
const h2 = "text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl";
const day = (d: string) => new Date(d).toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/ г\.$/, " года");

const sectionsOf = (body: string) =>
  body.trim().split(/^## /m).filter((s) => s.trim()).map((s) => {
    const [h, ...rest] = s.split("\n");
    const md = rest.join("\n").trim();
    return { h: h.trim(), id: headingId(h), md, long: plainText(md).length > FOLD_CHARS };
  });

const eur = (n: number | null) => (n ? <Price value={n} currency="EUR" approx /> : "—");
const cell = (c: Cell | null) => (c ? <>{c.from && tr("от ", "from ")}<Price value={c.eur} currency="EUR" approx /></> : "—");
const listed = (p: Property | null) => (p ? <Price value={p.price} currency={p.currency} /> : "—");
const link = "text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors hover:decoration-brand-500";

export async function pricesMetadata(slug: PriceSlug): Promise<Metadata> {
  const all = await getAllProperties();
  const { rates } = await perEur();
  const p = pricePage(priceCtx(all, slug, geoIndex(all), rates, null));
  const url = R.pricesCity(slug);
  return withSeo({
    title: { absolute: p.title },
    description: p.description,
    alternates: alternates(url),
    openGraph: { type: "article", title: p.h1, description: p.description, url, siteName: "AZPO Estate", locale: OG_LOCALE[curLang()], images: [{ url: `/img/dest/${slug || "antalya"}.webp` }] },
  }, await seoFor(url));
}

/** Links between the pages: the whole country and its cities. */
function PriceNav({ slug }: { slug: PriceSlug }) {
  const item = "flex items-center rounded-full bg-white px-4 py-2.5 text-[15px] font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] hover:text-brand-500 hover:ring-brand-500/40 aria-[current=page]:bg-brand-500 aria-[current=page]:text-white";
  const pages: [string, string, boolean][] = [
    [R.prices, tr("Вся Турция", "All of Turkey"), slug === ""],
    ...PRICE_CITIES.map((c) => [R.pricesCity(c), cityName(c), slug === c] as [string, string, boolean]),
    [`${listingPath({ city: "mersin" })}#layouts`, cityName("mersin"), false],
  ];
  return (
    <nav aria-label={tr("Цены по городам", "Prices by city")} className="mt-5">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        {pages.map(([href, label, current]) => <li key={href} className="shrink-0"><Link href={href} aria-current={current ? "page" : undefined} className={item}>{label}</Link></li>)}
      </ul>
    </nav>
  );
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 pt-12 sm:pt-16">
      <h2 id={`${id}-h`} className={h2}>{title}</h2>
      {lead && <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-ink/75">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** What a flat of each size and a house cost: in both cities, or in this one with the price of a metre. */
function SizeCards({ c }: { c: PriceCtx }) {
  const sizes: { beds: 1 | 2 | 3; art: ArtName; d: string }[] = [
    { beds: 1, art: "flat", d: tr("спальня и гостиная с кухней", "a bedroom and a living room with a kitchen") },
    { beds: 2, art: "flat", d: tr("две спальни и гостиная", "two bedrooms and a living room") },
    { beds: 3, art: "flat", d: tr("три спальни и гостиная", "three bedrooms and a living room") },
  ];
  const cities = PRICE_CITIES.map((k) => c.city[k]);
  const key = { 1: "one", 2: "two", 3: "three" } as const;
  const rows = (beds: 1 | 2 | 3): [string, ReactNode][] => {
    if (!c.slug) return cities.map((r) => [r.name, cell(r[key[beds]])]);
    const r = c.layouts.find((x) => x.layout === `${beds}+1`);
    return [
      [tr("обычно", "usually"), eur(r?.median ?? null)],
      [tr("самая доступная", "the most affordable"), listed(r?.from ?? null)],
      [tr("за м²", "per m²"), eur(r?.avgM2 ?? null)],
    ];
  };
  const houses: [string, ReactNode][] = c.slug
    ? [[tr("обычно", "usually"), eur(c.houses?.middle ?? null)], [tr("самая доступная", "the most affordable"), listed(c.houses?.from ?? null)], [tr("в каталоге", "in the catalogue"), c.houses?.n ?? 0]]
    : cities.map((r) => [r.name, eur(r.house)]);
  const tile = (t: string, d: string, art: ArtName, list: [string, ReactNode][], href: string, label: string) => (
    <li key={t} className={`flex flex-col p-5 sm:p-6 ${card}`}>
      <div className="flex items-center gap-3">
        <Art name={art} className="h-12 w-12 shrink-0" />
        <div>
          <h3 className="text-2xl font-bold leading-none tracking-tight text-ink">{t}</h3>
          <p className="mt-1.5 text-[13px] leading-snug text-ink/70">{d}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line border-t border-line text-[15px]">
        {list.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-3 py-2.5"><dt className="text-ink/75">{k}</dt><dd className="whitespace-nowrap font-bold tabular-nums text-ink">{v}</dd></div>)}
      </dl>
      <p className="mt-auto pt-3"><Link href={href} className={`text-[15px] font-bold ${link}`}>{label}</Link></p>
    </li>
  );
  const place = { city: c.slug || undefined, deal: "sale" as const };
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {sizes.map((s) => tile(`${s.beds}+1`, `${s.d}${c.sizes[s.beds] ? tr(`, около ${c.sizes[s.beds]}\u00a0м²`, `, about ${c.sizes[s.beds]}\u00a0m²`, { fa: `، حدود ${c.sizes[s.beds]} متر مربع`, de: `, etwa ${c.sizes[s.beds]}\u00a0m²` }) : ""}`, s.art, rows(s.beds), listingPath({ ...place, type: "apartments", feature: s.beds === 1 ? "1-bedroom" : `${s.beds}-bedrooms` }), tr(`Квартиры ${s.beds}+1`, `${s.beds}+1 flats`, { fa: `آپارتمان ${s.beds}+1`, de: `Wohnungen ${s.beds}+1` })))}
      {tile(tr("Дом, вилла", "House, villa"), tr("отдельный дом, чаще с участком", "a detached house, often with a plot"), "villa", houses, listingPath({ ...place, type: "villas" }), tr("Дома и виллы", "Houses and villas"))}
    </ul>
  );
}

const stepName = (rows: SeaRow[], i: number) => {
  const n = (v: number) => (v / 1000).toLocaleString(locale());
  if (i === 0) return tr("до 500\u00a0м", "within 500\u00a0m");
  if (rows[i].to === null) return tr(`дальше ${n(rows[i - 1].to!)}\u00a0км`, `over ${n(rows[i - 1].to!)}\u00a0km`, { fa: `بیش از ${n(rows[i - 1].to!)} کیلومتر`, de: `über ${n(rows[i - 1].to!)}\u00a0km` });
  return rows[i - 1].to! < 1000 ? tr("500\u00a0м – 1\u00a0км", "500\u00a0m – 1\u00a0km") : tr(`${n(rows[i - 1].to!)}–${n(rows[i].to!)} км`, `${n(rows[i - 1].to!)}–${n(rows[i].to!)} km`, { fa: `${n(rows[i - 1].to!)} تا ${n(rows[i].to!)} کیلومتر`, de: `${n(rows[i - 1].to!)}–${n(rows[i].to!)}\u00a0km` });
};

/** The price of a metre going down with every step from the beach. */
function SeaSteps({ rows, title, max }: { rows: SeaRow[]; title: string; max: number }) {
  const [near, far] = [rows[0].m2, rows[rows.length - 1].m2];
  const times = (near / far).toLocaleString(locale(), { maximumFractionDigits: 1 });
  const share = Math.round((near / far - 1) * 100);
  const gap = share < 10 ? null : near / far >= 1.9
    ? tr(`У моря метр в ${times} раза дороже, чем вдали`, `By the sea a metre costs ${times} times as much as far from it`, { fa: `قیمت هر متر مربع در کنار دریا ${times} برابر مناطق دور از دریاست`, de: `Am Meer kostet der Quadratmeter ${times}-mal so viel wie weit davon entfernt` })
    : tr(`У моря метр на ${share}% дороже, чем вдали`, `By the sea a metre costs ${share}% more than far from it`, { fa: `قیمت هر متر مربع در کنار دریا ${share} درصد بیشتر از مناطق دور از دریاست`, de: `Am Meer kostet der Quadratmeter ${share}\u00a0% mehr als weit davon entfernt` });
  return (
    <figure className={`reveal flex flex-col overflow-hidden ${card}`}>
      <figcaption className="px-5 pt-5 text-lg font-bold text-ink sm:px-7 sm:pt-7 sm:text-xl">{title}{gap && <span className="mt-1 block text-[15px] font-normal leading-snug text-ink/75">{gap}</span>}</figcaption>
      <div className="relative mt-9 flex items-end gap-1.5 ps-[13%] pe-4 sm:gap-3 sm:pe-7">
        <svg aria-hidden viewBox="0 0 60 60" preserveAspectRatio="none" className="absolute bottom-0 start-0 h-14 w-[11%] text-sky"><path d="M0 12c10-10 20 8 30 0s20-6 30 2v46H0z" fill="currentColor" opacity=".45" /><path d="M0 26c10-9 20 8 30 1s20-6 30 1v32H0z" fill="currentColor" /></svg>
        {rows.map((r, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center">
            <span className="relative h-40 w-full max-w-36 sm:h-48">
              <b className="absolute left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-[12px] tabular-nums text-ink sm:text-[15px]" style={{ bottom: `${(r.m2 / max) * 100}%` }}><Price value={r.m2} currency="EUR" approx /></b>
              <span aria-hidden className="draw-y absolute inset-x-0 bottom-0 rounded-t-[4px] bg-brand-500" style={{ height: `${(r.m2 / max) * 100}%`, ["--g" as string]: `${150 + i * 110}ms` }} />
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden className="h-1.5 bg-[linear-gradient(90deg,var(--color-sky)_12%,#ecd9ae_12%)]" />
      <ol className="flex gap-1.5 pb-5 ps-[13%] pe-4 pt-2.5 text-center text-[12px] leading-tight text-ink/75 sm:gap-3 sm:pb-7 sm:pe-7 sm:text-sm">
        {rows.map((_, i) => <li key={i} className="min-w-0 flex-1">{stepName(rows, i)}</li>)}
      </ol>
    </figure>
  );
}

function Market({ slug }: { slug: PriceSlug }) {
  const pct = (n: number) => `\u200e${n > 0 ? "+" : "−"}${Math.abs(n).toLocaleString(locale())}${tr("%", "%")}`;
  const share = Math.round((FOREIGN_PART.now.alanya / FOREIGN_PART.now.turkey) * 100);
  const facts: [string, string, string][] = [
    [pct(INDEX_YEAR.turkey), tr("в лирах", "in lira"), tr("На столько за год подорожало жильё по индексу Центрального банка.", "How much homes grew in price over the year by the Central Bank's index.")],
    [`≈ ${pct(INDEX_YEAR_EUR)}`, tr("в евро", "in euros"), tr(`Евро за тот же год вырос к лире на ${pct(EURO_YEAR).slice(1)}, поэтому для покупателя с евро рост небольшой.`, `The euro grew ${pct(EURO_YEAR).slice(1)} against the lira in the same year, so for a buyer with euros the growth is small.`, { fa: `یورو در همان سال ${pct(EURO_YEAR).slice(1)} نسبت به لیر گران شد؛ به همین دلیل رشد قیمت برای خریداری که یورو دارد اندک است.`, de: `Der Euro stieg im selben Jahr um ${pct(EURO_YEAR).slice(1)} gegenüber der Lira, für Käufer mit Euro ist der Anstieg also gering.` })],
    [pct(INDEX_YEAR.real), tr("с учётом инфляции", "after inflation"), tr("Остальные цены в стране росли быстрее жилья. Отсюда новости о том, что недвижимость дешевеет.", "Other prices in the country grew faster than homes. That is where the news about falling property comes from.")],
  ];
  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[28px] bg-brand-700 p-6 text-white sm:rounded-[32px] sm:p-8">
        <div aria-hidden className="absolute -end-24 -top-24 -z-10 h-64 w-64 rounded-full bg-sky/25 blur-3xl" />
        <h3 className="text-lg font-bold leading-snug sm:text-xl">{tr("Как изменились цены за год", "How prices changed over the year")}</h3>
        <dl className="mt-3 grid flex-1 divide-y divide-white/15">
          {facts.map(([v, l, d]) => (
            <div key={l} className="flex flex-col justify-center py-4">
              <dt className="flex flex-wrap items-baseline gap-x-3"><span className="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{v}</span><span className="text-[15px] font-bold text-white/85">{l}</span></dt>
              <dd className="mt-1.5 text-pretty text-[15px] leading-relaxed text-white/80">{d}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-white/15 pt-4 text-[13px] leading-snug text-white/65">{slug
          ? tr("Ноябрь 2026 года к ноябрю 2025 года. Регион Анталья, Бурдур и Ыспарта вырос так же, как вся страна.", "November 2026 against November 2025. The region of Antalya, Burdur and Isparta grew as much as the whole country.")
          : tr("Ноябрь 2026 года к ноябрю 2025 года.", "November 2026 against November 2025.")}</p>
      </div>
      <div className={`p-5 sm:p-8 ${card}`}>
        <ForeignSales start={slug || "turkey"} />
        <p className="mt-4 rounded-[18px] bg-sand p-4 text-pretty text-[15px] leading-relaxed text-ink/85">{tr(
          `Пик покупок пришёлся на 2022 год, с тех пор иностранцы покупают в три раза меньше. На Аланию приходится ${share}% всего жилья, которое иностранцы купили в Турции в ${FOREIGN_PART.year} году.`,
          `Purchases peaked in 2022, and since then foreigners have been buying three times less. Alanya accounts for ${share}% of all homes foreigners bought in Turkey in ${FOREIGN_PART.year}.`, { fa: `اوج خریدها در سال 2022 بود و از آن زمان خرید خارجی‌ها به یک‌سوم رسیده است. سهم آلانیا از کل خانه‌هایی که خارجی‌ها در سال ${FOREIGN_PART.year} در ترکیه خریدند، ${share} درصد است.`, de: `Der Höhepunkt war 2022, seitdem kaufen Ausländer nur noch ein Drittel davon. Auf Alanya entfallen ${share}\u00a0% aller Immobilien, die Ausländer ${FOREIGN_PART.year} in der Türkei gekauft haben.` },
        )}</p>
      </div>
    </div>
  );
}

/** Objects AZPO sells by a contract with the owner, or its own. A quiet card of its own, only while there are such objects. */
function Exclusives({ items, href }: { items: Property[]; href: string }) {
  const saving = items.some((p) => p.saving);
  const pros: [string, string][] = [
    [tr("Цена от хозяина", "The owner's price"), tr("Её называет собственник, и посредники её не меняют.", "The owner sets it, and middlemen do not change it.")],
    [tr("Торг напрямую", "Direct bargaining"), tr("На ваше предложение отвечает сам собственник.", "The owner answers your offer personally.")],
    [tr("Проверка до задатка", "Checked before the deposit"), tr("ТАПУ, долги и обременения смотрим заранее.", "We look at the title deed, debts and encumbrances in advance.")],
    ...(saving ? [[tr("Сравнение с рынком", "Compared with the market"), tr("Видно, сколько просят за похожие квартиры в том же комплексе.", "You see what others ask for similar homes in the same complex.")] as [string, string]] : []),
  ];
  const top = topExclusives(items);
  return (
    <section id="owner" aria-labelledby="owner-h" className={`mt-12 grid scroll-mt-28 grid-cols-1 gap-6 p-5 sm:mt-16 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12 ${card}`}>
      <div>
        <h2 id="owner-h" className="text-balance text-xl font-bold leading-tight tracking-tight text-ink sm:text-2xl">{tr("Эксклюзивы AZPO от\u00a0собственника", "AZPO exclusives from the\u00a0owner")}</h2>
        <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/75">{tr("Эти объекты продаёт только AZPO: по договору с хозяином или как владелец.", "Only AZPO sells these properties: under a contract with the owner or as the owner.")}</p>
        <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {pros.map(([h, d]) => (
            <li key={h} className="border-s-2 border-sky ps-3">
              <h3 className="text-[15px] font-bold leading-snug text-ink">{h}</h3>
              <p className="mt-0.5 text-pretty text-[14px] leading-snug text-slate-600">{d}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-w-0 flex-col">
        <ul className="divide-y divide-line">
          {top.map((p) => (
            <li key={p.id}>
              <Link href={cardPath(p)} className="group flex items-center gap-3 py-3 sm:gap-4">
                <span className="relative h-[76px] w-24 shrink-0 overflow-hidden rounded-[14px] bg-brand-100">
                  {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="96px" className="object-cover" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-ink transition-colors group-hover:text-brand-500">{objectName(p, { where: false })}</span>
                    <span className="block truncate text-[14px] text-slate-600">{[p.districtSlug ? districtName(p.districtSlug, p.district) : null, cityName(p.city)].filter(Boolean).join(comma(curLang()))}</span>
                  </span>
                  <span className="flex shrink-0 flex-wrap items-baseline gap-x-2 sm:block sm:text-end">
                    <b className="whitespace-nowrap tabular-nums text-ink">{listed(p)}</b>
                    {p.saving ? <span className="text-[13px] font-bold leading-snug text-permit sm:block">{tr("дешевле похожих на\u00a0", "below similar by\u00a0")}<Price value={p.saving} currency={p.currency} /></span> : null}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[15px] font-bold"><Link href={href} className={link}>{items.length > top.length ? tr(`Все эксклюзивы (${items.length})`, `All exclusives (${items.length})`, { fa: `همهٔ املاک انحصاری (${items.length})`, de: `Alle Exklusivobjekte (${items.length})` }) : tr("Подробнее об эксклюзивах", "More about exclusives")}</Link></p>
      </div>
    </section>
  );
}

function PlaceTable({ c }: { c: PriceCtx }) {
  const name = (r: PlaceRow) => <Link href={r.href} className={link}>{r.name}</Link>;
  return (
    <Collapsible folded height={430} more={c.slug ? tr(`Показать все районы (${c.places.length})`, `Show all ${c.places.length} districts`, { fa: `نمایش هر ${c.places.length} محله`, de: `Alle ${c.places.length} Stadtteile anzeigen` }) : tr(`Показать все города (${c.places.length})`, `Show all ${c.places.length} cities`, { fa: `نمایش هر ${c.places.length} شهر`, de: `Alle ${c.places.length} Städte anzeigen` })}>
      <InfoTable
        head={[c.slug ? tr("Район", "District") : tr("Город", "City"), tr("Цены от", "Prices from"), tr("Обычная 1+1", "Typical 1+1"), tr("Обычная 2+1", "Typical 2+1"), tr("м² в квартирах", "Flats, per m²"), tr("Дом, вилла", "House, villa"), tr("Объектов", "Listings")]}
        rows={c.places.map((r) => [name(r), listed(r.from), cell(r.one), cell(r.two), eur(r.m2), r.house && r.houses ? <Link key="h" href={r.houses} className={link}>{eur(r.house)}</Link> : "—", r.n])}
        note={tr("«От» рядом с планировкой: там продаются комплексы застройщиков, и это обычная цена их самой маленькой квартиры. Прочерк значит, что предложений пока мало для подсчёта.", "“From” next to a layout: developers' complexes are sold there, and this is the usual price of their smallest flat. A dash means there are too few offers to count.")}
      />
    </Collapsible>
  );
}

export default async function PricesPage({ slug }: { slug: PriceSlug }) {
  const url = R.pricesCity(slug);
  const [all, seo, { rates }, rub] = await Promise.all([getAllProperties(), seoFor(url), perEur(), getRubRates()]);
  const geo = geoIndex(all);
  const c = priceCtx(all, slug, geo, rates, rub);
  const exclusive = { deal: "sale", feature: "exclusive", city: slug || undefined } as const;
  const exclusives = select(all, exclusive);
  const p = pricePage(c);
  const budget = budgetData(all, slug, geo);
  const parts = sectionsOf(p.body);
  const inCity = c.in.replace(" ", "\u00a0");
  // Two columns of about the same height.
  const half = Math.floor(parts.length / 2);
  const money: BudgetRates = { EUR: 1, USD: rates.USD, RUB: rates.RUB, TRY: rates.TRY, KZT: rub ? rub.EUR / rub.KZT : KZT_FALLBACK };
  const groups: BarGroup[] = (slug ? [slug] : PRICE_CITIES).map((k: PriceCity) => ({
    key: k, label: c.city[k].name, in: c.city[k].in,
    rows: (slug ? c.places : districtRows(all, k, geo)).map((r) => ({ key: r.key, name: r.name, href: r.href, m2: r.m2, one: r.one && !r.one.from ? r.one.eur : null, two: r.two && !r.two.from ? r.two.eur : null })),
    avg: { m2: c.city[k].m2, one: c.city[k].one?.eur ?? null, two: c.city[k].two?.eur ?? null },
  })).filter((g) => g.rows.some((r) => r.m2));
  const sea = (slug ? [slug] : [...PRICE_CITIES]).filter((k) => c.sea[k].length > 0);
  const seaMax = Math.max(...sea.flatMap((k) => c.sea[k].map((r) => r.m2)));
  const rubRows = [
    ...c.layouts.slice(0, 3).map((r) => ({ name: `Квартира ${r.layout}`, eur: r.median })),
    ...(c.houses ? [{ name: "Дом или вилла", eur: c.houses.middle }] : []),
  ];
  const facts: [ReactNode, string][] = [
    ...(c.median ? [[<>≈ <Money key="m" n={c.median} /></>, tr("обычная цена готовой квартиры", "the typical price of a ready flat")] as [ReactNode, string]] : []),
    ...(c.flats.avgM2 ? [[<>≈ <Money key="a" n={c.flats.avgM2} /></>, tr("средняя цена квадратного метра", "the average price per square metre")] as [ReactNode, string]] : []),
    ...(c.range ? [[<><Money key="r" n={c.range[0]} to={c.range[1]} /></>, tr("столько стоят восемь квартир из десяти", "what eight flats out of ten cost")] as [ReactNode, string]] : []),
  ];
  const jumps: [string, string][] = [
    ["budget", tr("Подбор по бюджету", "What my budget buys")],
    ["sizes", tr("1+1, 2+1, виллы", "1+1, 2+1, villas")],
    ...(slug ? [] : [["cities", tr("По городам", "By city")] as [string, string]]),
    ...(groups.length ? [["areas", tr("По районам", "By district")] as [string, string]] : []),
    ...(sea.length ? [["sea", tr("У моря", "By the sea")] as [string, string]] : []),
    ...(curLang() === "ru" && rub && rubRows.length ? [["rub", "В рублях и тенге"] as [string, string]] : []),
    ...(exclusives.length ? [["owner", tr("От собственника", "From the owner")] as [string, string]] : []),
    ["market", tr("Обзор рынка", "Market review")],
    ["faq", tr("Вопросы", "Questions")],
  ];
  const links: [string, string][] = [
    [tr("Посчитать расходы на покупку", "Count the cost of buying"), `${R.guidePage("costs")}#calc`],
    [slug ? tr(`Все объекты ${inCity}`, `All property ${inCity}`, { fa: `همهٔ املاک ${inCity}`, de: `Alle Immobilien ${inCity}` }) : tr("Весь каталог", "The whole catalogue"), listingPath({ city: slug || undefined })],
    [tr("Районы Анталии на карте", "Areas of Antalya on the map"), R.areas],
    [tr("Как купить: по шагам", "How to buy, step by step"), R.guide],
  ];

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.h1,
          description: p.description,
          inLanguage: curLang(),
          mainEntityOfPage: absUrl(url),
          image: absUrl(`/img/dest/${slug || "antalya"}.webp`),
          datePublished: MARKET_CHECKED,
          // The prices are counted anew from the catalogue every day.
          dateModified: new Date().toISOString().slice(0, 10),
          author: { "@id": `${SITE_URL}/#organization` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Цены на недвижимость", "Property prices"), href: R.prices }, ...(slug ? [{ name: cityName(slug), href: url }] : [])]} />
      </div>

      <section className="px-2 sm:px-4">
        <div className="relative isolate mx-auto grid max-w-[1600px] gap-8 overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-14 lg:p-14">
          <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 end-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
          <div>
            <h1 className="text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{seo?.h1 ?? p.h1}</h1>
            <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{seo?.intro ?? p.lead}</p>
          </div>
          {facts.length > 0 && (
            <dl className="grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3 lg:grid-cols-1 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
              {facts.map(([v, l]) => (
                <div key={l} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-[13px] leading-snug text-white/70 sm:text-sm">{l}</dt>
                  <dd className="whitespace-nowrap text-2xl font-bold leading-tight tracking-tight tabular-nums sm:text-[1.7rem]">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <PriceNav slug={slug} />
        <div className="mt-6">
          <BudgetFinder title={tr(`Что можно купить ${inCity} на ваш бюджет`, `What your budget buys ${inCity}`, { fa: `با بودجهٔ شما ${inCity} چه ملکی می‌توان خرید؟`, de: `Was Sie für Ihr Budget ${inCity} bekommen` })} {...budget} perEur={money} placeWord={slug ? "district" : "city"} />
        </div>
        <div className="mt-8"><PageJumps items={jumps} /></div>

        <Section id="sizes" title={tr(`Сколько стоят квартиры и дома ${inCity}`, `What flats and houses cost ${inCity}`, { fa: `قیمت آپارتمان و خانه ${inCity}`, de: `Was Wohnungen und Häuser ${inCity} kosten` })} lead={tr("Первая цифра в планировке — это спальни, вторая гостиная. Обычная цена — это середина ряда: половина предложений дешевле, половина дороже.", "The first number of a layout is the bedrooms, the second is the living room. The typical price is the middle of the range: half of the offers cost less, half cost more.")}>
          <SizeCards c={c} />
        </Section>

        {!slug && <Section id="cities" title={tr("Цены по городам Турции", "Prices by city")}><PlaceTable c={c} /></Section>}

        {groups.length > 0 && (
          <Section id="areas" title={slug ? tr(`Цены по районам ${slug === "alanya" ? "Алании" : "Анталии"}`, `Prices in ${cityName(slug)} by district`, { fa: `قیمت محله‌های ${cityName(slug)}`, de: `Preise in ${cityName(slug)} nach Stadtteil` }) : tr("Цены по районам Алании и Анталии", "Prices by district in Alanya and Antalya")} lead={tr("Районы стоят по порядку, от самых доступных. Нажмите на название, чтобы посмотреть район.", "The districts go in order, starting with the most affordable. Open a name to see the district.")}>
            <PriceBars groups={groups} />
            {slug && <div className="mt-4"><PlaceTable c={c} /></div>}
          </Section>
        )}

        {sea.length > 0 && (
          <Section id="sea" title={tr("Сколько стоит метр у моря", "What a square metre by the sea costs")} lead={tr("Обычная цена метра в готовых квартирах по расстоянию до пляжа, указанному в объявлениях.", "The typical price per m² of ready flats by the distance to the beach given in the listings.")}>
            <div className={`grid gap-3 sm:gap-4 ${sea.length > 1 ? "lg:grid-cols-2" : ""}`}>{sea.map((k) => <SeaSteps key={k} rows={c.sea[k]} title={cityName(k)} max={seaMax} />)}</div>
          </Section>
        )}

        {curLang() === "ru" && rub && rubRows.length > 0 && <RubPrices title={`Цены ${inCity} в рублях и тенге`} rows={rubRows} rates={rub} />}

        {exclusives.length > 0 && <Exclusives items={exclusives} href={listingPath(exclusive)} />}

        <Section id="market" title={tr("Обзор рынка недвижимости Турции", "The Turkish property market in brief")} lead={tr(`Последние официальные цифры: ноябрь 2026 года. Проверено ${day(MARKET_CHECKED)}, обновляем раз в квартал.`, `The latest official figures: November 2026. Checked on ${day(MARKET_CHECKED)}, updated every quarter.`, { fa: `آخرین آمار رسمی: نوامبر 2026. تاریخ بررسی: ${day(MARKET_CHECKED)}؛ هر سه ماه یک بار به‌روز می‌شود.`, de: `Die neuesten offiziellen Zahlen: November 2026. Geprüft am ${day(MARKET_CHECKED)}, jedes Quartal aktualisiert.` })}>
          <Market slug={slug} />
        </Section>

        <div className="mt-12 grid gap-3 sm:mt-16 sm:gap-4 lg:grid-cols-2">
          {[parts.slice(0, half), parts.slice(half)].map((col, k) => <div key={k} className="grid min-w-0 gap-3 sm:gap-4">{col.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className={`min-w-0 scroll-mt-28 p-5 sm:p-9 ${card}`}>
              <h2 id={`${s.id}-h`} className="mb-4 text-balance text-[1.35rem] font-bold leading-tight tracking-tight text-ink sm:text-[1.75rem]">{s.h}</h2>
              <Collapsible folded={s.long || s === parts[parts.length - 1]} height={col.length === 1 ? 520 : half === 1 ? 210 : FOLD_HEIGHT} more={tr("Читать полностью", "Read more")}>
                <div className="[&>div>*:first-child]:mt-0 [&>div>*:last-child]:mb-0"><Markdown blocks={parseBlocks(s.md)} stack /></div>
              </Collapsible>
            </section>
          ))}</div>)}
        </div>

        <Faq items={p.faq} title={tr(`Вопросы о ценах ${inCity}`, `Questions about prices ${inCity}`, { fa: `سؤالات متداول دربارهٔ قیمت ${inCity}`, de: `Fragen zu den Preisen ${inCity}` })} />

        <section className="pt-12">
          <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Полезные разделы", "Useful pages")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {links.map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="group flex h-full items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
                  {l}<ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="lead" className="scroll-mt-28 pt-12 sm:pt-16">
          <div className="mx-auto max-w-3xl rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-9">
            <h2 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr(`Подберём жильё ${inCity} под ваш бюджет`, `We will find you a home ${inCity} within your budget`, { fa: `${inCity} خانه‌ای متناسب با بودجهٔ شما پیدا می‌کنیم`, de: `Wir finden ${inCity} eine Immobilie, die zu Ihrem Budget passt` })}</h2>
            <p className="mb-6 mt-2 text-pretty text-ink/65">{tr("Оставьте телефон: специалист AZPO ответит в WhatsApp или Telegram и пришлёт варианты с ценами.", "Leave your phone number: an AZPO specialist will reply on WhatsApp or Telegram and send options with prices.")}</p>
            <LeadForm form="catalog" context={`${tr("Цены на недвижимость", "Property prices")}${slug ? `: ${cityName(slug)}` : ""}`} />
          </div>
        </section>

        <RulesSources sources={marketSources()} checked={day(MARKET_CHECKED)} kind="market" className="mt-10" />
      </div>
    </div>
  );
}

const Money = ({ n, to }: { n: number; to?: number }) => {
  const f = (v: number) => v.toLocaleString(locale());
  return <>{isEn() ? `€${f(n)}${to ? `–€${f(to)}` : ""}` : withCur(`${f(n)}${to ? `${curLang() === "fa" ? " تا " : "–"}${f(to)}` : ""}`)}</>;
};

/** On other pages: the way to the prices of this city (or of the whole country). */
export function PriceTeaser({ slug, className = "mt-6" }: { slug: PriceSlug; className?: string }) {
  return (
    <p className={className}>
      <Link href={R.pricesCity(slug)} className="btn btn-ghost bg-white">{slug
        ? tr(`Цены по районам и подбор по бюджету`, `Prices by district and what your budget buys`)
        : tr("Цены по городам и подбор по бюджету", "Prices by city and what your budget buys")} <Arrow /></Link>
    </p>
  );
}

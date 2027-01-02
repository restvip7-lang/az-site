import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import BudgetFinder from "@/components/BudgetFinder";
import Collapsible from "@/components/Collapsible";
import Fachwerk from "@/components/Fachwerk";
import GerHelp from "@/components/GerHelp";
import GerLead from "@/components/GerLead";
import { AskLink, AskStrip } from "@/components/AskForm";
import PropertyCard from "@/components/PropertyCard";
import type { ArtName } from "@/components/art";
import { Breadcrumbs, Faq, RulesSources } from "@/components/catalog-blocks";
import { PageJumps } from "@/components/city-page";
import { Awv, BothPassports, Departures, EurPrices, GerAirports, GerBuyers, GerFlightMap, Heirs, Metres, SunYear, TownSign, Versus, WordHouse, type EurRow } from "@/components/germany";
import { Papers, Route } from "@/components/infographic";
import { StayCards, TaxSides } from "@/components/country-blocks";
import { ArrowDot } from "@/components/ui";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { getAllProperties, toCard, type Property } from "@/lib/api";
import { geoIndex, listingPath } from "@/lib/catalog";
import { money, num, withCur } from "@/lib/format";
import { getRubRates } from "@/lib/fx";
import { GER_CHECKED, GER_M2, HEIR_FREE } from "@/lib/germany";
import { GER_CALL_HOURS } from "@/lib/germany/ask";
import { deText, type GerCtx, type GermanyText } from "@/lib/germany/de";
import { ruText } from "@/lib/germany/ru";
import { gerSources } from "@/lib/germany/sources";
import { KZT_FALLBACK } from "@/lib/kazakhstan";
import { glueAll, perEur } from "@/lib/guide";
import { AIDAT, CITIZENSHIP_USD, RESIDENCE_USD, roundEstimate } from "@/lib/guide/costs";
import { GER_LANGS, OG_LOCALE, alternates } from "@/lib/i18n";
import { curLang, dayLocale, setLang, tr } from "@/lib/lang";
import { PRICE_CITIES, budgetData, priceCtx, type PlaceRow } from "@/lib/prices";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { ALANYA, AYT, GZP, routePrice } from "@/lib/transfer-booking";

// In German, with a Russian copy. The numbers are in lib/germany/index.ts, the texts in de.ts and ru.ts; prices come from the catalogue.
export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

/** The budget the page opens with, the sum of the comparison and the top of the cards, euros. */
const START = 150_000;
const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";

/** Amounts, units and short words stay on one line with their number. */
function hold<T>(v: T): T {
  if (typeof v === "string") return v.replace(/(\d) (?=[€$₺%]|km|m²|ч|мин|Std|Min|Uhr)/g, "$1\u00a0").replace(/≈ (?=\d)/g, "≈\u00a0") as T;
  if (Array.isArray(v)) return v.map(hold) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, hold(x)])) as T;
  return v;
}
const text = (c: GerCtx): GermanyText => hold(glueAll(curLang() === "de" ? deText(c) : ruText(c)));
const checked = () => new Date(GER_CHECKED).toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/ г\.$/, " года");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  if (!GER_LANGS.includes(curLang())) return {};
  const t = text({ one: "", two: "", permit: "", citizen: "", aidat: "", heirFree: "", top: "" });
  return withSeo({
    title: { absolute: t.title },
    description: t.description,
    alternates: alternates(R.germany, GER_LANGS),
    openGraph: { type: "article", title: t.h1, description: t.description, url: R.germany, siteName: "AZPO Estate", locale: OG_LOCALE[curLang()], images: [{ url: "/img/dest/alanya.webp" }] },
  }, await seoFor(R.germany));
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 pt-14 sm:pt-20">
      <h2 id={`${id}-h`} className="text-balance text-2xl font-bold tracking-tight text-ink hyphens-manual sm:text-4xl">{title}</h2>
      {lead && <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-ink/75 sm:text-lg">{lead}</p>}
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  );
}
const H3 = ({ children }: { children: ReactNode }) => <h3 className="mb-4 mt-10 text-pretty text-xl font-bold tracking-tight text-ink sm:mb-5 sm:mt-12 sm:text-2xl">{children}</h3>;

const STEP_ART: ArtName[] = ["certificate", "bank", "lock", "post", "receipt"];
const PAPER_ART: ArtName[] = ["abroad", "form", "receipt", "certificate", "family", "clean"];
const PENSION_ART: ArtName[] = ["exchange", "insurance", "lock"];

/** Ready flats by the sea up to this price, a district at a time. */
function picks(all: Property[], top: number) {
  const seen = new Set<string>();
  return all
    .filter((p) => !p.isProject && p.images[0] && p.photoCount >= 6 && p.types.includes("Квартиры") && ["alanya", "antalya"].includes(p.city) && (p.priceEur ?? 0) > top * 0.55 && (p.priceEur ?? 0) <= top)
    .sort((a, b) => (a.seaM ?? 1e5) - (b.seaM ?? 1e5) || b.id - a.id)
    .filter((p) => !seen.has(p.districtSlug ?? p.city) && seen.add(p.districtSlug ?? p.city))
    .slice(0, 3);
}

export default async function Germany({ params }: Props) {
  setLang((await params).lang);
  const lang = curLang();
  if (!GER_LANGS.includes(lang)) notFound();
  const [all, seo, { rates }, rub] = await Promise.all([getAllProperties(), seoFor(R.germany), perEur(), getRubRates()]);
  const geo = geoIndex(all);
  const c = priceCtx(all, "", geo, rates, rub);
  const inEur = (usd: number) => money(roundEstimate(usd / rates.USD));
  const { one, two } = c.city.alanya;
  const t = text({
    one: one ? money(one.eur) : "",
    two: two ? money(two.eur) : "",
    permit: inEur(RESIDENCE_USD),
    citizen: inEur(CITIZENSHIP_USD),
    aidat: withCur(AIDAT.map((v) => num(Math.round(v / rates.TRY / 5) * 5)).join("–")),
    heirFree: money(roundEstimate(HEIR_FREE / rates.TRY)),
    top: money(START),
  });

  const sale = (feature?: string, type = "apartments") => listingPath({ deal: "sale", type, feature });
  const row = (i: number, art: ArtName, href: string, of: (p: PlaceRow) => number | null): EurRow => ({
    t: t.prices.rows[i][0], d: t.prices.rows[i][1], art, href,
    cells: PRICE_CITIES.flatMap((k) => { const eur = of(c.city[k]); return eur ? [{ city: c.city[k].name, eur, main: k === "alanya" }] : []; }),
  });
  const prices = [
    row(0, "flat", sale("1-bedroom"), (p) => p.one?.eur ?? null),
    row(1, "flat", sale("2-bedrooms"), (p) => p.two?.eur ?? null),
    row(2, "flat", sale("3-bedrooms"), (p) => p.three?.eur ?? null),
    row(3, "villa", sale(undefined, "villas"), (p) => p.house),
  ].filter((r) => r.cells.length);
  const ours = PRICE_CITIES.flatMap((k) => (c.city[k].m2 ? [{ name: c.city[k].name, eur: c.city[k].m2!, ours: true }] : []));
  const metres = [...ours, ...GER_M2.map((p) => ({ name: lang === "de" ? p.de : p.ru, eur: p.eur, ours: false, wide: p.wide }))].sort((a, b) => a.eur - b.eur);
  const cards = picks(all, START).map((p) => toCard(p));
  const cars = [routePrice(GZP, ALANYA), routePrice(AYT, ALANYA)];
  const ask = (topic: string, [title, body]: [string, string]) => <AskStrip topic={topic} title={title} text={body} action={t.askBtn} />;
  const more = (l: { t: string; href: string }, light = false) => <Link href={l.href} className={light ? "font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white" : link}>{l.t}</Link>;
  const jumps = Object.entries(t.jumps).filter(([id]) => id !== "compare" || ours.length > 0);
  const { free, permit, citizen } = t.stay;

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: t.h1,
          description: t.description,
          inLanguage: lang,
          mainEntityOfPage: absUrl(R.germany),
          image: absUrl("/img/dest/alanya.webp"),
          datePublished: GER_CHECKED,
          dateModified: GER_CHECKED,
          author: { "@id": `${SITE_URL}/#organization` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Покупателю", "Buyer's guide"), href: R.guide }, { name: t.crumb, href: R.germany }]} />
      </div>

      <section className="px-2 sm:px-4">
        <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:p-14">
          <div aria-hidden className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
          <div className="grid gap-9 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12">
            <div>
              <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <TownSign name={t.sign[0]} sub={t.sign[1]} />
                <p className="text-lg font-bold leading-snug sm:text-xl"><span className="text-ger-gold">{t.hello}</span><br /><span lang="tr" className="text-white/80">Hoş geldiniz!</span></p>
              </div>
              <h1 className="text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{seo?.h1 ?? t.h1}</h1>
              <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{seo?.intro ?? t.lead}</p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <AskLink via="call" className="btn btn-sky">{t.call}</AskLink>
                <AskLink topic="home" className="btn btn-ghost-light">{t.pick}</AskLink>
              </div>
            </div>
            <GerFlightMap t={t.map} cars={cars} />
          </div>
          <Fachwerk className="mt-8 lg:mt-10" />
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
            {t.facts.map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-pretty text-[13px] leading-snug text-white/75 sm:text-sm">{l}</dt>
                <dd className="whitespace-nowrap text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-[1.7rem]">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-white/65">{t.checked(checked())}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="mt-8"><PageJumps items={jumps} /></div>

        <Section id="prices" title={t.prices.h} lead={t.prices.lead}>
          {prices.length > 0 && <EurPrices rows={prices} />}
          <div className="mt-6 sm:mt-8">
            <BudgetFinder title={t.prices.budget} {...budgetData(all, "", geo)} perEur={{ EUR: 1, USD: rates.USD, RUB: rates.RUB, TRY: rates.TRY, KZT: rub ? rub.EUR / rub.KZT : KZT_FALLBACK.EUR }} placeWord="city" start={{ cur: "EUR", sum: START }} />
          </div>
        </Section>

        {ours.length > 0 && (
          <Section id="compare" title={t.compare.h(money(START))} lead={t.compare.lead}>
            <Metres sum={START} places={metres} per={t.compare.per} />
            <p className="mt-4 max-w-4xl text-pretty text-sm leading-relaxed text-ink/65">{t.compare.note}</p>
          </Section>
        )}

        <Section id="buy" title={t.buy.h} lead={t.buy.lead}><Versus t={t.buy} /></Section>

        <Section id="where" title={t.where.h} lead={t.where.lead}><GerBuyers t={t.where} /></Section>

        <Section id="words" title={t.words.h} lead={t.words.lead}><WordHouse t={t.words} /></Section>

        <Section id="money" title={t.money.h} lead={t.money.lead}>
          <Route steps={t.money.steps} art={STEP_ART} finish={{ art: "deed", t: t.money.finish[0], d: t.money.finish[1] }} />
          <H3>{t.money.awv.h}</H3>
          <Awv t={t.money.awv} />
          <div className="mt-4 rounded-[24px] bg-brand-100 p-5 text-pretty leading-relaxed text-ink/85 sm:rounded-[32px] sm:p-7"><b className="text-ink">{t.money.warn[0]}</b> {t.money.warn[1]}</div>
          {ask("money", t.money.ask)}
        </Section>

        <Section id="stay" title={t.stay.h}>
          <StayCards
            items={[
              { art: "visit", tone: "plain", h: free[0], v: free[1], d: free[2] },
              { art: "card", tone: "main", h: permit[0], v: permit[1], d: <>{permit[2]} {more(t.stay.permitMore, true)}</> },
              { art: "passport", tone: "plain", h: citizen[0], v: citizen[1], d: <>{citizen[2]} {more(t.stay.citizenMore)}</> },
            ]}
          />
          <H3>{t.stay.both.h}</H3>
          <BothPassports t={t.stay.both} />
          {ask("stay", t.stay.ask)}
        </Section>

        <Section id="pension" title={t.pension.h} lead={t.pension.lead}>
          <StayCards items={t.pension.cards.map(([h, v, d], i) => ({ art: PENSION_ART[i], tone: i === 2 ? "warn" : "plain", h, v, d }))} />
          <p className="mt-4 rounded-[24px] bg-brand-100 p-5 text-pretty leading-relaxed text-ink/85 sm:rounded-[32px] sm:p-7">{t.pension.tax}</p>
        </Section>

        <Section id="taxes" title={t.taxes.h} lead={t.taxes.lead}>
          <TaxSides sides={[{ h: t.taxes.tr[0], rows: t.taxes.tr[1], more: more(t.taxes.trMore) }, { h: t.taxes.de[0], rows: t.taxes.de[1], more: t.taxes.deMore }]} />
          <p className="mt-4 max-w-4xl text-pretty text-[15px] leading-relaxed text-ink/75">{t.taxes.note}</p>
        </Section>

        <Section id="heirs" title={t.heirs.h} lead={t.heirs.lead}>
          <Heirs t={t.heirs} />
          {ask("tax", t.taxes.ask)}
        </Section>

        <Section id="papers" title={t.papers.h} lead={t.papers.lead}>
          <Papers items={t.papers.items} art={PAPER_ART} />
          <p className="mt-4 max-w-4xl text-pretty text-[15px] leading-relaxed text-ink/75">{t.papers.consulates}</p>
        </Section>

        <Section id="sun" title={t.sun.h} lead={t.sun.lead}><SunYear t={t.sun} /></Section>

        <Section id="flights" title={t.flights.h} lead={t.flights.lead}>
          <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
            <Departures t={t.flights} />
            <GerAirports t={t.flights} map={t.map} cars={cars} />
          </div>
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/80">{t.flights.end} {more(t.flights.links[0])} · {more(t.flights.links[1])}</p>
        </Section>

        {cards.length > 0 && (
          <Section id="homes" title={t.homes.h} lead={t.homes.lead}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
            <p className="mt-6 flex justify-center"><Link href={`${sale()}?price_to=${START}`} rel="nofollow" prefetch={false} className="btn btn-ghost bg-white">{t.homes.all}</Link></p>
          </Section>
        )}

        <Faq items={t.faq} show={3} title={t.faqTitle} />
        <AskStrip title={t.faqAsk[0]} text={t.faqAsk[1]} action={t.askBtn} />

        <section aria-labelledby="help-h" className="pt-14 sm:pt-20">
          <h2 id="help-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{t.help.h}</h2>
          <GerHelp t={t.help} />
        </section>

        <section className="pt-12">
          <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{t.useful.h}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {t.useful.links.map((l) => (
              <li key={l.t}>
                <Link href={l.href} className="group flex h-full items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
                  {l.t}<ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="lead" aria-labelledby="lead-h" className="scroll-mt-7 pt-12 sm:pt-16 lg:scroll-mt-14">
          <GerLead lang={lang === "de" ? "de" : "ru"} hours={GER_CALL_HOURS.map(([a, b]) => t.form.hour(a, b))} t={{ h: t.form.h, p: t.form.p, topics: t.form.topics, talk: t.form.talk, via: t.form.via, when: t.form.when }} />
        </section>

        <div className="mt-10"><Collapsible folded height={200} more={t.sources}><RulesSources sources={gerSources} checked={checked()} className="" /></Collapsible></div>
      </div>
    </div>
  );
}

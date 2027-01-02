// The page for Iranian buyers (/fa/guide/iranians/): its sections and drawings. The texts are in lib/fa/iranians.ts,
// the title, the questions and the sources with the other Persian guides in lib/fa/guide-buying.ts.
import Link from "next/link";
import type { ReactNode } from "react";
import { seoFor } from "@/lib/admin/seo";
import { getAllProperties, toCard } from "@/lib/api";
import { geoIndex, listingPath, seaFlats } from "@/lib/catalog";
import { IR_BUYERS, IR_CITIES, IR_WORDS, START_TOMAN, irTexts, type IrCity } from "@/lib/fa/iranians";
import { TOMAN, faCtx } from "@/lib/fa/guide-live";
import { faGuides } from "@/lib/fa/guide-menu";
import { FA_CHECKED } from "@/lib/fa/guide-sources";
import { getRubRates } from "@/lib/fx";
import { guideChecked, guideCtx, guidePage, perEur } from "@/lib/guide";
import { KZT_FALLBACK } from "@/lib/kazakhstan";
import { tr } from "@/lib/lang";
import { inline } from "@/lib/markdown";
import { PRICE_CITIES, budgetData, type PlaceRow } from "@/lib/prices";
import { R } from "@/lib/routes";
import { ALANYA, AYT, GZP, routePrice } from "@/lib/transfer-booking";
import { AskLink, AskStrip } from "./AskForm";
import BudgetFinder from "./BudgetFinder";
import Collapsible from "./Collapsible";
import IrLead from "./IrLead";
import IrOrnament from "./IrOrnament";
import LiveSvg from "./LiveSvg";
import Offices from "./Offices";
import PropertyCard from "./PropertyCard";
import { Art } from "./art";
import { Breadcrumbs, Faq, RulesSources, UsefulLinks } from "./catalog-blocks";
import { PageJumps } from "./city-page";
import { AirportCard, Buyers, CoastMap, CountryHero, CountryLd, Cover, PriceBars, Section, SharedWords, StayCards, SubHead, THRACE_AT, TURKEY_AT, TaxSides, box, link, shape, type PriceRow } from "./country-blocks";
import { FaGuides } from "./guide-page";
import { Papers, Route } from "./infographic";

type Texts = ReturnType<typeof irTexts>;

/* ───────────── The map ───────────── */

// A degree of longitude is drawn 0.8 as wide as a degree of latitude.
const [W, E, N, S] = [25.5, 63.5, 42.6, 24.8];
const K = 16;
const MAP_W = (E - W) * 0.8 * K;
const MAP_H = (N - S) * K;
const px = (lon: number, lat: number): [number, number] => [(lon - W) * 0.8 * K, (N - lat) * K];
const IRAN = shape([
  48.57, 29.93, 48.01, 30.45, 48, 30.99, 47.69, 30.98, 47.85, 31.71, 47.33, 32.47, 46.11, 33.02, 45.42, 33.97, 45.65, 34.75, 46.15, 35.09, 46.08, 35.68, 45.42, 35.98, 44.8, 37.2, 44.4, 38.3, 44.8, 39.7, 44.95, 39.34, 45.46, 38.87, 46.14, 38.74,
  46.51, 38.77, 47.69, 39.51, 48.06, 39.58, 48.36, 39.29, 48.01, 38.79, 48.63, 38.27, 48.88, 38.32, 49.2, 37.58, 50.15, 37.37, 50.84, 36.87, 52.26, 36.7, 53.83, 36.97, 53.92, 37.2, 54.8, 37.39, 55.51, 37.96, 56.18, 37.94, 56.62, 38.12, 57.33, 38.03, 58.44, 37.52, 59.23, 37.41,
  60.38, 36.53, 61.12, 36.49, 61.21, 35.65, 60.8, 34.4, 60.53, 33.68, 60.96, 33.53, 60.54, 32.98, 60.86, 32.18, 60.94, 31.55, 61.7, 31.38, 61.78, 30.74, 60.87, 29.83, 61.37, 29.3, 61.77, 28.7, 62.73, 28.26, 62.76, 27.38, 63.23, 27.22, 63.32, 26.76, 61.87, 26.24, 61.5, 25.08,
  59.62, 25.38, 58.53, 25.61, 57.4, 25.74, 56.97, 26.97, 56.49, 27.14, 55.72, 26.96, 54.72, 26.48, 53.49, 26.81, 52.48, 27.58, 51.52, 27.87, 50.85, 28.81, 50.12, 30.15, 49.58, 29.99, 48.94, 30.32,
], px);
const TURKEY = shape(TURKEY_AT, px);
const THRACE = shape(THRACE_AT, px);
const TEHRAN = px(51.39, 35.69);
const ALANYA_AT = px(32, 36.55);
const ISTANBUL = px(29, 41);
/** The line bends to the north; its label stands where it hides no city. */
const BEND: [number, number] = [(TEHRAN[0] + ALANYA_AT[0]) / 2, (TEHRAN[1] + ALANYA_AT[1]) / 2 - 46];
const LINE = `M${TEHRAN.join(" ")}Q${BEND.join(" ")} ${ALANYA_AT.join(" ")}`;
const LABEL = [0, 1].map((i) => 0.16 * TEHRAN[i] + 0.48 * BEND[i] + 0.36 * ALANYA_AT[i]) as [number, number];

const SIDE: Record<IrCity["at"], string> = {
  r: "-translate-y-1/2 ml-2",
  b: "-translate-x-1/2 mt-1.5",
};
const glow = "[text-shadow:0_0_3px_#1f4472,0_0_5px_#1f4472]";

/** Iran and Turkey with the distance to Alanya, and the coast around it. */
function IranMap({ t, cars }: { t: Texts["map"]; cars: (number | null)[] }) {
  const at = ([x, y]: [number, number]) => ({ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` });
  return (
    <figure>
      <div className="grid">
        <div className="relative w-full self-start [grid-area:1/1]" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
          <LiveSvg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {([[IRAN, "var(--color-ir)", 0.55], [TURKEY, "#e30a17", 0.55], [THRACE, "#e30a17", 0.55]] as const).map(([d, fill, o]) => <path key={d} d={d} fill={fill} fillOpacity={o} stroke="#fff" strokeOpacity=".35" strokeLinejoin="round" />)}
            <path d={LINE} fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="0.1 7" strokeLinecap="round" className="flow" />
            {IR_CITIES.map((c) => { const [x, y] = px(c.lon, c.lat); return <circle key={c.name} cx={x} cy={y} r={c.name === "تهران" ? 5 : 3.4} fill="#fff" />; })}
            <circle cx={ISTANBUL[0]} cy={ISTANBUL[1]} r="3.4" fill="#fff" />
            <circle cx={ALANYA_AT[0]} cy={ALANYA_AT[1]} r="6" fill="none" stroke="var(--color-kz-gold)" strokeWidth="1.5" className="motion-reduce:hidden">
              <animate attributeName="r" values="6;18" dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values=".9;0" dur="2.5s" repeatCount="indefinite" />
            </circle>
            <circle cx={ALANYA_AT[0]} cy={ALANYA_AT[1]} r="6" fill="var(--color-kz-gold)" stroke="#fff" strokeWidth="1.5" />
          </LiveSvg>
          {IR_CITIES.map((c) => <span key={c.name} style={at(px(c.lon, c.lat))} className={`absolute whitespace-nowrap leading-none text-white ${glow} ${SIDE[c.at]} ${c.name === "تهران" ? "text-[15px] font-bold sm:text-lg" : "text-xs sm:text-sm"}`}>{c.name}</span>)}
          <span style={at(ISTANBUL)} className={`absolute whitespace-nowrap text-xs leading-none text-white sm:text-sm ${glow} ${SIDE.r}`}>{t.istanbul}</span>
          <b style={at(ALANYA_AT)} className={`absolute -translate-x-1/2 -translate-y-full whitespace-nowrap pb-2.5 text-[15px] leading-none text-white sm:text-lg ${glow}`}>{t.coast.alanya}</b>
          <b style={at(LABEL)} title={t.lineHint} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 text-xs leading-none text-ink sm:text-[13px]">{t.line}</b>
        </div>
        <CoastMap words={t.coast} action={t.order} className="mt-[calc(58%+.75rem)] self-end justify-self-end [grid-area:1/1] max-sm:w-full sm:mt-[42%] sm:w-[58%] lg:max-xl:mt-[54%] lg:max-xl:w-[74%]">{boldWhite(t.cars(cars[0], cars[1]))}</CoastMap>
      </div>
      <figcaption className="sr-only">{t.label}</figcaption>
    </figure>
  );
}

/** «**80 یورو**» in bold on a dark ground. */
const boldWhite = (s: string): ReactNode[] => s.split("**").map((x, i) => (i % 2 ? <b key={i} className="whitespace-nowrap text-white">{x}</b> : x));

/* ───────────── Parts of the text ───────────── */

const soft = "rounded-[24px] bg-brand-100 p-5 text-pretty leading-relaxed text-ink/85 sm:rounded-[32px] sm:p-7";
const small = "mt-4 max-w-4xl text-pretty text-[15px] leading-relaxed text-ink/80";

/** What Turkey and Iran say about a second citizenship. */
function TwoCitizenships({ turkey, iran }: Pick<Texts["stay"], "turkey" | "iran">) {
  const card = (art: ReactNode, [h, d]: [string, string], ok: boolean) => (
    <div className={`flex items-center gap-5 rounded-[24px] p-5 sm:gap-7 sm:p-7 ${ok ? "bg-sand" : "bg-alert/6"}`}>
      <span className="flex h-28 w-20 shrink-0 items-center justify-center sm:h-36 sm:w-[6.5rem]">{art}</span>
      <div>
        <h3 className={`text-lg font-bold leading-snug sm:text-xl ${ok ? "text-permit" : "text-alert"}`}>{h}</h3>
        <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-ink/80">{d}</p>
      </div>
    </div>
  );
  return (
    <div className={`reveal grid gap-3 sm:gap-4 lg:grid-cols-2 ${box}`}>
      {card(<Cover of="turkey" />, turkey, true)}
      {card(<Art name="abroad" className="h-20 w-20 sm:h-24 sm:w-24" />, iran, false)}
    </div>
  );
}

/* ───────────── The page ───────────── */

export default async function Iranians() {
  const [p, all, { rates }, rub] = await Promise.all([guidePage("iranians"), getAllProperties(), perEur(), getRubRates()]);
  const url = R.guidePage("iranians");
  const [seo, c] = await Promise.all([seoFor(url), faCtx(guideCtx(rates.TRY), rates)]);
  const t = irTexts(c);
  const irt = rates.USD * TOMAN.perUsd;
  const big = (eur: number) => c.usdToman(eur * rates.USD);
  const start = big(START_TOMAN / irt);
  const checked = guideChecked(FA_CHECKED);
  const name = faGuides().flatMap((g) => g.items).find((i) => i.slug === "iranians")!.label;

  const sale = (feature?: string, type = "apartments") => listingPath({ deal: "sale", type, feature });
  const row = (k: keyof Texts["prices"]["rows"], art: PriceRow["art"], href: string, of: (p: PlaceRow) => number | null): PriceRow => ({
    t: t.prices.rows[k][0], d: t.prices.rows[k][1], art, href,
    cells: PRICE_CITIES.flatMap((key) => { const eur = of(c.all.city[key]); return eur ? [{ city: c.all.city[key].name, eur, main: key === "alanya" }] : []; }),
  });
  const prices = [
    row("one", "flat", sale("1-bedroom"), (x) => x.one?.eur ?? null),
    row("two", "flat", sale("2-bedrooms"), (x) => x.two?.eur ?? null),
    row("three", "flat", sale("3-bedrooms"), (x) => x.three?.eur ?? null),
    row("house", "villa", sale(undefined, "villas"), (x) => x.house),
  ].filter((r) => r.cells.length);
  const cards = seaFlats(all, START_TOMAN / irt).map((x) => toCard(x));
  const cars = [routePrice(GZP, ALANYA), routePrice(AYT, ALANYA)];
  const tiles = (x: [h: string, d: string, art: PriceRow["art"]][]) => ({ items: x.map(([h, d]) => [h, d]), art: x.map((i) => i[2]) });

  return (
    <div className="overflow-x-clip pb-16">
      <CountryLd h1={p.h1} description={p.description} url={url} day={FA_CHECKED} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Покупателю", "Buyer's guide"), href: R.guide }, { name: name, href: url }]} />
      </div>

      <CountryHero
        hello={<span>{t.hello}</span>}
        h1={seo?.h1 ?? p.h1}
        lead={seo?.intro ?? p.lead}
        actions={<>
          <AskLink via="تماس تلفنی" className="btn btn-sky">{t.call}</AskLink>
          <AskLink className="btn btn-ghost-light">{t.advice}</AskLink>
        </>}
        map={<IranMap t={t.map} cars={cars} />}
        band={<IrOrnament className="mt-8 text-kz-gold lg:mt-10" />}
        facts={t.facts}
        checked={`${t.checked} ${checked}`}
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="mt-8"><PageJumps items={t.jumps} /></div>

        <Section id="prices" title={t.prices.h} lead={t.prices.lead}>
          {prices.length > 0 && <PriceBars rows={prices} big={big} />}
          <p className={small}>{inline(t.prices.more)}</p>
          <div className="mt-6 sm:mt-8">
            <BudgetFinder
              title={t.prices.budget}
              {...budgetData(all, "", geoIndex(all))}
              perEur={{ EUR: 1, USD: rates.USD, TRY: rates.TRY, RUB: rates.RUB, KZT: rub ? rub.EUR / rub.KZT : KZT_FALLBACK.EUR, IRT: irt }}
              placeWord="city"
              start={{ cur: "IRT", sum: START_TOMAN }}
            />
          </div>
        </Section>

        <Section id="where" title={t.where.h} lead={t.where.lead}>
          <Buyers {...IR_BUYERS} />
          <p className={small}>{inline(t.where.note)}</p>
        </Section>

        <Section id="rules" title={t.rules.h} lead={t.rules.lead}>
          <Papers {...tiles(t.rules.items)} two />
          <AskStrip topic="انتخاب ملک" {...t.rules.ask} action={t.advice} />
        </Section>

        <Section id="words" title={t.words.h} lead={t.words.lead}>
          <SharedWords
            items={IR_WORDS.map(([own, turkish, say]) => ({ own: <b>{own}</b>, tr: turkish, say }))}
            band={(cls) => <IrOrnament className={`${cls} my-2 text-ir`} gem="var(--color-kz-gold)" />}
            look={{ bg: "bg-ir-soft", own: "text-ir-deep" }}
          />
        </Section>

        <Section id="money" title={t.money.h} lead={t.money.lead}>
          <Route steps={t.money.steps.map(([h, d]) => [h, d])} art={t.money.steps.map((s) => s[2])} finish={{ art: "deed", t: t.money.finish[0], d: t.money.finish[1] }} />
          <div className={`mt-4 sm:mt-6 ${soft}`}>{inline(t.money.warn)}</div>
          <SubHead>{t.money.bank}</SubHead>
          <ol className="grid gap-2.5 sm:gap-4 lg:grid-cols-3">
            {t.money.questions.map((q, i) => (
              <li key={q} className="reveal flex items-center gap-4 rounded-[24px] bg-white p-5 ring-1 ring-brand-500/8 sm:p-6">
                <span aria-hidden className="text-3xl font-bold leading-none tabular-nums text-sky">{i + 1}</span>
                <span className="text-pretty font-bold leading-snug text-ink">{q}</span>
              </li>
            ))}
          </ol>
          <p className={small}>{inline(t.money.more)}</p>
          <AskStrip topic="خرید و پرداخت" {...t.money.ask} action={t.advice} />
        </Section>

        <Section id="stay" title={t.stay.h}>
          <StayCards
            items={[
              { art: "visit", tone: "plain", h: t.stay.free.h, v: t.stay.free.v, d: t.stay.free.d },
              { art: "card", tone: "main", h: t.stay.permit.h, v: t.stay.permit.v, d: <>{t.stay.permit.d} <Link href={R.service("residence-permit")} className="font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white">{t.stay.permit.a}</Link></> },
              { art: "passport", tone: "warn", h: t.stay.citizen.h, v: t.stay.citizen.v, d: <>{t.stay.citizen.d} <Link href={R.service("citizenship")} className={link}>{t.stay.citizen.a}</Link></> },
            ]}
          />
          <p className={small}>{inline(t.stay.streets)}</p>
          <SubHead>{t.stay.two}</SubHead>
          <TwoCitizenships turkey={t.stay.turkey} iran={t.stay.iran} />
          <AskStrip topic="اقامت و شهروندی" {...t.stay.ask} action={t.advice} />
        </Section>

        <Section id="papers" title={t.papers.h} lead={t.papers.lead}>
          <Papers {...tiles(t.papers.items)} />
          <div className={`mt-4 ${soft}`}>{inline(t.papers.note)}</div>
        </Section>

        <Section id="taxes" title={t.taxes.h}>
          <TaxSides sides={[{ h: t.taxes.turkey, rows: t.taxes.rows, more: inline(t.taxes.more) }]}>
            <div className={`reveal flex flex-col ${box}`}>
              <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t.taxes.both}</h3>
              {t.taxes.text.map((x) => <p key={x} className="mt-4 text-pretty leading-relaxed text-ink/80">{x}</p>)}
              <Art name="certificate" className="mx-auto mt-6 h-24 w-24 sm:h-36 sm:w-36 lg:my-auto" />
            </div>
          </TaxSides>
          <AskStrip topic="مالیات" {...t.taxes.ask} action={t.advice} />
        </Section>

        <Section id="way" title={t.way.h} lead={t.way.lead}>
          <ul className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {t.way.airports.map((a, i) => {
              const price = cars[i];
              return <AirportCard key={a.name} name={a.name} d={a.d} to={t.way.to} way={`${a.km}، ${a.time}`} minutes={a.minutes} car={price != null && t.way.car(price)} dark={i === 0} i={i} note={a.text} />;
            })}
          </ul>
          <p className={small}>{inline(t.way.more)}</p>
        </Section>

        {cards.length > 0 && (
          <Section id="homes" title={t.homes.h(start)} lead={t.homes.lead}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map((x) => <PropertyCard key={x.id} p={x} />)}</div>
            <p className="mt-6 flex justify-center"><Link href={`${sale()}?price_to=${Math.floor(START_TOMAN / irt)}`} rel="nofollow" prefetch={false} className="btn btn-ghost bg-white">{t.homes.all(start)}</Link></p>
          </Section>
        )}

        <Section id="afghans" title={t.afghans.h} lead={t.afghans.lead}>
          <Papers {...tiles(t.afghans.items)} />
        </Section>

        <Faq items={p.faq} show={4} title={t.faq.h} />
        <AskStrip title={t.faq.ask.title} text={t.faq.ask.text} action={t.faq.ask.action} />

        <section aria-labelledby="help-h" className="pt-14 sm:pt-20">
          <h2 id="help-h" className="mb-6 text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{t.offices}</h2>
          <Offices />
        </section>

        <UsefulLinks links={p.links} />
        <FaGuides url={url} />

        <section id="lead" aria-labelledby="lead-h" className="scroll-mt-7 pt-12 sm:pt-16 lg:scroll-mt-14"><IrLead /></section>

        <div className="mt-10"><Collapsible folded height={200} more={t.sources}><RulesSources sources={p.sources} checked={checked} className="" /></Collapsible></div>
      </div>
    </div>
  );
}

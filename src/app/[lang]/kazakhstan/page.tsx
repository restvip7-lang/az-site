import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AskLink, AskStrip } from "@/components/AskForm";
import BudgetFinder, { type BudgetCur } from "@/components/BudgetFinder";
import Collapsible from "@/components/Collapsible";
import Kazakh from "@/components/Kazakh";
import KzLead from "@/components/KzLead";
import KzOrnament from "@/components/KzOrnament";
import PropertyCard from "@/components/PropertyCard";
import TengeButton from "@/components/TengeButton";
import type { ArtName } from "@/components/art";
import { Breadcrumbs, Faq, RulesSources } from "@/components/catalog-blocks";
import { PageJumps } from "@/components/city-page";
import { Buyers, PriceBars, StayCards, TaxSides, type PriceRow } from "@/components/country-blocks";
import { Folded, Papers, Route } from "@/components/infographic";
import { Airports, FlightBars, FlightMap, KzWords, OnePassport, SumSteps, SwiftFees, mln } from "@/components/kazakhstan";
import { ArrowDot } from "@/components/ui";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { getAllProperties, toCard, type Property } from "@/lib/api";
import { geoIndex, listingPath } from "@/lib/catalog";
import { CONTACTS } from "@/lib/contacts";
import { getRubRates } from "@/lib/fx";
import { glue, glueAll, perEur } from "@/lib/guide";
import { alternates } from "@/lib/i18n";
import { CONSULATE, KZT_FALLBACK, KZ_BUYERS, KZ_CHECKED, MRP, kzFaq, kzSources } from "@/lib/kazakhstan";
import { curLang, setLang } from "@/lib/lang";
import { PRICE_CITIES, budgetData, priceCtx, type PlaceRow } from "@/lib/prices";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { ALANYA, AYT, GZP, routePrice } from "@/lib/transfer-booking";

// Russian only. The numbers and their sources are in lib/kazakhstan.ts; prices come from the catalogue.
export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

const TITLE = "Купить квартиру в Турции из Казахстана: цены в тенге, ВНЖ";
const H1 = "Недвижимость в Турции для граждан Казахстана";
const DESCRIPTION = "Как купить квартиру в Турции гражданину Казахстана: цены в тенге в Алании и Анталии, перевод денег, ВНЖ, гражданство, налоги и прямые рейсы из 9 городов.";
const CHECKED = new Date(KZ_CHECKED).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/ г\.$/, " года");
/** The budget the page opens with and the top of the cards below, tenge. */
const START_KZT = 50e6;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  if (curLang() !== "ru") return {};
  return withSeo({
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: alternates(R.kazakhstan, ["ru"]),
    openGraph: { type: "article", title: H1, description: DESCRIPTION, url: R.kazakhstan, siteName: "AZPO Estate", locale: "ru_RU", images: [{ url: "/img/dest/alanya.webp" }] },
  }, await seoFor(R.kazakhstan));
}

const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";

function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 pt-14 sm:pt-20">
      <h2 id={`${id}-h`} className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {lead && <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-ink/75 sm:text-lg">{lead}</p>}
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  );
}

const SEND: [string, string][] = [
  ["Договор с продавцом", "Выбираем квартиру, проверяем документы и подписываем договор. Его попросит ваш банк."],
  ["Счёт в Турции", "Получаем для вас турецкий налоговый номер и помогаем открыть счёт в турецком банке."],
  ["Тенге в валюту", "В своём банке меняете тенге на доллары или евро. Объяснять, зачем вам валюта, не нужно."],
  ["Перевод SWIFT", "Отправляете деньги на свой счёт в Турции и пишете в назначении: оплата квартиры по договору. Идут до 3 рабочих дней."],
  ["Справка об обмене", "Турецкий банк меняет валюту на лиры и выдаёт справку DAB. Без неё квартиру на иностранца не оформят."],
];
const SEND_ART: ArtName[] = ["certificate", "bank", "exchange", "post", "receipt"];

const PAPERS: [string, string][] = [
  ["Загранпаспорт", "Должен действовать ещё минимум 6 месяцев после поездки. Перевод на турецкий сделаем на месте."],
  ["Откуда деньги", "Договор о продаже квартиры, справка о доходах или выписка по счёту. Их может спросить любой из банков."],
  ["Доверенность", "Если не приедете на сделку. Нотариус в Казахстане и апостиль или консульство Турции в Алматы."],
  ["Свидетельство о браке", "Для семейного ВНЖ и гражданства супруга. Апостиль ставит департамент юстиции, заявку принимает и eGov."],
  ["Свидетельства детей", "О рождении, тоже с апостилем. Нужны для ВНЖ и гражданства детей."],
  ["Справка о несудимости", "Для гражданства Турции. Для покупки квартиры она не нужна."],
];
const PAPERS_ART: ArtName[] = ["abroad", "receipt", "form", "certificate", "family", "clean"];

/** Ready flats by the sea up to this price, a district at a time, those with more photos first. */
function picks(all: Property[], top: number) {
  const seen = new Set<string>();
  return all
    .filter((p) => !p.isProject && p.images[0] && p.photoCount >= 6 && p.types.includes("Квартиры") && ["alanya", "antalya", "mersin"].includes(p.city) && (p.priceEur ?? 0) > top * 0.55 && (p.priceEur ?? 0) <= top)
    .sort((a, b) => (a.seaM ?? 1e5) - (b.seaM ?? 1e5) || b.id - a.id)
    .filter((p) => !seen.has(p.districtSlug ?? p.city) && seen.add(p.districtSlug ?? p.city))
    .slice(0, 3);
}

export default async function Kazakhstan({ params }: Props) {
  setLang((await params).lang);
  if (curLang() !== "ru") notFound();
  const [all, seo, { rates }, rub] = await Promise.all([getAllProperties(), seoFor(R.kazakhstan), perEur(), getRubRates()]);
  const geo = geoIndex(all);
  const c = priceCtx(all, "", geo, rates, rub);
  const kzt = rub ? { EUR: rub.EUR / rub.KZT, USD: rub.USD / rub.KZT } : KZT_FALLBACK;
  const money: Record<BudgetCur, number> = { EUR: 1, USD: rates.USD, RUB: rates.RUB, TRY: rates.TRY, KZT: kzt.EUR };
  const usd = (n: number) => mln(n * kzt.USD);

  const row = (t: string, d: string, art: ArtName, href: string, of: (p: PlaceRow) => number | null): PriceRow => ({
    t, d, art, href,
    cells: PRICE_CITIES.flatMap((k) => { const eur = of(c.city[k]); return eur ? [{ city: c.city[k].name, eur, main: k === "alanya" }] : []; }),
  });
  const sale = (feature?: string, type = "apartments") => listingPath({ deal: "sale", type, feature });
  const prices = [
    row("1+1", "спальня и гостиная с кухней", "flat", sale("1-bedroom"), (p) => p.one?.eur ?? null),
    row("2+1", "две спальни и гостиная", "flat", sale("2-bedrooms"), (p) => p.two?.eur ?? null),
    row("3+1", "три спальни и гостиная", "flat", sale("3-bedrooms"), (p) => p.three?.eur ?? null),
    row("Дом, вилла", "отдельный дом, чаще с участком", "villa", sale(undefined, "villas"), (p) => p.house),
  ].filter((r) => r.cells.length);

  const { one, two } = c.city.alanya;
  const mersin = c.places.find((p) => p.key === "mersin")?.one;
  const said = (layout: string, eur?: number) => (eur ? `Квартира ${layout} в Алании обычно стоит около ${mln(eur * kzt.EUR)} (${eur.toLocaleString("ru-RU")} €). ` : "");
  const faq = glueAll(kzFaq({
    one: said("1+1", one?.eur),
    two: said("2+1", two?.eur).trim(),
    permit: usd(200_000),
  }));

  const facts: [string, string][] = [
    ...(one ? [[`≈ ${mln(one.eur * kzt.EUR)}`, "обычная цена квартиры 1+1 в Алании"] as [string, string]] : []),
    ["90 дней", "без визы в любые 180 дней"],
    ["от $200 000", `жильё, с которым дают ВНЖ, ≈ ${usd(200_000)}`],
    ["9 городов", "с прямым рейсом в Анталию, из двух и в Газипашу"],
  ];
  const cards = picks(all, START_KZT / kzt.EUR).map((p) => toCard(p));
  const cars = [routePrice(GZP, ALANYA), routePrice(AYT, ALANYA)];
  const fine = (n: number) => `${(n * MRP).toLocaleString("ru-RU")} ₸`;

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: H1,
          description: DESCRIPTION,
          inLanguage: "ru",
          mainEntityOfPage: absUrl(R.kazakhstan),
          image: absUrl("/img/dest/alanya.webp"),
          datePublished: KZ_CHECKED,
          dateModified: KZ_CHECKED,
          author: { "@id": `${SITE_URL}/#organization` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: "Главная", href: R.home }, { name: "Покупателю", href: R.guide }, { name: "Гражданам Казахстана", href: R.kazakhstan }]} />
      </div>

      <section className="px-2 sm:px-4">
        <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:p-14">
          <div aria-hidden className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12">
            <div>
              <p className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-lg font-bold leading-tight text-kz-gold sm:text-xl"><Kazakh>Қош келдіңіз!</Kazakh><span lang="tr" className="text-white/80">Hoş geldiniz!</span></p>
              <h1 className="text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{seo?.h1 ?? H1}</h1>
              <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{seo?.intro ?? "Купить квартиру в Турции из Казахстана можно на общих правилах для иностранцев, и приезжать на сделку необязательно. Здесь цены в тенге, порядок перевода денег, ВНЖ, налоги двух стран и прямые рейсы."}</p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <AskLink via="Звонок" className="btn btn-sky">Заказать звонок</AskLink>
                <AskLink topic="Выбор квартиры" className="btn btn-ghost-light">Подобрать квартиру</AskLink>
              </div>
            </div>
            <FlightMap cars={cars} />
          </div>
          <KzOrnament className="mt-8 text-kz-gold lg:mt-10" />
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
            {facts.map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-pretty text-[13px] leading-snug text-white/75 sm:text-sm">{l}</dt>
                <dd className="whitespace-nowrap text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-[1.7rem]">{glue(v)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-white/65">Правила и суммы проверены {CHECKED}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="mt-8">
          <PageJumps
            items={[
              ["prices", "Цены в тенге"],
              ["where", "Где покупают"],
              ["money", "Перевод денег"],
              ["stay", "ВНЖ и гражданство"],
              ["papers", "Документы"],
              ["taxes", "Налоги"],
              ["flights", "Рейсы"],
              ["faq", "Вопросы"],
              ["lead", "Консультация"],
            ]}
          />
        </div>

        <Section id="prices" title="Цены на недвижимость в Турции в тенге" lead={`Обычные цены готового жилья по каталогу AZPO: половина предложений дешевле, половина дороже. ${rub ? "Пересчёт по курсу Банка России на сегодня." : `Пересчёт по курсу на ${CHECKED}.`}`}>
          {prices.length > 0 && <PriceBars rows={prices} big={(eur) => mln(eur * kzt.EUR)} />}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <TengeButton />
            {mersin && <p className="text-[15px] leading-snug text-ink/80"><Link href={listingPath({ city: "mersin" })} className={link}>В Мерсине</Link> дешевле: 1+1 в новых комплексах обычно от {mln(mersin.eur * kzt.EUR)}</p>}
          </div>
          <div className="mt-6 sm:mt-8">
            <BudgetFinder title="Что можно купить на ваш бюджет" {...budgetData(all, "", geo)} perEur={money} placeWord="city" start={{ cur: "KZT", sum: START_KZT }} />
          </div>
        </Section>

        <Section id="where" title="Где в Турции покупают казахстанцы" lead={`За январь–ноябрь 2026 года граждане Казахстана купили в Турции ${KZ_BUYERS.total} квартиры и дома. Почти половина из них в Алании, две трети в провинции Анталия.`}>
          <Buyers {...KZ_BUYERS} />
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/75">В 2022 году было 2&nbsp;805 покупок, в 2025 году 713. Ажиотажа больше нет, времени на выбор и торг достаточно.</p>
        </Section>

        <Section id="language" title="Казахский и турецкий похожи" lead="Это родственные тюркские языки. Многие слова вы узнаете сразу, поэтому освоиться в Турции казахстанцам проще.">
          <KzWords />
        </Section>

        <Section id="money" title="Как перевести деньги за квартиру из Казахстана" lead="Подойдёт любой банк Казахстана с переводами SWIFT, предельной суммы нет. Главное, чтобы деньги шли с вашего счёта и были связаны с договором.">
          <Route steps={SEND.map(([h, d]) => [h, glue(d)])} art={SEND_ART} finish={{ art: "deed", t: "Оплата и ТАПУ", d: "Продавец получает деньги через банк, а вы документ о собственности" }} />
          <h3 className="mb-4 mt-10 text-xl font-bold tracking-tight text-ink sm:mb-5 sm:mt-12 sm:text-2xl">Что попросит банк в Казахстане</h3>
          <SumSteps perUsd={kzt.USD} />
          <Folded open="Сколько банки берут за перевод"><SwiftFees /></Folded>
          <div className="mt-4 rounded-[24px] bg-brand-100 p-5 text-pretty leading-relaxed text-ink/85 sm:rounded-[32px] sm:p-7">
            <b className="text-ink">Не платите наличными, криптовалютой и через счета посторонних людей.</b> Такую оплату нечем подтвердить: банк не выдаст справку об обмене, а сумма не зачтётся для ВНЖ и гражданства. Переводите с запасом по времени: первую проверку документов банк может вести несколько дней.
          </div>
          <AskStrip topic="Перевод денег" title="Есть вопросы по переводу?" text="Расскажем, как оплатить квартиру из вашего банка и какие документы взять." action="Получить консультацию" />
        </Section>

        <Section id="stay" title="Сколько можно жить в Турции: без визы, с ВНЖ, с гражданством">
          <StayCards
            items={[
              { art: "visit", tone: "plain", h: "Без визы", v: "90 дней", d: <>в любые 180 дней подряд. Своя квартира этот срок не увеличивает.</> },
              { art: "card", tone: "main", h: "ВНЖ за жильё от $200\u00a0000", v: "до 2 лет", d: <>и дальше продление, пока квартира ваша. В долларах это цена в ТАПУ, сейчас ≈&nbsp;{usd(200_000)}. Пошлина для граждан Казахстана в 2026 году: $80 за год, $140 за два. <Link href={R.service("residence-permit")} className="font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white">Условия ВНЖ</Link></> },
              { art: "passport", tone: "warn", h: "Гражданство за жильё от $400\u00a0000", v: "паспорт Турции", d: <>≈&nbsp;{usd(400_000)}, квартиру нельзя продавать 3 года. Гражданство Казахстана при этом прекращается. <Link href={R.service("citizenship")} className={link}>Условия гражданства</Link></> },
            ]}
          />
          <h3 className="mb-4 mt-10 text-xl font-bold tracking-tight text-ink sm:mb-5 sm:mt-12 sm:text-2xl">Двойное гражданство Казахстана и Турции</h3>
          <OnePassport>
            {glue(`Турция второе гражданство разрешает, Казахстан нет: это статья 13 Конституции, которая действует с 1 июля 2026 года. Получив турецкий паспорт, нужно за 30 дней сообщить об этом в полицию или консульство Казахстана. За молчание штраф 100 МРП (${fine(100)}), за поездки по старому паспорту 200 МРП (${fine(200)}).`)}
          </OnePassport>
          <AskStrip topic="ВНЖ и гражданство" title="Хотите ВНЖ или гражданство?" text="Подскажем, какая квартира подойдёт и с чего начать." action="Получить консультацию" />
        </Section>

        <Section id="papers" title="Какие документы подготовить в Казахстане" lead="Для самой покупки возьмите только загранпаспорт. Остальное зависит от того, приедете ли вы и оформляет ли ВНЖ семья.">
          <Papers items={PAPERS} art={PAPERS_ART} />
        </Section>

        <Section id="taxes" title="Налоги: что платить в Турции, а что в Казахстане" lead="Между странами есть соглашение об избежании двойного налогообложения: налог, который вы заплатили в Турции, в Казахстане засчитывают.">
          <TaxSides
            sides={[
              {
                h: "В Турции",
                rows: glueAll([
                  ["При покупке", "4%", "сбор за ТАПУ, один раз от цены в документе"],
                  ["Каждый год", "0,2%", "налог на недвижимость в Анталии, Алании и Мерсине, считают от кадастровой стоимости"],
                  ["Если сдаёте", "от 15%", "с дохода сверх льготы, за 2026 год это 58 000 ₺"],
                  ["Если продаёте", "0%", "после 5 лет владения, раньше налог берут с прибыли"],
                ] as [string, string, string][]),
                more: <><Link href={R.guidePage("taxes")} className={link}>Налоги в Турции подробно</Link></>,
              },
              {
                h: "В Казахстане",
                rows: glueAll([
                  ["Каждый год", "0 ₸", "налог на имущество за квартиру в Турции не платят"],
                  ["Декларация", "форма 270.00", "показываете квартиру за год покупки, до 15 сентября следующего года"],
                  ["Если сдаёте", "10%", "подоходный налог с аренды за вычетом уплаченного в Турции, оплата до 25 сентября"],
                  ["Если продаёте", "с прибыли", "доходом считают разницу цен, поэтому сохраните договор и платёжки о покупке"],
                ] as [string, string, string][]),
                more: <>Деньги на турецком счёте больше 1&nbsp;000 МРП на 31 декабря тоже указывают в декларации.</>,
              },
            ]}
          />
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/75">Это правила для налоговых резидентов Казахстана. Если вы живёте в Турции больше шести месяцев в году, порядок другой: уточните его у налогового консультанта.</p>
          <AskStrip topic="Налоги" title="Непонятно с налогами?" text="Перезвоним и объясним, что и когда платить после покупки." action="Получить консультацию" />
        </Section>

        <Section id="flights" title="Прямые рейсы из Казахстана в Анталию и Газипашу" lead="Зимой в Анталию летают из Алматы, Астаны и Шымкента, в Газипашу из Алматы и Астаны. Расписание меняется каждый сезон, проверьте его до покупки билета.">
          <Airports cars={cars} />
          <h3 className="mb-4 mt-10 text-xl font-bold tracking-tight text-ink sm:mb-5 sm:mt-12 sm:text-2xl">Сколько лететь до Анталии</h3>
          <FlightBars />
          <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/80">
            В обоих аэропортах встретит водитель AZPO, в машине до 6 мест для пассажиров. <Link href={R.transfer} className={link}>Заказать трансфер</Link> или приехать в <Link href={R.service("viewing-tour")} className={link}>ознакомительный тур</Link>.
          </p>
        </Section>

        {cards.length > 0 && (
          <Section id="homes" title={`Квартиры до ${mln(START_KZT)}`} lead="Готовые квартиры из каталога AZPO, ближе всего к морю.">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
            <p className="mt-6 flex justify-center"><Link href={`${sale()}?price_to=${Math.floor(START_KZT / kzt.EUR)}`} rel="nofollow" prefetch={false} className="btn btn-ghost bg-white">Все квартиры до {mln(START_KZT)}</Link></p>
          </Section>
        )}

        <Faq items={faq} title="Вопросы казахстанцев о покупке в Турции" />
        <AskStrip title="Не нашли свой вопрос?" text="Закажите звонок или напишите: менеджер ответит по вашей ситуации." action="Задать вопрос" />

        <section aria-labelledby="help-h" className="pt-14 sm:pt-20">
          <h2 id="help-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">Куда обращаться в Турции</h2>
          <ul className="mt-6 grid gap-3 sm:gap-4 lg:grid-cols-3">
            {CONTACTS.offices.map((o) => (
              <li key={o.id} className="flex flex-col rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:p-7">
                <h3 className="text-lg font-bold leading-snug text-ink"><Link href={R.office(o.id)} className="transition-colors hover:text-brand-500">Офис AZPO в {o.cityIn}</Link></h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{o.addressRu}</p>
                <p className="mt-auto pt-3 text-[15px]"><a href={CONTACTS.phoneHref} className={`whitespace-nowrap ${link}`}>{CONTACTS.phone}</a></p>
              </li>
            ))}
            <li className="flex flex-col rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:p-7">
              <h3 className="text-lg font-bold leading-snug text-ink">{CONSULATE.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{CONSULATE.address}. Часы {CONSULATE.hours}. Помогает гражданам в Анталии, Алании и Мерсине.</p>
              <p className="mt-auto pt-3 text-[15px] leading-relaxed text-ink/75"><a href={`tel:${CONSULATE.phone.replace(/\s/g, "")}`} className={`whitespace-nowrap ${link}`}>{CONSULATE.phone}</a><br />экстренно <a href={`tel:${CONSULATE.emergency.replace(/\s/g, "")}`} className={`whitespace-nowrap ${link}`}>{CONSULATE.emergency}</a></p>
            </li>
          </ul>
        </section>

        <section className="pt-12">
          <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">Полезные разделы</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {([["Посчитать расходы на покупку", `${R.guidePage("costs")}#calc`], ["Как купить: по шагам", R.guide], ["Цены по городам и районам", R.prices], ["Онлайн-показ квартиры", R.service("online-viewing")]] as const).map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="group flex h-full items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
                  {l}<ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="lead" aria-labelledby="lead-h" className="scroll-mt-7 pt-12 sm:pt-16 lg:scroll-mt-14"><KzLead /></section>

        <div className="mt-10"><Collapsible folded height={200} more="Показать все источники"><RulesSources sources={kzSources} checked={CHECKED} className="" /></Collapsible></div>
      </div>
    </div>
  );
}

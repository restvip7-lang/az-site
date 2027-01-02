import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LeadForm from "@/components/LeadForm";
import { Arrow, SectionHead, mark } from "@/components/ui";
import { listingPath } from "@/lib/catalog";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr, dayLocale, curLang, locale } from "@/lib/lang";
import { JsonLd } from "@/lib/site";
import { SERVICE_BY_SLUG, serviceLd } from "@/lib/services";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { Breadcrumbs, InfoTable, RulesSources } from "@/components/catalog-blocks";
import { Art, type ArtName } from "@/components/art";
import { CitizenPath, CostPicture, FamilyDeed, FitTiles, Folded, Papers, ProofSum, Route, WaitBars, type Tile } from "@/components/infographic";
import { PageJumps } from "@/components/city-page";
import { CITIZEN_TERM_EN, CITIZEN_TERM_RU, RULES_CHECKED, citizenshipSources } from "@/lib/legal";
import { CITIZEN_TERM_DE } from "@/lib/de/legal";
import { CITIZEN_TERM_FA } from "@/lib/fa/legal";
import { CITIZENSHIP, EXAMPLE, citizenshipExample, usdRange } from "@/lib/citizenship";
import { COSTS_CHECKED } from "@/lib/guide/costs";
import { glue, glueAll, perEur } from "@/lib/guide";
import { money } from "@/lib/format";

// Photos and the first blocks come from the old azpo.ru citizenship page; the texts are in lib/citizenship.ts.
// Links and texts depend on the language of the request, so they are built when the page renders.
const forCitizenship = () => listingPath({ deal: "sale", type: "apartments", feature: "citizenship" });

const meta = () => ({
  title: tr("Гражданство Турции за недвижимость 2026: условия и цена", "Turkish citizenship by investment in property 2026"),
  description: tr(
    "Как получить гражданство Турции за недвижимость от $400 000: условия на декабрь 2026, документы, шаги, пример расчёта, семья. Подбор и сопровождение AZPO.",
    "Turkish citizenship by buying property from $400,000: requirements as of December 2026, documents, steps, a cost example, family. Selection and support by AZPO.",
  ),
  alternates: alternates(R.service("citizenship")),
}) satisfies Metadata;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return withSeo(meta(), await seoFor(R.service("citizenship")));
}

// Pictures for the texts of lib/citizenship.ts, in their order.
const GIVES_ART: ArtName[] = ["family", "study", "work", "insurance", "key", "passport"];
const YES_ART: ArtName[] = ["flat", "villa", "several", "build"];
const NO_ART: ArtName[] = ["plot", "share", "foreign", "used"];
const STEPS_ART: ArtName[] = ["check", "valuation", "exchange", "deed", "certificate", "card", "visit"];
const DOCS_ART: ArtName[] = ["abroad", "family", "clean", "certificate", "form", "receipt"];
const tiles = (items: string[][], art: ArtName[]): Tile[] => items.map(([t, d], i) => ({ t, d, art: art[i] }));

const orbit = () => [
  { t: tr("Получить паспорт?", "Get a passport?"), href: "#form-consul", a: -62 },
  { t: tr("Инвестировать?", "Invest?"), href: forCitizenship(), a: 64 },
  { t: tr("Купить недвижимость?", "Buy property?"), href: R.sale, a: 196 },
];

const EXPERTS_RU = [
  { n: "Хайри Йылдырым", r: "Директор Аланийского офиса", img: "/citizenship/hayri.webp", q: "Как директор по продажам, я уделяю особое внимание не только стратегически выгодным локациям и высокому инвестиционному потенциалу, но и возможностям быстрой перепродажи объектов недвижимости в будущем, чтобы наши клиенты могли уверенно вкладываться с максимальной выгодой" },
  { n: "Бахтияр Акиф", r: "Руководитель отдела продаж в Анталии", img: "/citizenship/bakhtiyar.webp", q: "Как менеджер отдела продаж в Анталии, я, Бахтияр Акиф, стремлюсь предложить нашим клиентам объекты с высоким инвестиционным потенциалом, которые не только соответствуют требованиям для получения гражданства, но и обеспечивают уверенность в выгодной перепродаже и стабильном доходе в будущем." },
  { n: "Елена Мирошник", r: "Эксперт по недвижимости", img: "/citizenship/elena-miroshnik.webp", q: "Я живу в Турции более 10 лет и буду рада познакомить вас со всеми преимуществами жизни в этой стране" },
  { n: "Джафер Дуран", r: "Директор по послепродажному обслуживанию", img: "/citizenship/jafer.webp", q: "Для меня главное — внимание к каждому клиенту. Моя цель — не просто продать, а заслужить доверие и рекомендации" },
  { n: "Наталья Юдакова", r: "Эксперт по недвижимости", img: "/citizenship/natalya.webp", q: "Мой подход строится на честности и индивидуальном подходе. Я готова поддерживать вас на каждом этапе, чтобы ваша инвестиция в недвижимость стала максимально выгодной и долгосрочной" },
];
const EXPERTS_EN: typeof EXPERTS_RU = [
  { n: "Hayri Yıldırım", r: "Director of the Alanya office", img: "/citizenship/hayri.webp", q: "As sales director, I pay special attention not only to strategically good locations and high investment potential but also to how quickly a property can be resold in the future, so our clients can invest with confidence and the best return" },
  { n: "Bahtiyar Akif", r: "Head of sales in Antalya", img: "/citizenship/bakhtiyar.webp", q: "As head of sales in Antalya, I aim to offer our clients properties with high investment potential that not only meet the citizenship requirements but also give confidence in a profitable resale and a stable income in the future." },
  { n: "Elena Miroshnik", r: "Property expert", img: "/citizenship/elena-miroshnik.webp", q: "I have lived in Turkey for more than 10 years and will be happy to show you all the advantages of life in this country" },
  { n: "Cafer Duran", r: "After-sales director", img: "/citizenship/jafer.webp", q: "What matters most to me is attention to every client. My goal is not just to sell but to earn trust and recommendations" },
  { n: "Natalya Yudakova", r: "Property expert", img: "/citizenship/natalya.webp", q: "My approach is built on honesty and personal attention. I am ready to support you at every stage so that your property investment is as profitable and long-term as possible" },
];

const date = (iso: string) => new Date(iso).toLocaleDateString(dayLocale(), { timeZone: "UTC" });

const faqLd = (faq: string[][]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export default async function Citizenship({ params }: Props) {
  setLang((await params).lang);
  const turkishFirst = isEn() || curLang() === "de"; // "Turkish citizenship": the country comes first
  const { EXPERT_POINTS, GIVES, WAYS, INVEST, FIT, STEPS, DOCS, COSTS, COST_GROUPS, FAQ } = glueAll(CITIZENSHIP[curLang()]);
  const EXPERTS = EXPERTS_RU.map((ru, i) => ({ ...ru, n: tr(ru.n, EXPERTS_EN[i].n), r: tr(ru.r, EXPERTS_EN[i].r), q: tr(ru.q, EXPERTS_EN[i].q) }));
  const { rates, live } = await perEur();
  const example = citizenshipExample(rates);
  const usd = (r: { min: number; max: number }) => glue(`≈ ${usdRange(r.min, r.max, curLang())}`);
  const groups = COST_GROUPS.map(([h, keys]) => {
    const rows = example.rows.filter((r) => keys.includes(r.key));
    const [min, max] = [rows.reduce((n, r) => n + r.min, 0), rows.reduce((n, r) => n + r.max, 0)];
    return { h, min, max, text: usd({ min, max }) };
  });
  const FOR_CITIZENSHIP = forCitizenship();
  return (
    <div className="overflow-x-clip">
      <JsonLd data={faqLd(FAQ)} />
      <JsonLd data={serviceLd({ ...SERVICE_BY_SLUG.citizenship, description: meta().description }, R.service("citizenship"))} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Услуги", "Services"), href: R.services }, { name: tr("Гражданство за инвестиции", "Citizenship by investment"), href: R.service("citizenship") }]} />
      </div>

      {/* ───────────── Hero with orbiting earth ───────────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-10 pt-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:pt-8">
        <div className="order-2 lg:order-1">
          <h1 className="text-5xl font-bold leading-[0.95] tracking-[-0.045em] text-brand-500 sm:text-7xl lg:text-[5.6rem]">
            <span className={turkishFirst ? "slant" : "font-light"}>{tr("Гражданство", "Turkish", { fa: "شهروندی", de: "Türkische" })}</span>{" "}
            <br />
            <span className={turkishFirst ? "font-light" : "slant"}>{tr("Турции", "citizenship", { fa: "ترکیه", de: "Staats\u00adbürgerschaft" })}</span>{" "}
            <span className="mt-4 block text-2xl font-bold tracking-[-0.02em] sm:text-3xl">{tr("за инвестиции в недвижимость", "by investment in property")}</span>
          </h1>
          <p className="mt-8 max-w-xl text-xl font-bold leading-snug text-brand-500 sm:text-2xl">
            {tr("Обезопасьте свои инвестиции в недвижимость, получив гражданство Турции.", "Secure your property investment by getting Turkish citizenship.")}
          </p>
          <p className="mt-4 max-w-xl text-lg text-ink/75">
            {tr(`Гражданство Турции дают за покупку недвижимости от $400 000 с запретом продажи на 3 года. На время оформления инвестор получает вид на жительство. ${CITIZEN_TERM_RU}`, `Turkey grants citizenship for buying property worth $400,000 or more with a 3-year ban on selling it. The investor gets a residence permit while the application is processed. ${CITIZEN_TERM_EN}`, { fa: `با خرید ملک به ارزش حداقل 400,000 دلار و تعهد به نفروختن آن تا سه سال، می‌توان شهروندی ترکیه را دریافت کرد. سرمایه‌گذار در مدت بررسی پرونده اقامت می‌گیرد. ${CITIZEN_TERM_FA}`, de: `Die Türkei verleiht die Staatsbürgerschaft beim Kauf von Immobilien ab 400.000\u00a0$, wenn Sie sie 3 Jahre lang nicht verkaufen. Während der Antrag bearbeitet wird, erhält der Investor eine Aufenthaltserlaubnis. ${CITIZEN_TERM_DE}` })}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={FOR_CITIZENSHIP} className="btn btn-primary">{tr("Объекты недвижимости", "Properties")} <Arrow /></Link>
            <a href="#form-consul" className="btn btn-ghost">{tr("Получить консультацию", "Get a consultation")}</a>
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2">
          <div className="group relative aspect-square w-[230px] [--r:108px] sm:w-[340px] sm:[--r:190px] lg:w-[440px] lg:[--r:240px]">
            <div className="absolute inset-0 animate-orbit group-hover:[animation-play-state:paused]">
              <Image src="/citizenship/earth.webp" alt="" fill priority sizes="(max-width: 640px) 230px, 440px" className="object-contain" />
              {orbit().map((o) => (
                <Link
                  key={o.t}
                  href={o.href}
                  className="absolute left-1/2 top-1/2"
                  style={{ transform: `translate(-50%, -50%) rotate(${o.a}deg) translateY(calc(var(--r) * -1)) rotate(${-o.a}deg)` }}
                >
                  <span className="glass block animate-orbit-rev whitespace-nowrap rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-ink shadow-[0_10px_30px_-12px_rgb(22_52_87/0.5)] ring-1 ring-white transition-colors hover:bg-sky group-hover:[animation-play-state:paused] sm:px-5 sm:py-3 sm:text-lg">
                    {o.t}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <PageJumps
          items={[
            ["path", tr("Сроки", "Timeline")],
            ["fit", tr("Какой объект подходит", "Which property qualifies")],
            ["steps", tr("Как оформить", "How to apply")],
            ["documents", tr("Документы", "Documents")],
            ["cost", tr("Пример расчёта", "Cost example")],
            ["faq", tr("Вопросы и ответы", "Questions and answers")],
          ]}
        />
      </div>

      {/* ───────────── The whole path in one picture ───────────── */}
      <section id="path" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-12 sm:px-6 lg:pt-16">
        <SectionHead title={tr("От покупки квартиры до паспорта Турции", "From buying an apartment to a Turkish passport")} sub={tr("Квартира остаётся вашей, через 3 года её можно продать", "The apartment stays yours, and you can sell it after 3 years")} />
        <CitizenPath />
      </section>

      {/* ───────────── Expert selection ───────────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-20 sm:px-6 lg:grid-cols-2 lg:pt-28" aria-labelledby="expert-selection">
        <div>
          <h2 id="expert-selection" className="text-[2rem] font-bold leading-[1.02] tracking-[-0.03em] text-brand-500 sm:text-5xl">
            {mark(tr("Экспертный подбор *недвижимости*", "Expert selection of *property*"))}
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ink/80">
            {tr("Для гражданства подходит не любая квартира за $400 000. Мало цены: важно, кто сейчас собственник, участвовал ли объект в программе раньше и что покажет оценка. Мы проверяем это до задатка и показываем только то, что пройдёт проверку кадастра и что потом можно продать.", "Not every $400,000 apartment works for citizenship. The price is not enough: it matters who owns the property now, whether it has been used in the programme before and what the valuation shows. We check this before the deposit and show only properties that will pass the land registry's check and can be resold later.")}
          </p>
          <hr className="my-8 border-brand-500/60" />
          <ul className="relative space-y-4 ps-12">
            <li aria-hidden className="absolute bottom-0 start-0 top-0 flex w-8 flex-col items-center gap-2">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-slate-400"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5" /></svg>
              <span className="w-0 flex-1 border-s-2 border-dashed border-brand-500" />
            </li>
            {EXPERT_POINTS.map((p) => (
              <li key={p} className="reveal text-lg font-bold text-brand-500 sm:text-xl">{p}</li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[540px]">
          <Image src="/citizenship/expert-selection.webp" alt={tr("Экспертный подбор недвижимости", "Expert selection of property")} width={1200} height={1281} sizes="(max-width: 1024px) 90vw, 540px" className="hidden h-auto w-full lg:block" />
          <Image src="/citizenship/expert-selection-phone.webp" alt={tr("Экспертный подбор недвижимости", "Expert selection of property")} width={900} height={1095} sizes="90vw" className="h-auto w-full lg:hidden" />
        </div>
      </section>

      {/* ───────────── What citizenship gives ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:pt-32">
        <h2 className="text-center text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] text-brand-500 sm:text-5xl lg:text-end">
          {mark(tr("Что даёт турецкое *гражданство*", "What Turkish *citizenship* gives you"))}
        </h2>
        <div className="mt-12 grid items-center gap-4 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-6">
          <div className="order-2 grid gap-4 lg:order-1">
            {GIVES.slice(0, 3).map((g, i) => <GiveCard key={g.t} {...g} art={GIVES_ART[i]} />)}
          </div>
          <div className="relative order-1 mx-auto aspect-[1400/966] w-full max-w-[560px] lg:order-2">
            <Image src="/citizenship/azpo-sign.webp" alt="" fill sizes="(max-width: 1024px) 90vw, 480px" className="object-contain" />
            <div className="absolute bottom-0 left-1/2 aspect-[900/1196] w-[52%] -translate-x-1/2">
              <Image src="/citizenship/support-woman.webp" alt={tr("Специалист AZPO по гражданству", "AZPO citizenship specialist")} fill sizes="(max-width: 1024px) 50vw, 260px" className="object-contain object-bottom" />
            </div>
          </div>
          <div className="order-3 grid gap-4">
            {GIVES.slice(3).map((g, i) => <GiveCard key={g.t} {...g} art={GIVES_ART[i + 3]} />)}
          </div>
        </div>
      </section>

      {/* ───────────── Ways to get citizenship ───────────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-24 sm:px-6 lg:grid-cols-[7fr_5fr] lg:pt-32">
        <div className="grid gap-5">
          <div className="hatch rounded-[40px] bg-white/80 p-6 sm:p-8">
            <h3 className="text-xl font-bold text-ink sm:text-2xl">{tr("Как получить гражданство Турции?", "How to get Turkish citizenship?")}</h3>
            <WaitBars ways={WAYS} />
          </div>
          <div className="rounded-[40px] bg-brand-500 p-6 text-white sm:p-8">
            <h3 className="text-xl font-bold sm:text-2xl">{tr("Гражданство через инвестиции", "Citizenship by investment")}</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {INVEST.map((w, i) => (
                <li key={w} className={`flex gap-3 rounded-[20px] p-3 ${i === 0 ? "bg-sky text-ink" : "bg-white/10"}`}>
                  <span className="text-sm font-bold tabular-nums opacity-70">0{i + 1}</span>
                  <span className="font-bold leading-snug">{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="relative mx-auto aspect-[1200/1171] w-full max-w-[480px]">
          <Image src="/citizenship/azpo-reflex.webp" alt="" fill sizes="(max-width: 1024px) 90vw, 480px" className="object-contain" />
          <div className="absolute left-1/2 top-[48%] aspect-[900/1108] w-[78%] -translate-x-1/2 -translate-y-1/2">
            <Image src="/citizenship/support-man.webp" alt={tr("Консультант AZPO", "AZPO consultant")} fill sizes="(max-width: 1024px) 70vw, 380px" className="object-contain" />
          </div>
        </div>
      </section>

      {/* ───────────── What qualifies ───────────── */}
      <section id="fit" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={tr("Какая недвижимость подходит для гражданства", "Which property qualifies for citizenship")} sub={tr("По правилам земельного кадастра Турции (TKGM)", "Under the rules of the Turkish land registry (TKGM)")} />
        <ProofSum />
        <FitTiles yes={tiles(FIT.yes, YES_ART)} no={tiles(FIT.no, NO_ART)} />
        <div className="pt-16 sm:pt-20">
          <SectionHead title={tr("На кого записывать квартиру", "Whose name goes in the deed")} />
          <FamilyDeed kind="citizenship" />
        </div>
      </section>

      {/* ───────────── Steps and papers ───────────── */}
      <section id="steps" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={tr("Как получить гражданство Турции за недвижимость", "How to get Turkish citizenship by buying property")} sub={tr(CITIZEN_TERM_RU, CITIZEN_TERM_EN, { fa: CITIZEN_TERM_FA, de: CITIZEN_TERM_DE })} />
        <Route four steps={STEPS} art={STEPS_ART} finish={{ art: "passport", t: tr("Паспорт Турции", "Turkish passport"), d: tr("вам, супругу и детям до 18 лет", "for you, your spouse and children under 18") }} />
        <div id="documents" className="scroll-mt-28 pt-16 sm:pt-20">
          <SectionHead title={tr("Документы для гражданства", "Documents for citizenship")} />
          <Papers items={DOCS} art={DOCS_ART} />
        </div>
      </section>

      {/* ───────────── Example of the costs ───────────── */}
      <section id="cost" className="mx-auto max-w-4xl scroll-mt-28 px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={glue(tr("Сколько стоит гражданство Турции: пример на $400 000", "How much Turkish citizenship costs: an example for $400,000"))} />
        <CostPicture price={EXAMPLE.price} priceText={(curLang() === "fa" || curLang() === "de" ? money(EXAMPLE.price, "USD") : `$${EXAMPLE.price.toLocaleString(locale())}`)} extra={example.max} extraText={usd(example)} rows={groups} />
        <Folded open={tr("Все расходы таблицей", "All the costs in a table")}>
          <InfoTable
            sums
            rows={[
              [<Cost key="p" t={tr("Квартира, цена в ТАПУ", "Apartment, the deed price")} d={tr("остаётся вашей собственностью", "it stays your property")} />, (curLang() === "fa" || curLang() === "de" ? money(EXAMPLE.price, "USD") : `$${EXAMPLE.price.toLocaleString(locale())}`)],
              ...example.rows.map((r) => [<Cost key={r.key} t={COSTS[r.key][0]} d={COSTS[r.key][1]} />, usd(r)]),
            ]}
            total={[tr("Итого сверх цены", "Total on top of the price"), usd(example)]}
          />
        </Folded>
        <p className="mt-4 text-pretty text-sm leading-relaxed text-slate-600">
          {tr(
            `Пример для готовой квартиры 100 м² и семьи из трёх человек. Тарифы на январь 2027 года, лиры пересчитаны в доллары по курсу ${live ? "на сегодня" : `на ${date(COSTS_CHECKED)}`}. Сюда не входят пошлина за ВНЖ (она зависит от гражданства), перевод семейных документов и услуги агентства и юриста: эти суммы назовём до задатка. `,
            `An example for a finished 100 m² apartment and a family of three. Tariffs as of January 2027, lira converted to dollars at ${live ? "today's rate" : `the rate of ${date(COSTS_CHECKED)}`}. It does not include the residence permit fee (it depends on your citizenship), translations of family documents and the services of the agency and a lawyer: we name these amounts before the deposit. `, { fa: `نمونه برای آپارتمان آمادهٔ 100 متری و خانوادهٔ سه‌نفره. تعرفه‌های ژانویهٔ 2027؛ مبالغ لیری با ${live ? "نرخ امروز" : `نرخ ${date(COSTS_CHECKED)}`} به دلار تبدیل شده است. عوارض اقامت (به تابعیت شما بستگی دارد)، ترجمهٔ مدارک خانوادگی و دستمزد آژانس و وکیل در این محاسبه نیست: این مبالغ را پیش از پرداخت بیعانه اعلام می‌کنیم. `, de: `Beispiel für eine fertige Wohnung mit 100\u00a0m² und eine dreiköpfige Familie. Tarife Stand Januar 2027, Lira zum ${live ? "heutigen Kurs" : `Kurs vom ${date(COSTS_CHECKED)}`} in Dollar umgerechnet. Nicht enthalten sind die Gebühr für die Aufenthaltserlaubnis (sie hängt von Ihrer Staatsangehörigkeit ab), die Übersetzung der Familienurkunden sowie die Leistungen von Agentur und Juristen: Diese Beträge nennen wir vor der Anzahlung. ` },
          )}
          <Link href={R.guidePage("costs")} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{tr("Посчитать расходы для своей цены", "Work out the costs for your price")}</Link>
        </p>
      </section>

      {/* ───────────── Expert opinion ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={tr("Мнение эксперта", "Expert opinion")} />
        <div className="grid gap-8 lg:gap-6">
          {EXPERTS.map((e, i) => (
            <figure key={e.n} className={`reveal flex flex-col items-center lg:items-center ${i % 2 ? "lg:flex-row-reverse" : "lg:flex-row"}`}>
              <div className="relative z-10 shrink-0 rounded-full border-4 border-dashed border-brand-500/50 p-2 sm:p-3">
                <div className="relative h-40 w-40 overflow-hidden rounded-full bg-brand-500/25 sm:h-52 sm:w-52 lg:h-60 lg:w-60">
                  <Image src={e.img} alt={e.n} fill sizes="240px" className="object-cover object-top" />
                </div>
              </div>
              <div className={`-mt-6 flex w-full flex-col gap-4 bg-gradient-to-r rtl:bg-gradient-to-l from-brand-200 to-sand p-6 sm:flex-row sm:items-center lg:mt-0 lg:py-8 ${i % 2 ? "rounded-[36px] lg:-me-10 lg:rounded-e-none lg:bg-gradient-to-l lg:rtl:bg-gradient-to-r lg:ps-10 lg:pe-16" : "rounded-[36px] lg:-ms-10 lg:rounded-s-none lg:ps-16"}`}>
                <figcaption className="shrink-0 text-brand-500 sm:w-56">
                  <b className="block text-xl font-bold">{e.n}</b>
                  <span className="text-sm font-bold">{e.r}</span>
                </figcaption>
                <span aria-hidden className="hidden h-16 w-0.5 shrink-0 bg-brand-500 sm:block" />
                <blockquote className="text-brand-500/90 sm:text-lg">
                  <span aria-hidden className="me-1 text-3xl font-bold leading-none text-brand-500">“</span>
                  {e.q}
                </blockquote>
              </div>
            </figure>
          ))}
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <section id="faq" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={tr("Вопросы и ответы", "Questions and answers")} />
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-[20px] bg-white p-5 ring-1 ring-brand-500/10 open:ring-brand-500/40 sm:p-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-500 text-white transition-[rotate,background-color,color] duration-200 ease-out group-open:rotate-45 group-open:bg-sky group-open:text-ink">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                </span>
              </summary>
              <p className="mt-4 leading-relaxed text-ink/75">{a}</p>
            </details>
          ))}
        </div>
        <RulesSources sources={citizenshipSources()} checked={RULES_CHECKED()} />
      </section>

      {/* ───────────── Consultation form ───────────── */}
      <section id="form-consul" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24 sm:px-6 lg:pt-32">
        <SectionHead title={tr("Оставить заявку на консультацию", "Request a consultation")} align="right" />
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 rounded-[40px] bg-white p-6 sm:p-10 lg:order-1">
            <p className="mb-6 text-xl font-bold text-brand-500">{tr("Напишите нам удобным для вас способом", "Contact us whichever way suits you")}</p>
            <LeadForm form="citizenship" context="гражданство Турции" />
          </div>
          <div className="relative order-1 mx-auto aspect-square w-full max-w-[440px] lg:order-2">
            <Image src="/citizenship/form.webp" alt="" fill sizes="(max-width: 1024px) 90vw, 440px" className="object-contain" />
            <p className="glass absolute start-0 top-6 rounded-full bg-white/75 px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-white sm:text-base">{tr("Не нашли ответ на ваш вопрос?", "Didn't find an answer to your question?")}</p>
            <p className="glass absolute end-0 top-1/2 max-w-[15rem] -translate-y-1/2 rounded-[22px] bg-white/75 px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-white sm:text-base">{tr("Наши специалисты ответят на все ваши вопросы", "Our specialists will answer all your questions")}</p>
            <a href="#form-consul" className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white sm:text-base">{tr("Оставить заявку на консультацию", "Request a consultation")}</a>
          </div>
        </div>
      </section>
    </div>
  );
}

function GiveCard({ t, d, art }: { t: string; d: string; art: ArtName }) {
  return (
    <div className="reveal flex items-center gap-4 rounded-[20px] bg-white/80 p-5 ring-1 ring-white backdrop-blur">
      <Art name={art} size={60} />
      <div>
        <h3 className="font-bold leading-snug text-brand-500 sm:text-lg">{t}</h3>
        <p className="mt-1 text-[15px] leading-snug text-ink/80">{d}</p>
      </div>
    </div>
  );
}

/** A line of the cost example: what it is, and a remark under it. */
function Cost({ t, d }: { t: string; d: string }) {
  return <>{t}<span className="mt-0.5 block text-sm font-normal text-ink/60">{d}</span></>;
}

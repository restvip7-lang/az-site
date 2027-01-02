import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listingPath } from "@/lib/catalog";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { NOT_EN, alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { curLang, isEn, setLang, topicHere, tr } from "@/lib/lang";
import { photoOg } from "@/lib/og-default";
import { OWN_PAGE, SERVICES, SERVICE_BY_SLUG, serviceHref, serviceLd, servicesHere } from "@/lib/services";
import { JsonLd } from "@/lib/site";
import { seoFor, withSeo } from "@/lib/admin/seo";
import LeadForm from "@/components/LeadForm";
import { Breadcrumbs, Faq, InfoTable, RulesSources } from "@/components/catalog-blocks";
import { glueAll } from "@/lib/guide";
import { RULES_CHECKED, residenceSources } from "@/lib/legal";
import { MessengerIcon } from "@/components/icons";
import { ArrowDot, Check, SectionHead, mark } from "@/components/ui";
import { Art, type ArtName } from "@/components/art";
import { PageJumps } from "@/components/city-page";
import { FamilyDeed, FitTiles, Folded, Papers, PermitLife, PermitTerms, PriceStairs, Route } from "@/components/infographic";

// Citizenship and the transfer have their own pages; the other services are rendered from lib/services.
export function generateStaticParams() {
  return SERVICES.filter((s) => !OWN_PAGE.has(s.slug)).map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ lang: string; slug: string }> };

const find = (slug: string) => {
  const s = SERVICE_BY_SLUG[slug];
  return !s || OWN_PAGE.has(s.slug) || (isEn() && s.ruOnly) ? undefined : s;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  setLang(lang);
  const s = find(slug);
  if (!s) return {};
  const url = R.service(s.slug);
  return withSeo(
    {
      title: { absolute: `${s.title} | AZPO Estate` },
      description: s.description,
      alternates: alternates(url, s.ruOnly ? NOT_EN : undefined),
      openGraph: { title: s.title, description: s.description, url, images: [photoOg(s.photo)] },
    },
    await seoFor(url),
  );
}

/** Pictures for the texts of a service, in their order; the services without them keep the plain cards. */
const PICTURES: Record<string, { checks: ArtName[]; steps: ArtName[]; docs: ArtName[] }> = {
  "residence-permit": {
    checks: ["check", "bank", "certificate", "form", "visit", "renew"],
    steps: ["talk", "check", "key", "family", "visit", "post"],
    docs: ["form", "abroad", "deed", "flat", "photo", "insurance", "bank", "post", "receipt", "family"],
  },
};

/** Catalogue landings that fit each service. */
const related = (): Record<string, [string, string][]> => {
  const apts = (feature?: string, city?: string) => listingPath({ city, deal: "sale", type: "apartments", feature });
  return {
    "viewing-tour": [
      [tr("Квартиры в Алании", "Apartments in Alanya"), apts(undefined, "alanya")],
      [tr("Квартиры в Анталии", "Apartments in Antalya"), apts(undefined, "antalya")],
      [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
      [tr("Виллы", "Villas"), listingPath({ deal: "sale", type: "villas" })],
    ],
    "online-viewing": [
      [tr("Квартиры от застройщика", "Apartments from the developer"), apts("from-developer")],
      [tr("Вторичное жильё", "Resale homes"), apts("resale")],
      [tr("Квартиры с видом на море", "Apartments with a sea view"), apts("sea-view")],
      [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
    ],
    "legal-consultation": [
      [tr("Вторичное жильё", "Resale homes"), apts("resale")],
      [tr("Квартиры под ВНЖ", "Apartments for a residence permit"), apts("residence-permit")],
      [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
    ],
    "residence-permit": [
      [tr("Квартиры под ВНЖ", "Apartments for a residence permit"), apts("residence-permit")],
      [tr("Квартиры в Алании", "Apartments in Alanya"), apts(undefined, "alanya")],
      [tr("Квартиры в Анталии", "Apartments in Antalya"), apts(undefined, "antalya")],
      [tr("Виллы", "Villas"), listingPath({ deal: "sale", type: "villas" })],
    ],
    "due-diligence": [
      [tr("Вторичное жильё", "Resale homes"), apts("resale")],
      [tr("Квартиры от застройщика", "Apartments from the developer"), apts("from-developer")],
      [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
    ],
    "after-sales": [
      [tr("Квартиры для инвестиций", "Apartments for investment"), apts("investment")],
      [tr("Квартиры 1+1", "1+1 apartments"), apts("1-bedroom")],
      [tr("Квартиры с видом на море", "Apartments with a sea view"), apts("sea-view")],
    ],
  };
};

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  setLang(lang);
  const found = find(slug);
  if (!found) notFound();
  const s = glueAll(found);
  const url = R.service(s.slug);
  const rel = related()[s.slug];
  const others = servicesHere().filter((x) => x.slug !== s.slug);
  const seo = await seoFor(url);
  const art = PICTURES[s.slug];
  const tables = s.tables?.map((t) => (
    <InfoTable
      key={t.id}
      id={art ? undefined : t.id}
      title={art ? undefined : t.h}
      head={t.head}
      rows={t.rows}
      note={(t.note || t.link) && <>{t.note} {t.link && <Link href={R.service(t.link[1])} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{t.link[0]}</Link>}</>}
      className={art ? "" : "pt-12 sm:pt-16"}
    />
  ));

  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd data={serviceLd(s, url)} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Услуги", "Services"), href: R.services }, { name: s.name, href: url }]} />
      </div>

      {/* ───────────── Hero ───────────── */}
      <section className="px-2 sm:px-4">
        <div className="mx-auto grid max-w-[1600px] gap-2 lg:grid-cols-[1.08fr_1fr]">
          <div className="relative isolate flex flex-col justify-between overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:min-h-[620px] lg:p-14">
            <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
            <div aria-hidden className="absolute -bottom-32 end-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
            <div>
              <p className="eyebrow text-sky">{tr("Услуги AZPO", "AZPO services")}</p>
              <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl">{seo?.h1 ?? s.h1 ?? s.name}</h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-white/85">{seo?.intro ?? s.lead}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#service-form" className="btn group bg-white text-brand-700 shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] hover:bg-brand-50">
                  {tr("Получить консультацию", "Get a consultation")}
                  <ArrowDot className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </a>
                <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn text-white ring-1 ring-white/35 hover:bg-white/10">
                  <MessengerIcon name="whatsapp" size={18} />{tr("WhatsApp", "WhatsApp")}
                </a>
              </div>
            </div>
            {s.facts && (
              <dl className="mt-10 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:gap-6">
                {s.facts.map(([v, l]) => (
                  <div key={v}>
                    <dt className="sr-only">{l}</dt>
                    <dd className="text-lg font-bold leading-tight tracking-tight sm:text-2xl">{v}</dd>
                    <dd className="mt-1 text-[13px] leading-snug text-white/70 sm:text-sm">{l}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[32px] bg-brand-900 sm:min-h-[520px] sm:rounded-[40px]">
            <Image src={s.photo} alt={s.photoAlt} fill priority sizes="(max-width: 1024px) 100vw, 780px" className="object-cover" />
            {s.badge && (
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[22px] bg-white/92 p-3 pe-5 shadow-[0_16px_40px_-20px_rgb(0_0_0/0.6)] backdrop-blur sm:inset-x-auto sm:bottom-6 sm:start-6 sm:p-4 sm:pe-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-500 text-white"><Check /></span>
                <span>
                  <span className="block font-bold leading-tight text-ink">{s.badge[0]}</span>
                  <span className="block text-sm text-ink/65">{s.badge[1]}</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* ───────────── Conditions ───────────── */}
        {s.slug === "residence-permit" && tables ? <PermitRules titles={s.tables!.map((t) => t.h)} tables={tables} /> : tables}

        {/* ───────────── What is included ───────────── */}
        {s.checks && (
          <section className="pt-16 sm:pt-24">
            <SectionHead title={s.checks.h} sub={s.checksSub} />
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {s.checks.items.map(([h, d], i) => (
                <li key={h} className={`reveal rounded-[28px] bg-white ring-1 ring-brand-500/8 sm:p-7 ${art ? "flex gap-4 p-4 sm:block" : "p-6"}`}>
                  {art ? <Art name={art.checks[i]} className="h-14 w-14 sm:h-[72px] sm:w-[72px]" /> : <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-brand-500 text-white"><Check /></span>}
                  <div>
                    <h3 className={`text-lg font-bold leading-snug text-ink ${art ? "sm:mt-5" : "mt-5"}`}>{h}</h3>
                    <p className={`text-pretty text-[15px] leading-relaxed text-ink/70 ${art ? "mt-1 sm:mt-2" : "mt-2"}`}>{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ───────────── Steps ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={mark(tr("Как мы *работаем*", "How we *work*"))} />
          {art ? <Route steps={s.steps} art={art.steps} /> : (
            <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {s.steps.map(([h, d], i) => (
                <li key={h} className="reveal rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8">
                  <span className="text-5xl font-bold tabular-nums leading-none tracking-tight text-sky">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{h}</h3>
                  <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/70">{d}</p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* ───────────── Papers ───────────── */}
        {s.docs && (
          <section id="documents" className="scroll-mt-28 pt-16 sm:pt-24">
            <SectionHead title={s.docs.h} />
            <Papers items={s.docs.items} art={art.docs} note={s.docs.note} />
          </section>
        )}

        {/* ───────────── Timing and cost ───────────── */}
        {s.terms.length > 0 && (
          <section className="pt-16 sm:pt-24">
            <div className="grid gap-6 rounded-[32px] bg-sand p-6 sm:rounded-[40px] sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
              <div>
                <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.6rem]">{mark(tr("Сроки и *стоимость*", "Timing and *cost*"))}</h2>
                <p className="mt-3 max-w-sm text-pretty text-ink/70">{tr("Точные сроки и цену для вашего случая назовёт специалист AZPO на консультации.", "An AZPO specialist will give the exact timing and price for your case at the consultation.")}</p>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                {s.terms.map(([h, d]) => (
                  <div key={h} className="rounded-[24px] bg-white p-6">
                    <dt className="eyebrow text-brand-500">{h}</dt>
                    <dd className="mt-2 text-pretty leading-relaxed text-ink/85">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* ───────────── Matching properties ───────────── */}
        {rel && (
          <section className="pt-12">
            <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Подходящие объекты", "Matching properties")}</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {rel.map(([l, h]) => (
                <li key={h}>
                  <Link href={h} className="group flex items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
                    {l}
                    <ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ───────────── Form ───────────── */}
        <section id="service-form" className="scroll-mt-28 pt-16 sm:pt-24">
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
            <div className="rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-9">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr("Обсудим вашу задачу", "Let's discuss your case")}</h2>
              <p className="mb-6 mt-2 text-ink/65">{tr("Оставьте телефон: специалист AZPO ответит в WhatsApp или Telegram.", "Leave your phone number: an AZPO specialist will reply on WhatsApp or Telegram.")}</p>
              <LeadForm form="service" context={topicHere(() => SERVICE_BY_SLUG[slug].name)} />
            </div>
            <aside className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-8 lg:sticky lg:top-28">
              <div aria-hidden className="absolute -end-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
              <p className="text-xl font-bold">{tr("Удобнее написать?", "Prefer to message?")}</p>
              <p className="mt-2 text-pretty text-white/80">{tr("Опишите задачу в мессенджере, и специалист AZPO ответит.", "Describe your case in a messenger, and an AZPO specialist will reply.")}</p>
              <div className="mt-6 grid gap-2.5">
                <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />{tr("WhatsApp", "WhatsApp")}</a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />{tr("Telegram", "Telegram")}</a>
                <a href={lineOf(curLang()).phoneHref} className="btn justify-start bg-white/10 tabular-nums text-white ring-1 ring-white/25 hover:bg-white/15"><MessengerIcon name="phone" size={18} /><span dir="ltr">{lineOf(curLang()).phone}</span></a>
              </div>
            </aside>
          </div>
        </section>

        <Faq items={s.faq} />
        {s.slug === "residence-permit" && <RulesSources sources={residenceSources()} checked={RULES_CHECKED()} className="mt-6" />}

        {/* ───────────── Other services ───────────── */}
        <section className="pt-16 sm:pt-20">
          <SectionHead
            title={mark(tr("Другие *услуги*", "Other *services*"))}
            action={<Link href={R.services} className="group inline-flex items-center gap-2 font-bold text-brand-500">{tr("Все услуги AZPO", "All AZPO services")}<ArrowDot className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" /></Link>}
          />
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={serviceHref(o.slug, R)} className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-brand-500/8 transition-shadow duration-200 hover:shadow-[0_18px_40px_-26px_rgb(22_52_87/0.55)]">
                  <span className="relative block aspect-[4/3] overflow-hidden bg-brand-900">
                    <Image src={o.photo} alt="" fill sizes="(max-width: 1024px) 50vw, 300px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                  </span>
                  <span className="flex flex-1 flex-col p-4 sm:p-5">
                    <span className="font-bold leading-snug text-ink group-hover:text-brand-500">{o.menu ?? o.name}</span>
                    {o.hint && <span className="mt-1 text-sm leading-snug text-ink/60">{o.hint}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {s.draft && <p className="mt-10 text-xs text-slate-500">{tr("Информация на странице общая и не заменяет консультацию по вашей ситуации.", "The information on this page is general and does not replace advice on your own case.")}</p>}
      </div>
    </div>
  );
}

/** The rules of the residence permit as pictures, with the full tables folded under them. */
function PermitRules({ titles, tables }: { titles: string[]; tables: React.ReactNode[] }) {
  const part = "scroll-mt-28 pt-14 sm:pt-20";
  return (
    <>
      <div className="pt-8">
        <PageJumps
          items={[
            ["conditions", tr("Условия", "Rules")],
            ["family", tr("ВНЖ для семьи", "Family")],
            ["compare", tr("На 2, 3 или 5 лет", "2, 3 or 5 years")],
            ["timing", tr("Сроки и продление", "Timing and renewal")],
            ["documents", tr("Документы", "Documents")],
            ["faq", tr("Вопросы", "Questions")],
          ]}
        />
      </div>
      <section id="conditions" className="scroll-mt-28 pt-4 sm:pt-8">
        <SectionHead title={titles[0]} sub={tr("Что даёт цена, записанная в ТАПУ", "What the price written in the deed gives you")} />
        <PriceStairs />
        <div className="pt-10 sm:pt-14">
          <FitTiles
            yes={[{ art: "flat", t: tr("Квартира", "Apartment") }, { art: "villa", t: tr("Вилла", "Villa") }]}
            no={[{ art: "plot", t: tr("Земля", "Land") }, { art: "shop", t: tr("Магазин", "Shop") }, { art: "office", t: tr("Офис", "Office") }]}
            short
          />
        </div>
        <Folded open={tr("Все условия таблицей", "All the rules in a table")}>{tables[0]}</Folded>
      </section>
      <section id="family" className={part}>
        <SectionHead title={tr("Как получить ВНЖ всей семье", "How the whole family gets residence permits")} sub={tr("Важно, кто записан в ТАПУ", "It depends on who is in the deed")} />
        <FamilyDeed kind="permit" />
      </section>
      <section id="compare" className={part}>
        <SectionHead title={titles[1]} sub={tr("На сколько лет дают карту и за какие вложения", "How long the card lasts and what you invest in")} />
        <PermitTerms />
        <Folded open={tr("Сравнить в таблице", "Compare in a table")}>{tables[1]}</Folded>
      </section>
      <section id="timing" className={part}>
        <SectionHead title={tr("Сколько ждать ВНЖ и когда продлевать", "How long it takes and when to renew")} />
        <PermitLife />
      </section>
    </>
  );
}

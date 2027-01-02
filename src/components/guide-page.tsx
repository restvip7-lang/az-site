import Image from "next/image";
import Link from "next/link";
import { CONTACTS } from "@/lib/contacts";
import { seoFor } from "@/lib/admin/seo";
import { COSTS_CHECKED } from "@/lib/guide/costs";
import { guideChecked, guideMenu, guidePage, perEur, type GuideSlug } from "@/lib/guide";
import { isEn, tr, curLang } from "@/lib/lang";
import { Markdown, headingId, parseBlocks, plainText } from "@/lib/markdown";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import Collapsible from "./Collapsible";
import CostCalc from "./CostCalc";
import { ServiceIcon } from "./Header";
import LeadForm from "./LeadForm";
import { Breadcrumbs, Faq, RulesSources } from "./catalog-blocks";
import { PageJumps } from "./city-page";
import { MessengerIcon } from "./icons";
import { ArrowDot } from "./ui";

/** A part without a table shows this many pixels; one of more than FOLD_CHARS arrives folded. */
const FOLD_HEIGHT = 290;
const FOLD_CHARS = 1000;

/** The body by its «## » headings. */
const sectionsOf = (body: string) =>
  body.trim().split(/^## /m).filter((s) => s.trim()).map((s) => {
    const [h, ...rest] = s.split("\n");
    const md = rest.join("\n").trim();
    return { h: h.trim(), id: headingId(h), md, table: /^\|/m.test(md), long: plainText(md).length > FOLD_CHARS };
  });

/** A page of the buyer's guide: a short answer, the facts, the parts of the text and the way to ask. */
export default async function GuideView({ slug }: { slug: GuideSlug }) {
  const p = await guidePage(slug);
  const url = R.guidePage(slug);
  const seo = await seoFor(url);
  const menu = guideMenu();
  const sections = sectionsOf(p.body);
  const { rates, live } = slug === "costs" ? await perEur() : { rates: null, live: false };
  const jumps: [string, string][] = [
    ...(slug === "costs" ? [["calc", tr("Калькулятор", "Calculator")] as [string, string]] : []),
    ...(p.steps ? [["steps", tr("Порядок по шагам", "Step by step")] as [string, string]] : []),
    ...sections.map((s) => [s.id, s.h] as [string, string]),
    ["faq", tr("Вопросы", "Questions")],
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
          image: absUrl("/img/dest/alanya.webp"),
          datePublished: COSTS_CHECKED,
          dateModified: COSTS_CHECKED,
          author: { "@id": `${SITE_URL}/#organization` },
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs
          items={[
            { name: tr("Главная", "Home"), href: R.home },
            { name: tr("Покупателю", "Buyer's guide"), href: R.guide },
            ...(slug ? [{ name: menu.find((m) => m.slug === slug)!.label, href: url }] : []),
          ]}
        />
      </div>

      {/* ───────────── Short answer ───────────── */}
      <section className="px-2 sm:px-4">
        <div className={`mx-auto grid max-w-[1600px] gap-2 ${slug ? "" : "lg:grid-cols-[1.25fr_1fr]"}`}>
          <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:p-14">
            <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
            <div aria-hidden className="absolute -bottom-32 end-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
            <div className={slug ? "grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-14" : ""}>
              <div>
                <h1 className="text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{seo?.h1 ?? p.h1}</h1>
                <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{seo?.intro ?? p.lead}</p>
                <p className="mt-4 text-sm text-white/65">{tr("Правила и суммы проверены", "Rules and amounts checked on")} {guideChecked()}</p>
              </div>
              <dl className={`grid gap-x-6 gap-y-5 border-t border-white/15 pt-6 ${slug ? "sm:grid-cols-3 lg:grid-cols-1 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0" : "mt-8 grid-cols-2 sm:grid-cols-4"}`}>
                {p.facts.map(([v, l]) => (
                  <div key={l} className="flex flex-col-reverse justify-end">
                    <dt className="mt-1 text-[13px] leading-snug text-white/70 sm:text-sm">{l}</dt>
                    <dd className="text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-2xl">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          {!slug && (
            <div className="relative hidden min-h-[320px] overflow-hidden rounded-[40px] bg-brand-900 lg:block">
              <Image src="/img/dest/alanya.webp" alt={tr("Алания, пляж Клеопатра", "Alanya, Cleopatra Beach")} fill priority sizes="(max-width: 1024px) 1px, 700px" className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* ───────────── The guide ───────────── */}
        <nav aria-label={tr("Справочник покупателя", "Buyer's guide")} className="mt-5">
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0.5 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
            {menu.map((m) => (
              <li key={m.slug} className="shrink-0 lg:shrink">
                <Link href={m.href} aria-current={m.slug === slug ? "page" : undefined} className="flex h-full items-center gap-2.5 rounded-[18px] bg-white px-4 py-3 text-sm font-bold leading-snug text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow,background-color] hover:text-brand-500 hover:ring-brand-500/40 aria-[current=page]:bg-brand-500 aria-[current=page]:text-white">
                  <ServiceIcon slug={m.icon} className="shrink-0" />
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {rates && (
          <div className="mt-6">
            <CostCalc
              perEur={rates}
              rateNote={live
                ? tr(`Курс Банка России: 1 € = ${rates.TRY.toFixed(1).replace(".", ",")} ₺.`, `Bank of Russia rates: €1 = TRY ${rates.TRY.toFixed(1)}.`, { fa: `نرخ بانک مرکزی روسیه: 1 یورو = ${rates.TRY.toFixed(1)} لیر.` })
                : tr(`Курс на ${guideChecked()}: 1 € = ${rates.TRY} ₺.`, `Rates of ${guideChecked()}: €1 = TRY ${rates.TRY}.`, { fa: `نرخ ${guideChecked()}: 1 یورو = ${rates.TRY} لیر.` })}
            />
          </div>
        )}

        <div className="mt-8 lg:hidden"><PageJumps items={jumps} /></div>

        {/* ───────────── Steps ───────────── */}
        {p.steps && (
          <section id="steps" aria-labelledby="steps-h" className="scroll-mt-28 pt-2 lg:pt-14">
            <h2 id="steps-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Покупка по шагам", "The purchase, step by step")}</h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
              {p.steps.map((s, i) => (
                <li key={s.h} className="grid grid-cols-[2.25rem_1fr] content-start rounded-[24px] bg-white p-5 ring-1 ring-brand-500/8 sm:block sm:rounded-[28px] sm:p-6">
                  <span aria-hidden className="text-3xl font-bold tabular-nums leading-none tracking-tight text-sky sm:text-4xl">{i + 1}</span>
                  <h3 className="self-center text-lg font-bold leading-snug text-ink sm:mt-3">{s.h}</h3>
                  <div className="col-span-2 mt-2.5 [&>div]:text-[15px] [&>div]:leading-relaxed [&_p]:my-0"><Markdown blocks={parseBlocks(s.p)} /></div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-8 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-4">
            {sections.map((s) => {
              const text = <div className="[&>div>*:first-child]:mt-0 [&>div>*:last-child]:mb-0"><Markdown blocks={parseBlocks(s.md)} stack /></div>;
              return (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="min-w-0 scroll-mt-28 rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[32px] sm:p-9">
                  <h2 id={`${s.id}-h`} className="mb-4 text-balance text-[1.35rem] font-bold leading-tight tracking-tight text-ink sm:text-[1.75rem]">{s.h}</h2>
                  {s.table ? text : <Collapsible folded={s.long} height={FOLD_HEIGHT} more={tr("Читать полностью", "Read more")}>{text}</Collapsible>}
                </section>
              );
            })}
          </div>

          <aside className="grid gap-4 lg:sticky lg:top-28">
            <nav aria-label={tr("На этой странице", "On this page")} className="hidden rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8 lg:block">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-ink">{tr("На этой странице", "On this page")}</p>
              <ul className="mt-3 grid gap-2.5 text-[15px] leading-snug">
                {jumps.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-ink transition-colors hover:text-brand-500">{label}</a></li>)}
              </ul>
            </nav>
            <div className="relative isolate overflow-hidden rounded-[28px] bg-brand-700 p-6 text-white">
              <div aria-hidden className="absolute -end-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
              <p className="text-lg font-bold leading-snug">{tr("Есть вопрос по вашей покупке?", "A question about your purchase?")}</p>
              <p className="mt-2 text-pretty text-[15px] leading-relaxed text-white/80">{tr("Напишите, что хотите купить. Специалист AZPO ответит и посчитает расходы по конкретной квартире.", "Tell us what you want to buy. An AZPO specialist will answer and count the costs for a particular flat.")}</p>
              <div className="mt-4 grid gap-2">
                <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />Telegram</a>
              </div>
            </div>
          </aside>
        </div>

        <Faq items={p.faq} />

        {/* ───────────── Where to go next ───────────── */}
        <section className="pt-12">
          <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Полезные разделы", "Useful pages")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {p.links.map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="group flex h-full items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
                  {l}
                  <ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── Form ───────────── */}
        <section id="lead" className="scroll-mt-28 pt-12 sm:pt-16">
          <div className="mx-auto max-w-3xl rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-9">
            <h2 className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr("Посчитаем расходы для вашей квартиры", "We will count the costs for your flat")}</h2>
            <p className="mb-6 mt-2 text-pretty text-ink/65">{tr("Оставьте телефон: специалист AZPO ответит в WhatsApp или Telegram.", "Leave your phone number: an AZPO specialist will reply on WhatsApp or Telegram.")}</p>
            <LeadForm form="guide" context={`${tr("Справочник", "Buyer's guide")}: ${menu.find((m) => m.slug === slug)!.label}`} />
          </div>
        </section>

        <RulesSources sources={p.sources} checked={guideChecked()} className="mt-10" />
      </div>
    </div>
  );
}

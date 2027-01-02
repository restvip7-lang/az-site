// Home page blocks of the new azpo.ru (design stage, 2026-12). Server components; texts via tr().
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { tr } from "@/lib/lang";
import { objects } from "@/lib/api";
import { R } from "@/lib/routes";
import type { TeamMember } from "@/lib/team";
import { ArrowDot, Check, SectionHead } from "@/components/ui";
import Shuffle from "@/components/Shuffle";
import Price from "@/components/Price";
import { LEADER_SLUG, leader } from "@/lib/leader";

const sec = "mx-auto max-w-[1280px] px-4 pt-14 sm:px-6 sm:pt-24";

export function Section({ id, title, sub, action, children, className = "" }: { id?: string; title: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`${sec} ${id ? "scroll-mt-24" : ""} ${className}`}>
      <SectionHead title={title} sub={sub} action={action} />
      {children}
    </section>
  );
}

export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div className="mt-7 flex justify-center sm:mt-8">
      <Link href={href} className="arrow-link"><span className="dot"><ArrowDot size={20} /></span>{children}</Link>
    </div>
  );
}

/* ───────────── Collections by purpose ───────────── */

export interface Goal { title: string; note: string; href: string; n: number; img?: string }

/** Two columns already on a phone: six purposes fit on one screen instead of six. */
export function GoalCollections({ goals }: { goals: Goal[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {goals.map((g) => (
        <li key={g.href} className="reveal">
          <Link href={g.href} className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[24px] p-3.5 text-white sm:aspect-[343/225] sm:rounded-[40px] sm:p-6">
            {g.img && <Image src={g.img} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 400px" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />}
            <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[rgb(14_32_56/0.85)] via-[rgb(14_32_56/0.25)] to-transparent" />
            <span className="mb-auto w-fit rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold tabular-nums text-brand-500 sm:text-xs">{objects(g.n)}</span>
            <span className="text-balance text-[15px] font-bold leading-tight sm:text-xl">{g.title}</span>
            <span className="mt-1 line-clamp-2 text-pretty text-xs text-white/85 sm:text-sm">{g.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Areas with prices ───────────── */

/** from: the cheapest listing in its own currency; m2: the average price per m² in euros. Both follow the currency switch. */
export interface AreaRow { href: string; name: string; city: string; n: number; from: { value: number; currency: "USD" | "EUR" } | null; m2: number | null; img?: string }

export function AreaPrices({ cities, areas, compareHref }: { cities: { href: string; label: string; n: number }[]; areas: AreaRow[]; compareHref?: string }) {
  return (
    <>
      <ul className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {cities.map((c) => (
          <li key={c.href} className="shrink-0">
            <Link href={c.href} className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-500 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-600">
              {c.label}<span className="text-xs font-normal tabular-nums text-white/75">{c.n}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {areas.map((a) => (
          <li key={a.href} className="reveal">
            <Link href={a.href} className="group flex items-center gap-3 rounded-[20px] bg-white p-2.5 pe-4 transition-shadow duration-300 hover:shadow-[0_14px_30px_-18px_rgb(22_52_87/0.5)]">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-brand-100">
                {a.img && <Image src={a.img} alt="" fill sizes="64px" className="object-cover transition-transform duration-500 group-hover:scale-110" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold text-ink">{a.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-ink">{objects(a.n)}</span>
                </span>
                <span className="mt-0.5 block text-xs text-muted-ink">{a.city}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 text-[13px] tabular-nums text-brand-500">
                  {a.from && <span>{tr("от", "from")} <b><Price value={a.from.value} currency={a.from.currency} /></b></span>}
                  {a.m2 && <span><Price value={a.m2} currency="EUR" approx />/{tr("м²", "m²")}</span>}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-3 text-center text-sm font-bold text-brand-500 [&_a]:underline [&_a]:decoration-brand-500/30 [&_a]:decoration-2 [&_a]:underline-offset-4 [&_a:hover]:decoration-brand-500">
        {compareHref && <Link href={compareHref}>{tr("Сравнить районы Алании", "Compare the areas of Alanya")}</Link>}
        <Link href={R.areas}>{tr("Сравнить районы Анталии на карте", "Compare the areas of Antalya on the map")}</Link>
      </p>
    </>
  );
}

/* ───────────── How a purchase goes ───────────── */

const steps = () => [
  [tr("Заявка и подбор", "Request and selection"), tr("Уточняем задачу и бюджет, присылаем варианты с ценами и планировками", "We clarify your goal and budget and send options with prices and layouts")],
  [tr("Показ", "Viewing"), tr("Вживую или по видеосвязи, если вы ещё не в Турции", "In person or by video call if you are not in Turkey yet")],
  [tr("Проверка объекта", "Property check"), tr("Юрист проверяет ТАПУ, искан, долги и застройщика", "A lawyer checks the title deed, iskan, debts and the developer")],
  [tr("Договор и задаток", "Contract and deposit"), tr("Фиксируем цену и график платежей, переводим договор", "We fix the price and payment schedule and translate the contract")],
  [tr("Оформление ТАПУ", "Title deed"), tr("Налоговый номер, счёт, обмен валюты через банк, регистрация в кадастре", "Tax number, bank account, currency exchange at a bank, land registry")],
  [tr("Ключи и сервис", "Keys and service"), tr("ВНЖ, подключение счётчиков, мебель, сдача в аренду", "Residence permit, utilities, furniture, renting out")],
];

/** Six steps in one line on a computer, a short timeline on a phone. */
export function BuySteps() {
  return (
    <ol data-hl="steps" className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
      <span aria-hidden className="step-line absolute start-[27px] top-6 bottom-6 w-px bg-brand-200 sm:hidden lg:start-6 lg:end-6 lg:top-[27px] lg:bottom-auto lg:block lg:h-px lg:w-auto" />
      {steps().map(([t, d], i) => (
        <li key={t} className="reveal relative flex gap-4 rounded-[20px] bg-white p-3 pe-4 sm:block sm:p-5">
          <span style={{ "--i": i } as CSSProperties} className="step-n relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-bold tabular-nums text-white ring-4 ring-white">{i + 1}</span>
          <span className="block sm:mt-4">
            <span className="block font-bold leading-snug text-ink">{t}</span>
            <span className="mt-1 block text-pretty text-[13px] leading-relaxed text-slate-600">{d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ───────────── Safe deal ───────────── */

/** "Почему нам доверяют": the company's numbers, what AZPO takes care of, and the head of the company. */
/** `facts`: value, what it means, and whether the value counts up when it comes into view (the size of the catalogue). */
export function SafeDeal({ facts }: { facts: [string, string, boolean?][] }) {
  const l = leader();
  const items: [string, string, string][] = [
    [tr("Проверяем объект до задатка", "We check before the deposit"), tr("ТАПУ, искан, долги, обременения и сам застройщик", "Title deed, iskan, debts, encumbrances and the developer"), R.service("due-diligence")],
    [tr("Договор через юриста", "Contract via a lawyer"), tr("Перевод на русский, график платежей и условия возврата", "Translation, payment schedule and refund terms"), R.service("due-diligence")],
    [tr("ВНЖ и гражданство", "Residence permit and citizenship"), tr("Проверяем, подходит ли объект, и ведём документы", "We check that the property qualifies and handle the papers"), R.service("residence-permit")],
    [tr("Сервис после покупки", "After-sales service"), tr("Ремонт, мебель, счета, сдача в аренду", "Renovation, furniture, bills, renting out"), R.service("after-sales")],
  ];
  return (
    <div className="grid gap-6 rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-8 lg:grid-cols-[1fr_340px] lg:p-10">
      <div>
        <p className="eyebrow text-brand-500/90">{tr("Репутация AZPO", "AZPO's reputation")}</p>
        <h2 className="mt-2 text-balance text-2xl font-bold leading-tight text-ink sm:text-4xl">{tr("Почему нам доверяют покупку недвижимости в Турции", "Why people trust us with buying property in Turkey")}</h2>
        <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-slate-600">{tr("AZPO Estate работает в Турции с 2003 года. Мы проверяем объект и документы до задатка, ведём сделку до получения ТАПУ и помогаем после покупки: с ВНЖ, коммунальными услугами, ремонтом и арендой.", "AZPO Estate has worked in Turkey since 2003. We check the property and its documents before the deposit, take the deal through to the title deed and help after the purchase: residence permit, utilities, renovation and renting out.")}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(([v, k, count]) => (
            <div key={k} className="flex flex-col-reverse justify-end rounded-[20px] bg-sand p-4">
              <dt className="mt-1 text-[13px] leading-snug text-slate-600">{k}</dt>
              <dd data-count={count ? "" : undefined} className="text-2xl font-bold tabular-nums text-brand-500 sm:text-3xl">{v}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {items.map(([t, d, href]) => (
            <li key={t}>
              <Link href={href} className="group flex h-full gap-3 rounded-[20px] border border-line p-4 transition-colors hover:border-brand-500">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500"><Check className="h-4 w-4" /></span>
                <span>
                  <span className="block font-bold leading-snug text-ink group-hover:text-brand-500">{t}</span>
                  <span className="mt-1 block text-pretty text-[13px] text-slate-600">{d}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Link href={R.member(LEADER_SLUG)} className="group flex flex-col overflow-hidden rounded-[28px] bg-brand-700 text-white sm:flex-row lg:flex-col">
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:w-56 sm:shrink-0 lg:aspect-[5/4] lg:w-auto">
          <Image src={l.photo} alt={l.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 224px, 340px" className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-xl font-bold leading-tight">{l.name}</p>
          <p className="mt-1 text-sm font-bold text-sky-300">{l.role}</p>
          <p className="mt-3 text-pretty text-sm leading-relaxed text-white/80">{l.short}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold">
            {tr("Познакомиться с руководителем", "Meet the head of AZPO")}
            <span aria-hidden className="inline-block transition-transform duration-200 ease-out rtl:-scale-x-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">→</span>
          </span>
        </div>
      </Link>
    </div>
  );
}

/* ───────────── Team ───────────── */

export function TeamStrip({ people }: { people: TeamMember[] }) {
  return (
    <>
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0">
        {/* The owner stays first; the sales team comes in a new order on every visit. */}
        <Shuffle keep={1}>
        {people.map((m) => (
          <li key={m.photo} className="reveal w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-brand-100">
                <Image src={m.photo} alt={tr(m.name, m.nameEn)} fill sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 160px" className="object-cover object-top" />
              </div>
              <figcaption className="mt-2.5">
                {m.leader
                  ? <Link href={R.member(LEADER_SLUG)} className="block text-[15px] font-bold leading-tight text-ink underline decoration-brand-500/30 underline-offset-4 hover:text-brand-500">{tr(m.name, m.nameEn)}</Link>
                  : <span className="block text-[15px] font-bold leading-tight text-ink">{tr(m.name, m.nameEn)}</span>}
                <span className="mt-0.5 block text-pretty text-xs leading-snug text-slate-600">{tr(m.role, m.roleEn)}</span>
              </figcaption>
            </figure>
          </li>
        ))}
        </Shuffle>
      </ul>
      <MoreLink href={R.team}>{tr("Вся команда AZPO", "The whole AZPO team")}</MoreLink>
    </>
  );
}

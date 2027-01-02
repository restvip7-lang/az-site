// Infographics of the residence permit and citizenship pages: the main rule of each block is drawn, the full tables are
// folded under it and stay in the HTML. Every drawing has its numbers in words next to it.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { glue } from "@/lib/guide";
import { tr, type More } from "@/lib/lang";
import { R } from "@/lib/routes";
import { Art, PersonArt, type ArtName } from "./art";
import { ArrowDot, Check } from "./ui";

const g = (ru: string, en: string, more?: More) => glue(tr(ru, en, more));
const box = "rounded-[28px] bg-white p-4 ring-1 ring-brand-500/8 sm:rounded-[40px] sm:p-8 lg:p-10";
const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";
const vars = (v: Record<`--${string}`, string>) => v as CSSProperties;

function Mark({ ok, className = "" }: { ok: boolean; className?: string }) {
  return (
    <span aria-hidden className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white sm:h-7 sm:w-7 [&_svg]:h-3.5 [&_svg]:w-3.5 sm:[&_svg]:h-4 sm:[&_svg]:w-4 ${ok ? "bg-permit" : "bg-alert"} ${className}`}>
      {ok ? <Check /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M7 7l10 10M17 7 7 17" /></svg>}
    </span>
  );
}

/** A table folded under its drawing. */
export function Folded({ open, children }: { open: string; children: ReactNode }) {
  return (
    <details className="group mt-3 sm:mt-4">
      <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full bg-white px-6 py-2 text-sm font-bold text-brand-500 ring-1 ring-brand-500/15 transition-colors hover:bg-brand-100 [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">{open}</span>
        <span className="hidden group-open:inline">{tr("Свернуть", "Show less")}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className="group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

/** What the deed price gives: owner, residence permit, citizenship. */
export function PriceStairs() {
  const steps: { art: ArtName; price: string; h: string; d: string; high: string; look: string }[] = [
    { art: "deed", price: g("до $200 000", "up to $200,000"), h: tr("Вы собственник", "You are the owner"), d: tr("ВНЖ по этой цене не дают", "no residence permit at this price"), high: "min-h-[116px] sm:min-h-[130px]", look: "bg-sand text-ink" },
    { art: "card", price: g("от $200 000", "from $200,000"), h: tr("ВНЖ", "Residence permit"), d: tr("карта до 2 лет, потом продление", "a card for up to 2 years, then renewal"), high: "min-h-[172px] sm:min-h-[210px]", look: "bg-brand-500 text-white" },
    { art: "passport", price: g("от $400 000", "from $400,000"), h: tr("Гражданство", "Citizenship"), d: tr("паспорт вам и семье, 3 года не продаёте", "passports for the family, no sale for 3 years"), high: "min-h-[228px] sm:min-h-[290px]", look: "bg-brand-100 text-ink" },
  ];
  return (
    <div className={`reveal ${box}`}>
      <ol className="grid grid-cols-3 items-end gap-1.5 sm:gap-4">
        {steps.map((s, i) => (
          <li key={s.art} className="flex flex-col items-center">
            <Art name={s.art} className="h-16 w-16 sm:h-28 sm:w-28" />
            <div className="relative mt-2 w-full sm:mt-4">
              <span aria-hidden className={`draw-y absolute inset-0 rounded-t-[16px] rounded-b-[6px] sm:rounded-t-[24px] ${s.look}`} style={vars({ "--g": `${100 + i * 140}ms` })} />
              <div className={`relative px-2 py-3 sm:p-6 ${s.high} ${s.look} !bg-transparent`}>
                <p className="whitespace-nowrap text-[13px] font-bold tabular-nums sm:text-2xl sm:tracking-tight">{s.price}</p>
                <h3 className="mt-1 text-[13px] font-bold leading-tight sm:mt-2 sm:text-xl">{s.h}</h3>
                <p className="mt-1.5 text-pretty text-xs leading-snug opacity-85 sm:mt-2 sm:text-base">{s.d}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-pretty text-center text-sm leading-relaxed text-ink/70 sm:mt-6 sm:text-base">
        {tr("Одной цены мало. Для ВНЖ квартал должен принимать новые заявления, для гражданства важно, кто продаёт объект. ", "The price is not enough. For a residence permit the neighbourhood must accept new applications; for citizenship it matters who is selling. ")}
        <Link href={R.service("citizenship")} className={link}>{tr("Условия гражданства", "Citizenship requirements")}</Link>
      </p>
    </div>
  );
}

export type Tile = { art: ArtName; t: string; d?: string };

/** Homes that qualify and those that do not, as pictures; `short` puts two and three tiles side by side. */
export function FitTiles({ yes, no, short = false }: { yes: Tile[]; no: Tile[]; short?: boolean }) {
  const row = (items: Tile[], ok: boolean, c: string) => (
    <ul className={`grid gap-2 sm:gap-4 ${c}`}>
      {items.map((x) => (
        <li key={x.t} className={`reveal relative rounded-[20px] p-3 text-center sm:rounded-[28px] sm:p-6 ${ok ? "bg-white ring-2 ring-permit/25" : "bg-white/60"}`}>
          <Mark ok={ok} className="absolute end-2 top-2 sm:end-4 sm:top-4" />
          <Art name={x.art} className={`mx-auto h-16 w-16 sm:h-24 sm:w-24 ${ok ? "" : "opacity-55 grayscale"}`} />
          <h4 className="mt-2 text-[15px] font-bold leading-tight text-ink sm:mt-4 sm:text-lg">{x.t}</h4>
          {x.d && <p className="mt-1 text-pretty text-[13px] leading-snug text-ink/70 sm:text-[15px]">{x.d}</p>}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`grid gap-6 ${short ? "lg:grid-cols-[2fr_3fr] lg:gap-4" : ""}`}>
      <div>
        <h3 className="mb-3 text-center text-lg font-bold text-permit sm:text-xl">{tr("Подходит", "Qualifies")}</h3>
        {row(yes, true, short ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4")}
      </div>
      <div>
        <h3 className="mb-3 text-center text-lg font-bold text-alert sm:text-xl">{tr("Не подходит", "Does not qualify")}</h3>
        {row(no, false, short ? "grid-cols-3" : "grid-cols-2 lg:grid-cols-4")}
      </div>
    </div>
  );
}

function Deed({ owners }: { owners: [name: string, share: string, child?: boolean][] }) {
  return (
    <div className="w-max min-w-[128px] shrink-0 rounded-[14px] bg-white p-3 shadow-[0_14px_30px_-18px_rgb(22_52_87/0.6)] sm:w-[170px] sm:p-4">
      <p className="flex items-center gap-1.5 border-b-2 border-brand-500 pb-2 text-sm font-bold tracking-wide text-brand-500 sm:text-base"><Art name="deed" size={26} />{tr("ТАПУ", "TAPU")}</p>
      <ul className="mt-2 grid gap-1.5">
        {owners.map(([n, s, child]) => (
          <li key={n} className="flex items-center gap-1.5 text-[13px] font-bold text-ink sm:text-sm"><PersonArt child={child} className="h-5 w-5 sm:h-6 sm:w-6" />{n}{s && <span className="ms-auto tabular-nums text-ink/60">{s}</span>}</li>
        ))}
      </ul>
    </div>
  );
}

function Outcome({ ok, h, d, owners, art, gets, none }: { ok: boolean; h: string; d: string; owners: [string, string, boolean?][]; art: ArtName; gets: string[]; none: string[] }) {
  return (
    <div className="reveal rounded-[24px] bg-sand p-4 sm:rounded-[28px] sm:p-7">
      <h3 className="flex items-center gap-2.5 text-lg font-bold leading-tight text-ink sm:text-xl"><Mark ok={ok} />{h}</h3>
      <p className="mt-1.5 text-pretty text-[15px] leading-snug text-ink/70">{d}</p>
      <div className="mt-4 flex items-center gap-2 sm:mt-6 sm:gap-5">
        <Deed owners={owners} />
        <ArrowDot size={22} className="shrink-0 text-brand-500" />
        <ul className="grid flex-1 gap-1.5 text-[13px] font-bold leading-tight text-ink sm:text-base">
          {gets.map((x) => <li key={x} className="flex min-h-11 items-center gap-2 sm:min-h-14 sm:gap-3"><Art name={art} className="h-11 w-11 sm:h-14 sm:w-14" />{x}</li>)}
          {none.map((x) => (
            <li key={x} className="flex min-h-11 items-center gap-2 text-ink/60 sm:min-h-14 sm:gap-3">
              <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center sm:h-14 sm:w-14"><span className="flex h-8 w-11 items-center justify-center rounded-[8px] border-2 border-dashed border-brand-500/35 text-lg text-brand-500/50 sm:h-10 sm:w-14">×</span></span>
              {x}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Who has to be in the deed: the whole family for residence permits, only the investor for citizenship. */
export function FamilyDeed({ kind }: { kind: "permit" | "citizenship" }) {
  const [you, spouse, child] = [tr("Вы", "You"), tr("Супруг", "Spouse"), tr("Ребёнок", "Child")];
  const [toYou, toSpouse, toChild] = [tr("вам", "for you"), tr("супругу", "for the spouse"), tr("ребёнку", "for the child")];
  return (
    <div className={box}>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        {kind === "permit" ? (
          <>
            <Outcome ok h={tr("Вся семья в ТАПУ", "The whole family is in the deed")} d={tr("Каждый подаёт на свою карту по одной квартире", "Everyone applies for their own card with one apartment")} owners={[[you, ""], [spouse, ""], [child, "", true]]} art="card" gets={[toYou, toSpouse, toChild]} none={[]} />
            <Outcome ok={false} h={tr("В ТАПУ только вы", "Only you are in the deed")} d={tr("Семье нужен другой вид ВНЖ, со своими условиями", "The family needs another type of permit with its own conditions")} owners={[[you, ""]]} art="card" gets={[toYou]} none={[toSpouse, toChild]} />
          </>
        ) : (
          <>
            <Outcome ok h={tr("Квартира целиком на инвесторе", "The investor owns it all")} d={tr("Гражданство получают инвестор, супруг и дети до 18 лет", "The investor, the spouse and children under 18 get citizenship")} owners={[[you, tr("100%", "100%", { fa: "100٪", de: "100\u00a0%" })]]} art="passport" gets={[toYou, toSpouse, toChild]} none={[]} />
            <Outcome ok={false} h={tr("Квартира в долях с супругом", "Shared with the spouse")} d={tr("Доли для гражданства не засчитывают", "Shares do not count for citizenship")} owners={[[you, "1/2"], [spouse, "1/2"]]} art="passport" gets={[]} none={[toYou, toSpouse, toChild]} />
          </>
        )}
      </div>
      <p className="mt-4 text-pretty text-center text-sm leading-relaxed text-ink/70 sm:mt-6 sm:text-base">
        {kind === "permit"
          ? tr("Покупаете под гражданство? Там наоборот: объект должен целиком принадлежать инвестору. ", "Buying for citizenship? There it is the other way round: the property must belong entirely to the investor. ")
          : tr("Для ВНЖ наоборот: семью удобно вписать в ТАПУ сразу. ", "For a residence permit it is the other way round: add the family to the deed straight away. ")}
        <Link href={R.service(kind === "permit" ? "citizenship" : "residence-permit")} className={link}>{kind === "permit" ? tr("Как купить под гражданство", "How to buy for citizenship") : tr("Условия ВНЖ", "Residence permit rules")}</Link>
      </p>
    </div>
  );
}

/** How long each investor permit lasts: bars on one scale of years. */
export function PermitTerms() {
  const rows: { art: ArtName; h: string; sum: string; years: number; label: string; main?: boolean }[] = [
    { art: "flat", h: tr("Квартира или вилла", "An apartment or a villa"), sum: g("от $200 000", "from $200,000"), years: 2, label: tr("до 2 лет, потом продление", "up to 2 years, then renewal"), main: true },
    { art: "bank", h: tr("Вклад, облигации, фонды, пенсия", "Deposit, bonds, funds, pension"), sum: g("от $150 000", "from $150,000"), years: 3, label: tr("3 года", "3 years") },
    { art: "bank", h: tr("Те же вложения", "The same investments"), sum: g("от $200 000", "from $200,000"), years: 5, label: tr("5 лет", "5 years") },
  ];
  return (
    <div className={`reveal ${box}`}>
      <ul className="grid gap-6 sm:gap-7">
        {rows.map((r, i) => (
          <li key={i} className="grid items-center gap-x-6 gap-y-2.5 sm:grid-cols-[300px_1fr]">
            <div className="flex items-center gap-3">
              <Art name={r.art} className="h-12 w-12 sm:h-16 sm:w-16" />
              <div>
                <h3 className="text-[15px] font-bold leading-tight text-ink sm:text-lg">{r.h}</h3>
                <p className="mt-0.5 text-[15px] tabular-nums text-ink/70">{r.sum}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span aria-hidden className={`draw-x h-6 shrink-0 rounded-e-[4px] ${r.main ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${r.years * 15.4}%`, ...vars({ "--g": `${120 + i * 120}ms` }) }} />
              <b className="text-[15px] leading-tight text-ink sm:text-lg">{r.label}</b>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center gap-3 rounded-[20px] bg-sand p-4 sm:mt-8 sm:gap-5 sm:px-6">
        <span className="relative shrink-0"><Art name="villa" className="h-14 w-14 opacity-55 grayscale sm:h-16 sm:w-16" /><Mark ok={false} className="absolute -bottom-1 -end-1" /></span>
        <p className="text-pretty text-[15px] leading-snug text-ink/80 sm:text-base">
          <b className="text-ink">{tr("ВНЖ сразу на 3 года или на 5 лет за квартиру не дают.", "An apartment does not give a permit for 3 or 5 years at once.")}</b>{" "}
          {g("Новое решение № 11994 действует с 18 ноября 2026 года, и недвижимости в нём нет.", "The new Decision No. 11994 has been in force since 18 November 2026, and property is not on its list.")}
        </p>
      </div>
    </div>
  );
}

/** The life of a card drawn to scale: up to 90 days for the decision, up to 2 years of the card, renewal in its last 60 days. */
export function PermitLife() {
  const parts: { art: ArtName; days: number; v: string; d: string; look: string }[] = [
    { art: "form", days: 90, v: tr("до 90 дней", "up to 90 days"), d: tr("ждёте решения; выезжать можно до 15 дней за поездку", "waiting for the decision; trips abroad of up to 15 days are allowed"), look: "bg-brand-200" },
    { art: "card", days: 670, v: tr("до 2 лет", "up to 2 years"), d: tr("живёте в Турции с картой ВНЖ", "living in Turkey with the residence card"), look: "bg-brand-500" },
    { art: "renew", days: 60, v: tr("последние 60 дней", "the last 60 days"), d: tr("подаёте на продление, пока карта действует", "applying for renewal while the card is valid"), look: "bg-sky" },
  ];
  return (
    <div className={`reveal ${box}`}>
      <div aria-hidden className="draw-x flex h-8 gap-0.5 overflow-hidden rounded-[8px] sm:h-10">
        {parts.map((p) => <span key={p.art} className={p.look} style={{ flex: `${p.days} 1 0` }} />)}
      </div>
      <ol className="mt-5 grid gap-4 sm:mt-7 sm:grid-cols-3 sm:gap-6">
        {parts.map((p) => (
          <li key={p.art} className="flex items-center gap-4 sm:block">
            <Art name={p.art} className="h-14 w-14 sm:h-20 sm:w-20" />
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold leading-tight text-ink sm:mt-3 sm:text-xl"><span aria-hidden className={`h-3 w-3 shrink-0 rounded-[3px] ${p.look}`} />{p.v}</h3>
              <p className="mt-1 text-pretty text-[15px] leading-snug text-ink/70">{p.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const MONTHS = 44;
const at = (m: number) => `${(m / MONTHS) * 100}%`;

/** From the purchase to the passport and to the day the flat can be sold, on one scale of months. */
export function CitizenPath() {
  const marks: { art: ArtName; m: number; h: string; d: string }[] = [
    { art: "deed", m: 0, h: g("Покупаете от $400 000", "You buy from $400,000"), d: tr("в ТАПУ пишут запрет продажи на 3 года", "the deed records a 3-year ban on selling") },
    { art: "passport", m: 8, h: tr("Паспорт Турции", "Turkish passport"), d: tr("вам, супругу и детям до 18 лет, обычно от 8 месяцев", "for you, your spouse and children under 18, usually from 8 months") },
    { art: "sold", m: 36, h: tr("Можно продавать", "You can sell"), d: tr("через 3 года, гражданство остаётся", "after 3 years, and you keep the citizenship") },
  ];
  const lane = "relative mt-1.5 flex h-7 gap-0.5 overflow-hidden rounded-[8px] sm:h-9";
  const name = "text-sm font-bold text-ink sm:text-base";
  return (
    <div className={`reveal ${box}`}>
      <ol className="grid gap-4 sm:relative sm:mb-4 sm:h-[205px] sm:gap-0">
        {marks.map((k, i) => (
          <li key={k.art} className="flex items-center gap-4 sm:absolute sm:inset-y-0 sm:left-[var(--x)] sm:block sm:w-[var(--w)] sm:border-s-2 sm:border-brand-500/25 sm:ps-3" style={vars({ "--x": at(k.m), "--w": ["17%", "34%", "18%"][i] })}>
            <Art name={k.art} className="h-14 w-14 sm:h-20 sm:w-20" />
            <div>
              <h3 className="text-lg font-bold leading-tight text-ink sm:mt-2">{k.h}</h3>
              <p className="mt-1 text-pretty text-[15px] leading-snug text-ink/70">{k.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-4 sm:mt-0">
        <div>
          <p className={name}>{tr("Вы и семья", "You and the family")}</p>
          <div className={lane}>
            <span className="draw-x flex items-center bg-brand-200" style={{ width: at(8) }} />
            <span className="draw-x flex flex-1 items-center overflow-hidden bg-alert ps-3 text-[13px] font-bold text-white sm:text-[15px]" style={vars({ "--g": "420ms" })}>{tr("граждане Турции", "citizens of Turkey")}</span>
          </div>
        </div>
        <div>
          <p className={name}>{tr("Квартира", "The apartment")}</p>
          <div className={lane}>
            <span className="draw-x flex items-center gap-2 bg-brand-500 ps-3 text-[13px] font-bold text-white sm:text-[15px]" style={{ width: at(36) }}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden><path d="M7 10V8a5 5 0 0 1 10 0v2h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2.5 0h5V8a2.5 2.5 0 0 0-5 0z" /></svg>
              {tr("не продаёте", "not for sale")}
            </span>
            <span className="draw-x flex-1 bg-sky" style={vars({ "--g": "620ms" })} />
          </div>
        </div>
        <div aria-hidden className="relative h-5 text-[13px] tabular-nums text-ink/60">
          <span className="absolute start-0">{tr("покупка", "purchase")}</span>
          <span className="absolute" style={{ insetInlineStart: at(8) }}>{tr("8 мес.", "8 mo.")}</span>
          <span className="absolute" style={{ insetInlineStart: at(36) }}>{tr("3 года", "3 years")}</span>
        </div>
      </div>
      <p className="mt-3 flex items-start gap-2 text-pretty text-sm leading-relaxed text-ink/70"><span aria-hidden className="mt-1 h-3 w-3 shrink-0 rounded-[3px] bg-brand-200" />{tr("Пока паспорт оформляют, вы живёте с ВНЖ инвестора. Точного срока закон не задаёт.", "While the passport is being processed you live on an investor's residence permit. The law sets no exact term.")}</p>
    </div>
  );
}

/** Three papers that prove the amount and the certificate they lead to. */
export function ProofSum() {
  const items: Tile[] = [
    { art: "deed", t: tr("Цена в ТАПУ", "Deed price"), d: g("от $400 000", "from $400,000") },
    { art: "bank", t: tr("Платежи через банк", "Bank payments"), d: g("от $400 000", "from $400,000") },
    { art: "valuation", t: tr("Справка об оценке", "Valuation"), d: tr("действует 12 месяцев", "valid for 12 months") },
    { art: "certificate", t: tr("Справка о соответствии", "Certificate of conformity"), d: tr("объект подходит", "the property qualifies") },
  ];
  return (
    <ul className={`reveal mb-6 grid grid-cols-3 gap-x-4 gap-y-9 sm:mb-8 sm:grid-cols-4 sm:gap-x-6 ${box}`}>
      {items.map((x, i) => (
        <li key={x.t} className={`relative ${i === 3 ? "flex items-center justify-center gap-4 rounded-[20px] bg-sand p-4 max-sm:col-span-3 sm:block sm:bg-transparent sm:p-0 sm:text-center" : "text-center"}`}>
          {i > 0 && <span aria-hidden className={`absolute -translate-x-1/2 -translate-y-1/2 text-3xl font-bold leading-none text-sky sm:-start-3 sm:top-12 sm:text-5xl ${i === 3 ? "-top-[18px] left-1/2 sm:left-auto sm:rtl:translate-x-1/2" : "-start-2 top-7 rtl:translate-x-1/2"}`}>{i === 3 ? "=" : "+"}</span>}
          <Art name={x.art} className={`h-14 w-14 sm:mx-auto sm:h-24 sm:w-24 ${i === 3 ? "" : "mx-auto"}`} />
          <div>
            <h3 className={`text-sm font-bold leading-tight text-ink sm:mt-3 sm:text-lg ${i === 3 ? "max-sm:text-base" : "mt-2"}`}>{x.t}</h3>
            <p className="mt-0.5 text-[13px] tabular-nums leading-snug text-ink/70 sm:text-base">{x.d}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Steps as a road of pictures; `finish` fills the last cell. */
export function Route({ steps, art, finish, four = false }: { steps: [string, string][] | string[][]; art: ArtName[]; finish?: Tile; four?: boolean }) {
  const n = four ? 4 : 3;
  const next = (i: number, last: boolean) =>
    !last && (i + 1) % n !== 0 && (
      <span aria-hidden className="absolute -end-[23px] top-[62px] z-10 hidden h-[30px] w-[30px] items-center justify-center rounded-full bg-sky text-white lg:flex"><ArrowDot size={17} /></span>
    );
  const cell = "reveal relative flex gap-4 rounded-[24px] p-4 sm:block sm:rounded-[28px] sm:p-6";
  return (
    <ol className={`grid gap-2.5 sm:grid-cols-2 sm:gap-4 ${four ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {steps.map(([h, d], i) => (
        <li key={h} className={`${cell} bg-white ring-1 ring-brand-500/8`}>
          <span className="relative block w-14 shrink-0 sm:w-20">
            <Art name={art[i]} className="h-14 w-14 sm:h-20 sm:w-20" />
          </span>
          <div>
            <h3 className="text-lg font-bold leading-snug text-ink sm:mt-4"><span className="me-2 tabular-nums text-sky">{i + 1}</span>{h}</h3>
            <p className="mt-1 text-pretty text-[15px] leading-relaxed text-ink/70">{d}</p>
          </div>
          {next(i, i === steps.length - 1 && !finish)}
        </li>
      ))}
      {finish && (
        <li className={`${cell} items-center bg-brand-500 text-white`}>
          <Art name={finish.art} className="h-14 w-14 sm:h-20 sm:w-20" />
          <div>
            <h3 className="text-lg font-bold leading-snug sm:mt-4">{finish.t}</h3>
            <p className="mt-1 text-pretty text-[15px] leading-relaxed text-white/85">{finish.d}</p>
          </div>
        </li>
      )}
    </ol>
  );
}

/** Papers to collect: a picture and a line for each; `note` fills the rest of the last row after seven papers. */
export function Papers({ items, art, note, two = false }: { items: [string, string][] | string[][]; art: ArtName[]; note?: string; two?: boolean }) {
  return (
    <ul className={`grid gap-2.5 sm:grid-cols-2 sm:gap-4 ${two ? "" : "lg:grid-cols-3"}`}>
      {items.map(([h, d], i) => (
        <li key={h} className="reveal flex items-center gap-4 rounded-[24px] bg-white p-4 ring-1 ring-brand-500/8 sm:p-5">
          <Art name={art[i]} className="h-14 w-14 sm:h-[72px] sm:w-[72px]" />
          <div>
            <h3 className="font-bold leading-snug text-ink sm:text-lg">{h}</h3>
            <p className="mt-0.5 text-pretty text-[15px] leading-snug text-ink/70">{d}</p>
          </div>
        </li>
      ))}
      {note && <li className="reveal flex items-center rounded-[24px] bg-brand-500 p-5 text-pretty text-[15px] leading-relaxed text-white sm:p-6 lg:col-span-2 lg:text-base">{note}</li>}
    </ul>
  );
}

/** The ways to citizenship by waiting time. `months` is missing where there is nothing to wait for. */
export function WaitBars({ ways }: { ways: { h: string; d?: string; months?: number; label?: string }[] }) {
  return (
    <ul className="reveal mt-5 grid gap-5">
      {ways.map((w, i) => (
        <li key={w.h}>
          <h4 className="font-bold leading-snug text-ink">{w.h}</h4>
          {w.months && (
            <div className="mt-1.5 flex items-center gap-3">
              <span aria-hidden className={`draw-x h-5 shrink-0 rounded-e-[4px] ${i === 0 ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(w.months / 60) * 70}%`, ...vars({ "--g": `${120 + i * 120}ms` }) }} />
              <b className="text-[15px] leading-tight text-ink">{w.label}</b>
            </div>
          )}
          {w.d && <p className="mt-1 text-pretty text-[15px] leading-snug text-ink/70">{w.d}</p>}
        </li>
      ))}
    </ul>
  );
}

/** The $400 000 that stay in the flat against what is paid on top, both to scale. */
export function CostPicture({ price, priceText, extra, extraText, rows }: { price: number; priceText: string; extra: number; extraText: string; rows: { h: string; min: number; max: number; text: string }[] }) {
  const top = Math.max(...rows.map((r) => r.max));
  return (
    <div className={`reveal ${box}`}>
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <Art name="flat" className="h-11 w-11 shrink-0 sm:h-20 sm:w-20" />
          <div>
            <p className="text-2xl font-bold tabular-nums leading-none tracking-tight text-ink sm:text-4xl">{priceText}</p>
            <p className="mt-1.5 text-[15px] leading-tight text-ink/70">{tr("остаются в вашей квартире", "stay in your apartment")}</p>
          </div>
        </div>
        <div className="text-end">
          <p className="whitespace-nowrap text-[15px] font-bold tabular-nums leading-tight text-ink sm:text-2xl">{extraText}</p>
          <p className="mt-1 text-[15px] leading-tight text-ink/70">{tr("сверх цены", "on top")}</p>
        </div>
      </div>
      <div aria-hidden className="draw-x mt-4 flex h-10 gap-0.5 overflow-hidden rounded-[10px] sm:h-14">
        <span className="bg-brand-500" style={{ flex: `${price} 1 0` }} />
        <span className="bg-sky" style={{ flex: `${extra} 1 0` }} />
      </div>
      <h3 className="mt-8 text-lg font-bold text-ink sm:text-xl">{tr("Из чего складываются расходы сверх цены", "What the costs on top consist of")}</h3>
      <ul className="mt-4 grid gap-4">
        {rows.map((r, i) => (
          <li key={r.h}>
            <div className="flex items-baseline justify-between gap-4 text-[15px] leading-snug sm:text-base">
              <span className="text-ink">{r.h}</span>
              <b className="whitespace-nowrap tabular-nums text-ink">{r.text}</b>
            </div>
            <div aria-hidden className="draw-x mt-1.5 flex h-4 gap-0.5" style={vars({ "--g": `${200 + i * 90}ms` })}>
              <span className="min-w-[3px] rounded-e-[4px] bg-sky" style={{ width: `${(r.min / top) * 100}%` }} />
              {r.max > r.min * 1.02 && <span className="rounded-e-[4px] bg-sky/35" style={{ width: `${((r.max - r.min) / top) * 100}%` }} />}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/70">
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px] bg-sky" />{tr("минимум", "minimum")}</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px] bg-sky/35" />{tr("может добавиться", "may be added")}</span>
      </p>
    </div>
  );
}

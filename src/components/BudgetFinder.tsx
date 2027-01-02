"use client";
// "What can I buy for my budget": the visitor sets a sum, the page counts the catalogue at once and shows which flats
// the sum is usually enough for in the main cities, and where there are the most offers. Every number opens those objects.
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { budgetHref, fits, type BudgetItem, type BudgetPlace, type Kind, type Ladder } from "@/lib/prices/budget";
import { num, objects, withCur } from "@/lib/format";
import { CITIZENSHIP_USD, RESIDENCE_USD, roundEstimate } from "@/lib/guide/costs";
import { trIn, type More } from "@/lib/lang";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";
import { onlyDigits } from "@/lib/digits";

export type BudgetCur = "EUR" | "USD" | "RUB" | "KZT" | "TRY" | "IRT";
/** The price of one euro. Toman is given only on the page for Iran, where the currencies then begin with it. */
export type BudgetRates = Record<Exclude<BudgetCur, "IRT">, number> & { IRT?: number };
const SIGN: Record<BudgetCur, string> = { EUR: "€", USD: "$", RUB: "₽", KZT: "₸", TRY: "₺", IRT: "تومان" };
/** Round sums people name in each currency. */
const PRESETS: Record<BudgetCur, number[]> = {
  EUR: [75e3, 100e3, 150e3, 200e3, 300e3],
  USD: [75e3, 100e3, 150e3, 200e3, 400e3],
  RUB: [7e6, 10e6, 15e6, 20e6, 30e6],
  KZT: [40e6, 50e6, 75e6, 100e6, 150e6],
  TRY: [5e6, 7e6, 10e6, 15e6, 20e6],
  IRT: [20e9, 30e9, 40e9, 60e9, 120e9],
};
const START_EUR = 120_000;
const MIN_EUR = 30_000;
const MAX_EUR = 600_000;
const ROWS = 6;

const pill = "rounded-full px-3.5 py-2.5 text-sm font-bold ring-1 transition-[color,background-color,box-shadow] duration-150";
const off = "bg-white text-ink ring-brand-500/15 hover:text-brand-500 hover:ring-brand-500/40";
const on = "bg-brand-500 text-white ring-brand-500";

export default function BudgetFinder({ title, items, places, ladders, whole, perEur, placeWord, start = { cur: "EUR", sum: START_EUR } }: {
  title: string;
  items: BudgetItem[];
  places: BudgetPlace[];
  ladders: Ladder[];
  /** Pages of the catalogue with everything counted here. */
  whole: BudgetPlace["href"];
  perEur: BudgetRates;
  /** What the rows are: cities or districts. */
  placeWord: "city" | "district";
  /** The sum shown first. */
  start?: { cur: BudgetCur; sum: number };
}) {
  const lang = useLang();
  const t = (ru: string, enText: string, more?: More) => trIn(lang, ru, enText, more);
  const R = routes(lang);
  const uid = useId();
  const [cur, setCur] = useState<BudgetCur>(start.cur);
  const [sum, setSum] = useState(start.sum); // in `cur`
  const [kind, setKind] = useState<Kind>("all");
  const [beds, setBeds] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const used = useRef(false);
  const touch = () => {
    if (!used.current) track("budget_calc");
    used.current = true;
  };

  const rate = (c: BudgetCur) => perEur[c] ?? 1;
  const eur = Math.floor(sum / rate(cur));
  const usd = eur * perEur.USD;
  const found = useMemo(() => items.filter((i) => fits(i, eur, kind, beds)), [items, eur, kind, beds]);
  const rows = useMemo(() => {
    const n = places.map(() => 0);
    for (const i of found) if (i[1] >= 0) n[i[1]]++;
    return places.map((p, i) => ({ p, n: n[i] })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
  }, [found, places]);

  const money = (v: number, c: BudgetCur = cur) => withCur(num(v, lang), c, lang);
  const inCur = (v: number) => money(roundEstimate(v * rate(cur)));
  const typical = (v: number) => (rate(cur) > 10 ? short(roundEstimate(v * rate(cur))) : inCur(v));
  const short = (v: number) => {
    const text = v >= 1e9 ? `${num(Math.round(v / 1e8) / 10, lang)}${trIn(lang, "\u00a0млрд", "B", { fa: "\u00a0میلیارد", de: "\u00a0Mrd." })}` : v >= 1e6 ? `${num(v / 1e6, lang)}${trIn(lang, "\u00a0млн", "M", { fa: "\u00a0میلیون", de: "\u00a0Mio." })}` : `${num(v / 1e3, lang)}${trIn(lang, "\u00a0тыс.", "k", { fa: "\u00a0هزار", de: "\u00a0Tsd." })}`;
    return withCur(text, cur, lang);
  };
  function changeCur(c: BudgetCur) {
    touch();
    setSum(c === "EUR" ? roundEstimate(eur) : roundEstimate((sum / rate(cur)) * rate(c)));
    setCur(c);
  }
  const curs: BudgetCur[] = perEur.IRT ? ["IRT", "USD", "EUR"] : lang !== "ru" ? ["EUR", "USD", "TRY"] : ["EUR", "USD", "RUB", "KZT"];
  const kinds: [Kind, string][] = [["all", t("Всё жильё", "Any home")], ["flat", t("Квартиры", "Flats")], ["house", t("Дома и виллы", "Houses and villas")]];
  const top = rows[0]?.n ?? 1;

  return (
    <section id="budget" aria-labelledby={`${uid}-h`} className="scroll-mt-28 overflow-hidden rounded-[32px] bg-white ring-1 ring-brand-500/8 sm:rounded-[40px]">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 p-5 sm:p-8">
          <h2 id={`${uid}-h`} className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
          <p className="mt-1.5 text-pretty text-[15px] text-slate-600">{t("Укажите сумму, и страница сразу пересчитает каталог.", "Enter a sum and the page counts the catalogue at once.")}</p>

          <div className="mt-6 flex items-end justify-between gap-3">
            <label htmlFor={`${uid}-s`} className="text-sm font-bold text-ink">{t("Ваш бюджет", "Your budget")}</label>
            <div role="group" aria-label={t("Валюта", "Currency")} className="flex rounded-full bg-sand p-1">
              {curs.map((c) => (
                <button key={c} type="button" aria-pressed={cur === c} aria-label={c} onClick={() => changeCur(c)} className="h-9 min-w-10 rounded-full px-2.5 text-sm font-bold text-slate-600 transition-colors aria-pressed:bg-brand-500 aria-pressed:text-white">{SIGN[c]}</button>
              ))}
            </div>
          </div>
          <input
            id={`${uid}-s`}
            inputMode="numeric"
            autoComplete="off"
            value={sum ? num(sum, lang) : ""}
            onChange={(e) => { touch(); setSum(Number(onlyDigits(e.target.value).slice(0, 12))); }}
            className="mt-2 h-14 w-full rounded-[16px] bg-sand px-4 text-2xl font-bold tabular-nums text-ink outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            type="range"
            aria-label={t("Бюджет, ползунок", "Budget, slider")}
            min={MIN_EUR}
            max={MAX_EUR}
            step={5000}
            value={Math.min(MAX_EUR, Math.max(MIN_EUR, eur))}
            onChange={(e) => { touch(); setSum(roundEstimate(Number(e.target.value) * rate(cur))); }}
            className="mt-3 w-full accent-[var(--color-brand-500)]"
          />
          <div role="group" aria-label={t("Готовые суммы", "Round sums")} className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0.5">
            {PRESETS[cur].map((v) => (
              <button key={v} type="button" aria-pressed={sum === v} onClick={() => { touch(); setSum(v); }} className={`shrink-0 whitespace-nowrap tabular-nums ${pill} ${sum === v ? on : off}`}>{short(v)}</button>
            ))}
          </div>

          <div role="group" aria-label={t("Что ищете", "What you are looking for")} className="mt-6 grid grid-cols-3 gap-1 rounded-[16px] bg-sand p-1 text-sm font-bold sm:text-[15px]">
            {kinds.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => { touch(); setKind(k); }} className="min-h-11 rounded-[12px] px-1 leading-tight text-slate-600 transition-colors aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:shadow-sm">{label}</button>
            ))}
          </div>
          <div role="group" aria-label={t("Планировка", "Layout")} className="mt-3 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((b) => (
              <button key={b} type="button" aria-pressed={beds === b} onClick={() => { touch(); setBeds(beds === b ? null : b); }} className={`tabular-nums ${pill} ${beds === b ? on : off}`}>{b}+1</button>
            ))}
          </div>
          <p className="mt-4 px-1 text-[14px] leading-snug text-slate-600">
            {usd >= CITIZENSHIP_USD
              ? t("С таким бюджетом можно подавать и на гражданство: порог $400\u00a0000.", "With this budget you can also apply for citizenship: the threshold is $400,000.")
              : usd >= RESIDENCE_USD
                ? t("С таким бюджетом можно просить ВНЖ: жильё должно стоить от $200\u00a0000.", "With this budget you can ask for a residence permit: the home must cost from $200,000.")
                : t("Для ВНЖ жильё должно стоить от $200\u00a0000, этот бюджет ниже.", "A residence permit needs a home from $200,000, and this budget is lower.")}{" "}
            <Link href={R.service(usd >= CITIZENSHIP_USD ? "citizenship" : "residence-permit")} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{t("Условия", "The terms")}</Link>
          </p>
        </div>

        <div className="flex min-w-0 flex-col bg-brand-700 p-5 text-white sm:p-8">
          <div aria-live="polite">
            <p className="text-sm text-white/75">{t("В каталоге AZPO сейчас", "In the AZPO catalogue now")}</p>
            <p className="mt-1 text-[1.9rem] font-bold leading-tight tracking-tight tabular-nums sm:text-[2.6rem]">{found.length ? objects(found.length, lang) : t("Пока ничего", "Nothing yet")}</p>
            <p className="mt-1 text-[15px] text-white/80">{sum ? t(`до ${money(sum)}`, `up to ${money(sum)}`, { fa: `تا ${money(sum)}`, de: `bis ${money(sum)}` }) : t("Введите сумму.", "Enter a sum.")}{cur !== "EUR" && sum > 0 && ` (≈ ${money(eur, "EUR")})`}</p>
          </div>

          {kind !== "house" && ladders.map((l) => {
            const steps = l.layouts;
            const here = l.place === null ? items : items.filter((i) => i[1] === l.place);
            return (
              <div key={l.key} className="mt-6">
                <p className="text-[15px] font-bold">{t(`На что хватит ${l.in}`, `What it is enough for ${l.in}`, { fa: `با این مبلغ ${l.in} چه ملکی می‌توان خرید؟`, de: `Was Sie dafür ${l.in} bekommen` })}</p>
                <ul className={`mt-2 grid grid-cols-2 gap-2 ${steps.length > 3 ? "sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-3"}`}>
                  {steps.map((s) => {
                    // Only flats whose price is for this layout: a project's price belongs to its smallest flat.
                    const some = here.some((i) => i[2] === s.beds && fits(i, eur, "flat", s.beds));
                    const enough = eur >= s.typical;
                    const inner = (
                      <>
                        <span className="flex items-center justify-between gap-1 text-lg font-bold leading-none">{s.layout}{enough && <span aria-hidden className="text-[#15803d]">✓</span>}</span>
                        <span className={`mt-1.5 block whitespace-nowrap text-[13px] tabular-nums ${enough ? "text-ink/70" : "text-white/70"}`}>{t("обычно", "usually", { fa: "میانه" })} {typical(s.typical)}</span>
                        <span className={`mt-1.5 block text-[13px] font-bold leading-tight ${enough ? "text-brand-500" : some ? "text-white" : "text-white/60"}`}>
                          {enough ? t("хватает", "enough") : some ? t("есть дешевле", "some cost less") : t("не хватает", "not enough")}
                        </span>
                      </>
                    );
                    const box = `block h-full rounded-[16px] p-3 transition-colors ${enough ? "bg-white text-ink hover:bg-brand-50" : some ? "bg-white/10 ring-1 ring-white/30 hover:bg-white/15" : "bg-white/5 text-white/70"}`;
                    return <li key={s.layout}>{some ? <Link href={budgetHref(l, eur, "flat", s.beds)} prefetch={false} rel="nofollow" className={box}>{inner}</Link> : <span className={box}>{inner}</span>}</li>;
                  })}
                </ul>
              </div>
            );
          })}

          <div className="mt-auto pt-6">
            {found.length > 0 && <Link href={budgetHref({ href: whole }, eur, kind, beds)} prefetch={false} rel="nofollow" className="btn mb-2 w-full bg-white text-brand-700 hover:bg-brand-50">{t(`Посмотреть ${objects(found.length, lang)}`, `See ${objects(found.length, lang)}`, { fa: `مشاهدهٔ ${objects(found.length, lang)}`, de: `${objects(found.length, lang)} ansehen` })}</Link>}
            <a href="#lead" className="btn btn-ghost-light w-full">{t("Получить подборку под мой бюджет", "Get a selection for my budget")}</a>
            <p className="mt-3 text-[13px] leading-snug text-white/65">{t("У строящихся комплексов учтена цена самой маленькой квартиры.", "Complexes under construction count with the price of their smallest flat.")}</p>
          </div>
        </div>
        {/* Where there are such objects: under both parts. */}
        {rows.length > 0 && (
          <div className="min-w-0 p-5 sm:p-8 lg:col-span-2">
              <p className="font-bold text-ink">{placeWord === "city" ? t("Где больше выбор", "Where the choice is larger") : t("В каких районах", "In which districts")}</p>
              <ul className="mt-2 grid gap-x-14 gap-y-0.5 lg:grid-cols-2">
                {rows.slice(0, all ? undefined : ROWS).map(({ p, n }) => (
                  <li key={p.key}>
                    <Link href={budgetHref(p, eur, kind, beds)} prefetch={false} rel="nofollow" className="group grid min-h-10 grid-cols-[7.5rem_minmax(0,1fr)_2.25rem] items-center gap-3 text-[15px] sm:grid-cols-[9rem_minmax(0,1fr)_2.25rem]">
                      <span className="truncate font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 group-hover:decoration-brand-500">{p.name}</span>
                      <span aria-hidden className="h-3"><span className="block h-full min-w-1 rounded-e-[4px] bg-brand-500 transition-[width] duration-300 ease-out" style={{ width: `${(n / top) * 100}%` }} /></span>
                      <span className="text-end font-bold tabular-nums text-ink">{n}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {rows.length > ROWS && <button type="button" onClick={() => setAll(!all)} className="mt-1 min-h-11 text-sm font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{all ? t("Свернуть", "Show less") : t(`Показать ещё ${rows.length - ROWS}`, `Show ${rows.length - ROWS} more`, { fa: `نمایش ${rows.length - ROWS} مورد دیگر`, de: `${rows.length - ROWS} weitere anzeigen` })}</button>}
          </div>
        )}
      </div>
    </section>
  );
}

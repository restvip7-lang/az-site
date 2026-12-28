"use client";
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { CITIZENSHIP_USD, RESIDENCE_USD, purchaseCosts, roundEstimate, type CalcCur, type CostKey, type PerEur } from "@/lib/guide/costs";
import { trIn } from "@/lib/lang";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";

const CURS: [CalcCur, string][] = [["EUR", "€"], ["USD", "$"], ["RUB", "₽"], ["TRY", "₺"]];
const MIN_EUR = 30_000;
const MAX_EUR = 600_000;

type Pair = [ru: string, en: string];
const ROW: Record<CostKey, { name: Pair; note: Pair }> = {
  deed: { name: ["Сбор за ТАПУ", "Title deed fee"], note: ["от цены в договоре", "of the price in the deed"] },
  office: { name: ["Услуги кадастра", "Land registry service"], note: ["тариф 2026 года для сделки с иностранцем", "2026 tariff for a deal with a foreigner"] },
  certificate: { name: ["Справка об обмене валюты", "Currency exchange certificate"], note: ["зависит от банка", "depends on the bank"] },
  translator: { name: ["Переводчик на сделке", "Interpreter at the signing"], note: ["присяжный, если вы не говорите по-турецки", "sworn, if you do not speak Turkish"] },
  papers: { name: ["Перевод паспорта", "Passport translation"], note: ["с заверением у нотариуса", "certified by a notary"] },
  dask: { name: ["Страховка DASK", "DASK insurance"], note: ["на год, зависит от площади и района", "for a year, depends on the area and the district"] },
  utilities: { name: ["Вода и электричество", "Water and electricity"], note: ["договоры на ваше имя", "contracts in your name"] },
  iskan: { name: ["Искан", "Occupancy permit (iskan)"], note: ["ноль, если застройщик включил его в цену", "zero if the developer included it in the price"] },
  proxy: { name: ["Доверенность", "Power of attorney"], note: ["нотариус и перевод", "notary and translation"] },
  valuation: { name: ["Отчёт об оценке", "Valuation report"], note: ["нужен для гражданства", "needed for citizenship"] },
};

function Toggle({ checked, onChange, title, hint }: { checked: boolean; onChange: (v: boolean) => void; title: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[16px] bg-sand p-3.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand-500 peer-checked:after:translate-x-4" />
      <span>
        <span className="block text-[15px] font-bold leading-snug text-ink">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-slate-600">{hint}</span>
      </span>
    </label>
  );
}

/**
 * The buyer's costs on top of the price. Amounts come from lib/guide/costs: exact where a law or a tariff sets them,
 * a range where the market does. `perEur`: today's rates, so every currency of the calculator agrees.
 */
export default function CostCalc({ perEur, rateNote }: { perEur: PerEur; rateNote: string }) {
  const lang = useLang();
  const en = lang === "en";
  const t = (ru: string, enText: string) => trIn(lang, ru, enText);
  const R = routes(lang);
  const uid = useId();
  const [cur, setCur] = useState<CalcCur>("EUR");
  const [price, setPrice] = useState(100_000); // in `cur`
  const [area, setArea] = useState(60);
  const [isNew, setNew] = useState(false);
  const [wholeFee, setWhole] = useState(true);
  const [remote, setRemote] = useState(false);
  const [citizenship, setCitizenship] = useState(false);
  const used = useRef(false);
  const touch = () => {
    if (used.current) return;
    used.current = true;
    track("cost_calc");
  };

  const eur = price / perEur[cur];
  const usd = eur * perEur.USD;
  const { rows, min, max } = useMemo(
    () => purchaseCosts({ price: eur, area, isNew, wholeFee, remote, citizenship }, perEur.TRY),
    [eur, area, isNew, wholeFee, remote, citizenship, perEur.TRY],
  );
  const sign = CURS.find(([c]) => c === cur)![1];
  const num = (v: number) => v.toLocaleString(en ? "en-US" : "ru-RU");
  const money = (a: number, b = a) => {
    const [x, y] = [roundEstimate(a * perEur[cur]), roundEstimate(b * perEur[cur])];
    const text = x === y ? num(x) : `${num(x)}–${num(y)}`;
    return en ? `${sign}${text}` : `${text} ${sign}`;
  };
  const pct = (v: number) => (eur ? (v / eur) * 100 : 0).toLocaleString(en ? "en-US" : "ru-RU", { maximumFractionDigits: 1 });

  function changeCur(c: CalcCur) {
    touch();
    setPrice(roundEstimate((price / perEur[cur]) * perEur[c]));
    setCur(c);
  }

  return (
    <section id="calc" aria-labelledby={`${uid}-h`} className="scroll-mt-28 overflow-hidden rounded-[32px] bg-white ring-1 ring-brand-500/8 sm:rounded-[40px]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="p-5 sm:p-8">
          <h2 id={`${uid}-h`} className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t("Калькулятор расходов", "Cost calculator")}</h2>
          <p className="mt-1.5 text-pretty text-[15px] text-slate-600">{t("Укажите цену квартиры, и мы посчитаем, сколько уйдёт на оформление.", "Enter the price of the flat to see what the paperwork will cost.")}</p>

          <div className="mt-6">
            <div className="flex items-end justify-between gap-3">
              <label htmlFor={`${uid}-p`} className="text-sm font-bold text-ink">{t("Цена квартиры", "Price of the flat")}</label>
              <div role="group" aria-label={t("Валюта", "Currency")} className="flex rounded-full bg-sand p-1">
                {CURS.map(([c, s]) => (
                  <button key={c} type="button" aria-pressed={cur === c} aria-label={c} onClick={() => changeCur(c)} className="h-8 min-w-9 rounded-full px-2.5 text-sm font-bold text-slate-600 transition-colors aria-pressed:bg-brand-500 aria-pressed:text-white">{s}</button>
                ))}
              </div>
            </div>
            <input
              id={`${uid}-p`}
              inputMode="numeric"
              autoComplete="off"
              value={price ? num(price) : ""}
              onChange={(e) => { touch(); setPrice(Number(e.target.value.replace(/\D/g, "").slice(0, 10))); }}
              className="mt-2 h-14 w-full rounded-[16px] bg-sand px-4 text-2xl font-bold tabular-nums text-ink outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              type="range"
              aria-label={t("Цена, ползунок", "Price, slider")}
              min={MIN_EUR}
              max={MAX_EUR}
              step={5000}
              value={Math.min(MAX_EUR, Math.max(MIN_EUR, eur))}
              onChange={(e) => { touch(); setPrice(roundEstimate(Number(e.target.value) * perEur[cur])); }}
              className="mt-3 w-full accent-[var(--color-brand-500)]"
            />
          </div>

          <label className="mt-5 block">
            <span className="flex justify-between text-sm font-bold text-ink">{t("Площадь", "Area")}<span className="tabular-nums text-brand-500">{area} {t("м²", "m²")}</span></span>
            <input type="range" min={30} max={250} step={5} value={area} onChange={(e) => { touch(); setArea(Number(e.target.value)); }} className="mt-3 w-full accent-[var(--color-brand-500)]" />
          </label>

          <div role="group" aria-label={t("Какая квартира", "Kind of flat")} className="mt-5 grid grid-cols-2 gap-1 rounded-[16px] bg-sand p-1 text-[15px] font-bold">
            {([[false, t("Вторичный рынок", "Resale")], [true, t("От застройщика", "From a developer")]] as const).map(([v, label]) => (
              <button key={label} type="button" aria-pressed={isNew === v} onClick={() => { touch(); setNew(v); }} className="min-h-11 rounded-[12px] px-2 text-slate-600 transition-colors aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:shadow-sm">{label}</button>
            ))}
          </div>

          <div className="mt-3 grid gap-2">
            <Toggle checked={wholeFee} onChange={(v) => { touch(); setWhole(v); }} title={t("Весь сбор за ТАПУ плачу я", "I pay the whole deed fee")} hint={t("4% вместо 2%. По закону половину платит продавец, но на практике часто всё платит покупатель.", "4% instead of 2%. By law the seller pays half, but in practice the buyer often pays it all.")} />
            <Toggle checked={remote} onChange={(v) => { touch(); setRemote(v); }} title={t("Покупаю по доверенности", "I buy under a power of attorney")} hint={t("Без поездки в Турцию на сделку.", "Without travelling to Turkey for the signing.")} />
            <Toggle checked={citizenship} onChange={(v) => { touch(); setCitizenship(v); }} title={t("Покупаю под гражданство", "I buy for citizenship")} hint={t("Добавится обязательный отчёт об оценке.", "Adds the compulsory valuation report.")} />
          </div>
          {usd > 0 && (
            <p className="mt-3 px-1 text-[14px] leading-snug text-slate-600">
              {usd >= CITIZENSHIP_USD
                ? t("Цена проходит порог гражданства, $400\u00a0000.", "The price passes the $400,000 threshold for citizenship.")
                : usd >= RESIDENCE_USD
                  ? t("Цена проходит порог ВНЖ, $200\u00a0000. Для гражданства нужно $400\u00a0000.", "The price passes the $200,000 threshold for a residence permit. Citizenship needs $400,000.")
                  : t("Для ВНЖ жильё должно стоить от $200\u00a0000, эта цена ниже.", "A residence permit needs a home from $200,000, and this price is lower.")}{" "}
              <Link href={R.service(usd >= CITIZENSHIP_USD ? "citizenship" : "residence-permit")} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{t("Условия", "The terms")}</Link>
            </p>
          )}
        </div>

        <div className="bg-brand-700 p-5 text-white sm:p-8">
          <div aria-live="polite">
            <p className="text-sm text-white/75">{t("Расходы сверх цены", "Costs on top of the price")}</p>
            <p className="mt-1 text-[1.9rem] font-bold leading-tight tracking-tight tabular-nums sm:text-[2.6rem]">{eur ? money(min, max) : "0"}</p>
            <p className="mt-1 text-[15px] text-white/80">{eur ? t(`Это ${pct(min)}–${pct(max)}% от цены. Всего с квартирой ${money(eur + min, eur + max)}.`, `That is ${pct(min)}–${pct(max)}% of the price. With the flat it comes to ${money(eur + min, eur + max)}.`) : t("Введите цену квартиры.", "Enter the price of the flat.")}</p>
          </div>
          <dl className="mt-5 divide-y divide-white/12 border-y border-white/12">
            {rows.map((r) => (
              <div key={r.key} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="min-w-0">
                  <span className="block text-[15px] font-bold leading-snug">{ROW[r.key].name[en ? 1 : 0]}</span>
                  <span className="block text-[13px] leading-snug text-white/65">{r.key === "deed" ? `${wholeFee ? 4 : 2}% ` : ""}{ROW[r.key].note[en ? 1 : 0]}</span>
                </dt>
                <dd className="shrink-0 whitespace-nowrap text-right text-[15px] font-bold tabular-nums">{money(r.min, r.max)}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-4 grid gap-1.5 text-[13px] leading-snug text-white/75">
            <li>{t("Одна сумма: её задаёт закон или тариф. Диапазон: ориентир рынка.", "A single amount is set by law or a tariff. A range is a market guide.")}</li>
            <li>{t("Комиссия агентства, НДС и мебель сюда не входят.", "The agent's commission, VAT and furniture are not included.")}</li>
            <li>{rateNote}</li>
          </ul>
          <a href="#lead" className="btn mt-5 w-full bg-white text-brand-700 hover:bg-brand-50">{t("Получить точную смету", "Get an exact estimate")}</a>
        </div>
      </div>
    </section>
  );
}

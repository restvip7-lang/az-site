"use client";
// Homes sold to foreigners by year (TÜİK): all of Turkey, the province of Antalya and Alanya.
import { useState } from "react";
import { num } from "@/lib/format";
import { trIn, type More, locale } from "@/lib/lang";
import { FOREIGN_PART, FOREIGN_SALES, partChange, type MarketPlace } from "@/lib/prices/market";
import { useLang } from "@/lib/use-lang";

export default function ForeignSales({ start }: { start: MarketPlace }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [place, setPlace] = useState(start);
  const names: [MarketPlace, string][] = [["turkey", t("Вся Турция", "All of Turkey")], ["antalya", t("Провинция Анталья", "Antalya province")], ["alanya", t("Алания", "Alanya")]];
  const years = [...FOREIGN_SALES[place].map(([year, n]) => ({ year, n, part: false })), { year: FOREIGN_PART.year, n: FOREIGN_PART.now[place], part: true }];
  const max = Math.max(...years.map((y) => y.n));
  const change = partChange(place);
  const pct = `\u200e${change > 0 ? "+" : "−"}${Math.abs(change).toLocaleString(locale(lang))}${trIn(lang, "%", "%")}`;
  return (
    <figure>
      <figcaption className="text-lg font-bold leading-snug text-ink sm:text-xl">{t("Сколько жилья покупают иностранцы", "How many homes foreigners buy")}</figcaption>
      <div role="group" aria-label={t("Где", "Where")} className="mt-4 flex rounded-[16px] bg-sand p-1 text-[13px] font-bold sm:text-[15px]">
        {names.map(([k, label]) => <button key={k} type="button" aria-pressed={k === place} onClick={() => setPlace(k)} className="min-h-11 flex-1 rounded-[12px] px-2 leading-tight text-slate-600 transition-colors aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:shadow-sm">{label}</button>)}
      </div>
      <ol className="mt-8 grid grid-cols-8 gap-1 sm:gap-3">
        {years.map((y) => (
          <li key={y.year} className="flex flex-col items-center">
            <span className="relative h-44 w-full sm:h-56">
              <span className="absolute left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold tabular-nums text-ink transition-[bottom] duration-500 ease-out sm:text-sm" style={{ bottom: `${(y.n / max) * 100}%` }}>{num(y.n, lang)}</span>
              <span aria-hidden className={`absolute inset-x-0 bottom-0 rounded-t-[4px] transition-[height] duration-500 ease-out ${y.part ? "bg-[repeating-linear-gradient(135deg,var(--color-brand-500)_0_5px,var(--color-brand-200)_5px_9px)]" : "bg-brand-500"}`} style={{ height: `${(y.n / max) * 100}%` }} />
            </span>
            <span className="w-full border-t border-line pt-1.5 text-center text-xs tabular-nums text-ink/75 sm:text-sm">{y.year}{y.part && <span className="block text-[10px] leading-tight sm:text-xs">{t(`${FOREIGN_PART.months} мес.`, `${FOREIGN_PART.months} months`, { fa: `${FOREIGN_PART.months} ماه`, de: `${FOREIGN_PART.months} Monate` })}</span>}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-pretty text-sm leading-relaxed text-ink/70">
        {t(
          `Жильё, проданное иностранцам, по годам. За ${FOREIGN_PART.months} месяцев ${FOREIGN_PART.year} года ${num(FOREIGN_PART.now[place], lang)}: ${pct} к тем же месяцам ${FOREIGN_PART.year - 1} года (${num(FOREIGN_PART.before[place], lang)}). Данные TÜİK.`,
          `Homes sold to foreigners, by year. In the first ${FOREIGN_PART.months} months of ${FOREIGN_PART.year}: ${num(FOREIGN_PART.now[place], lang)}, ${pct} against the same months of ${FOREIGN_PART.year - 1} (${num(FOREIGN_PART.before[place], lang)}). TÜİK data.`, { fa: `خانه‌های فروخته‌شده به خارجی‌ها به تفکیک سال. در ${FOREIGN_PART.months} ماه نخست ${FOREIGN_PART.year}: ${num(FOREIGN_PART.now[place], lang)}، یعنی ${pct} نسبت به دورهٔ مشابه سال ${FOREIGN_PART.year - 1} (${num(FOREIGN_PART.before[place], lang)}). داده‌های TÜİK (مرکز آمار ترکیه).`, de: `An Ausländer verkaufte Immobilien nach Jahren. In den ersten ${FOREIGN_PART.months} Monaten ${FOREIGN_PART.year}: ${num(FOREIGN_PART.now[place], lang)}, das sind ${pct} gegenüber denselben Monaten ${FOREIGN_PART.year - 1} (${num(FOREIGN_PART.before[place], lang)}). Daten von TÜİK.` },
        )}
      </p>
    </figure>
  );
}

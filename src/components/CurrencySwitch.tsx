"use client";
import { CURS, setCur, useCur, type Cur } from "@/lib/currency";
import { useTr } from "@/lib/use-lang";
import { track } from "@/lib/track";

const pick = (c: Cur) => {
  setCur(c);
  track("currency_switch", { currency: c });
};

const NAMES: Record<Cur, [string, string]> = { EUR: ["Евро", "Euro"], USD: ["Доллар", "Dollar"], RUB: ["Рубль", "Rouble"], KZT: ["Тенге", "Tenge"], TRY: ["Лира", "Lira"] };

/** Currency of all prices on the site: a small select (header) or a row of chips (object page). */
export default function CurrencySwitch({ variant = "select", dark = false, className = "" }: { variant?: "select" | "chips"; dark?: boolean; className?: string }) {
  const t = useTr();
  const cur = useCur();
  if (variant === "chips")
    return (
      <div role="group" aria-label={t("Валюта цен", "Price currency")} className={`flex flex-wrap gap-1 ${className}`}>
        {CURS.map(([c, sign]) => (
          <button
            key={c}
            type="button"
            aria-pressed={cur === c}
            title={t(NAMES[c][0], NAMES[c][1])}
            onClick={() => pick(c)}
            className={`h-8 min-w-9 rounded-full px-2.5 text-sm font-bold transition-colors duration-150 ${cur === c ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-500 hover:bg-brand-100"}`}
          >
            {sign}
          </button>
        ))}
      </div>
    );
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t("Валюта цен", "Price currency")}</span>
      <select
        value={cur}
        onChange={(e) => pick(e.target.value as Cur)}
        className={`h-7 cursor-pointer appearance-none rounded-full pl-3 pr-7 text-[11px] font-bold outline-none ${dark ? "bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/15" : "bg-white text-brand-500 ring-1 ring-line"}`}
      >
        {CURS.map(([c, sign]) => <option key={c} value={c} className="text-ink">{t("Валюта", "Currency")}: {sign} {t(NAMES[c][0], NAMES[c][1])}</option>)}
      </select>
      <svg aria-hidden viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" className={`pointer-events-none absolute right-2.5 ${dark ? "text-white/80" : "text-brand-500"}`}><path d="m6 9 6 6 6-6" /></svg>
    </label>
  );
}

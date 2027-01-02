"use client";
import { useId, useRef, useState } from "react";
import { track } from "@/lib/track";
import { formatPrice } from "@/lib/format";
import { trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import AskButton from "./AskButton";

/**
 * Rough instalment plan for a new build: first payment and the monthly sum until completion.
 * Developers set their own terms, so the result is a guide and the expert sends the real schedule.
 */
export default function InstallmentCalc({ price, currency, id }: { price: number; currency: "USD" | "EUR"; id: number }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const uid = useId();
  const [first, setFirst] = useState(50);
  const [months, setMonths] = useState(24);
  const used = useRef(false);
  const touch = () => {
    if (used.current) return;
    used.current = true;
    track("installment_calc", { id });
  };
  const down = Math.round((price * first) / 100);
  const monthly = Math.round((price - down) / months);
  const money = (n: number) => formatPrice(n, currency, lang);

  return (
    <section aria-labelledby={`${uid}-h`} className="mt-6 rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-8">
      <h2 id={`${uid}-h`} className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t("Рассрочка от застройщика", "Developer instalment plan")}</h2>
      <p className="mt-1 text-pretty text-sm text-slate-600">{t("Примерный расчёт: условия у каждого застройщика свои.", "A rough estimate: every developer has its own terms.")}</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="flex justify-between text-sm font-bold text-ink">{t("Первый взнос", "First payment")}<span className="tabular-nums text-brand-500">{first}{t("%", "%")}</span></span>
          <input type="range" min={20} max={80} step={5} value={first} onChange={(e) => { touch(); setFirst(Number(e.target.value)); }} className="mt-3 w-full accent-[var(--color-brand-500)]" />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm font-bold text-ink">{t("Срок", "Term")}<span className="tabular-nums text-brand-500">{months} {t("мес.", "mo")}</span></span>
          <input type="range" min={6} max={48} step={6} value={months} onChange={(e) => { touch(); setMonths(Number(e.target.value)); }} className="mt-3 w-full accent-[var(--color-brand-500)]" />
        </label>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3" aria-live="polite">
        <div className="rounded-[20px] bg-sand p-4">
          <dt className="text-[13px] text-slate-600">{t("Сразу", "Upfront")}</dt>
          <dd className="mt-1 text-xl font-bold tabular-nums text-brand-500 sm:text-2xl">{money(down)}</dd>
        </div>
        <div className="rounded-[20px] bg-sand p-4">
          <dt className="text-[13px] text-slate-600">{t("В месяц", "Per month")}</dt>
          <dd className="mt-1 text-xl font-bold tabular-nums text-brand-500 sm:text-2xl">{money(monthly)}</dd>
        </div>
      </dl>
      <AskButton
        className="btn btn-primary mt-5 max-sm:w-full"
        title={t("Точный график рассрочки", "Exact instalment schedule")}
        text={t(`Оставьте телефон: эксперт узнает условия застройщика и пришлёт график. Ваш расчёт: первый взнос ${first}%, срок ${months} мес.`, `Leave your phone: the expert will ask the developer for the terms and send you the schedule. Your numbers: first payment ${first}%, ${months} months.`, { fa: `شمارهٔ تماس خود را وارد کنید: کارشناس شرایط را از سازنده می‌پرسد و جدول پرداخت را برایتان می‌فرستد. محاسبهٔ شما: پیش‌پرداخت ${first} درصد، مدت ${months} ماه.`, de: `Hinterlassen Sie Ihre Telefonnummer: Der Experte erfragt die Bedingungen beim Bauträger und schickt Ihnen den Zahlungsplan. Ihre Angaben: Anzahlung ${first}\u00a0%, ${months} Monate.` })}
        context={t(`точный график рассрочки, объект ID ${id}: первый взнос ${first}% (${money(down)}), срок ${months} мес`, `exact instalment schedule, property ID ${id}: first payment ${first}% (${money(down)}), ${months} months`, { fa: `جدول دقیق پرداخت، ملک ID ${id}: پیش‌پرداخت ${first}٪ (${money(down)})، ${months} ماه`, de: `genauer Zahlungsplan, Immobilie ID ${id}: Anzahlung ${first}\u00a0% (${money(down)}), ${months} Monate` })}
      >
        {t("Запросить точный график", "Ask for the exact schedule")}
      </AskButton>
    </section>
  );
}

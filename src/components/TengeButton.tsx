"use client";
import { setCur, useCur } from "@/lib/currency";
import { track } from "@/lib/track";

/** Turns all prices of the site to tenge and back. */
export default function TengeButton({ className = "" }: { className?: string }) {
  const on = useCur() === "KZT";
  const press = () => {
    setCur(on ? "EUR" : "KZT");
    track("currency_switch", { currency: on ? "EUR" : "KZT" });
  };
  return (
    <button type="button" role="switch" aria-checked={on} onClick={press} className={`inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-5 py-2.5 text-left text-[15px] font-bold leading-tight text-ink ring-1 ring-brand-500/15 transition-[box-shadow] hover:ring-brand-500/40 ${className}`}>
      <span aria-hidden className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-brand-500" : "bg-brand-200"}`}>
        <span className={`absolute left-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm text-brand-500 transition-transform duration-200 ease-out ${on ? "translate-x-5" : ""}`}>₸</span>
      </span>
      Все цены сайта в тенге
    </button>
  );
}

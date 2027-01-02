"use client";
// Interactive parts of the object page: the price card with the expert, the section tabs and "Поделиться".
import Image from "next/image";
import { useEffect, useState } from "react";
import LeadForm from "./LeadForm";
import CurrencySwitch from "./CurrencySwitch";
import Price from "./Price";
import { MessengerIcon } from "./icons";
import type { Expert } from "./ConsultCard";
import { CONTACTS, FA_LINE, lineOf } from "@/lib/contacts";
import { trIn, type More } from "@/lib/lang";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";
import { useRotation } from "@/lib/use-rotation";

/**
 * Sticky card beside the photos: the price in the buyer's currencies, an AZPO expert (a new one on every
 * visit, then in turn, so all of them are shown equally) and the ways to ask about the object. "Записаться
 * на просмотр" opens the request form right in the card.
 */
export function PriceCard({ value, currency, from, note, saving, sold, instalments, experts, waText, context }: {
  value: number | null; currency: "USD" | "EUR"; from: boolean; note: string | null; saving?: number | null; sold: boolean; instalments: boolean;
  experts: Expert[]; waText: string; context: string;
}) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const { i, ready, hold } = useRotation(experts.length);
  const [form, setForm] = useState(false);
  const e = experts[i];
  const btn = "flex h-12 items-center justify-center gap-2 rounded-full font-bold transition-[filter,background-color,color] duration-150";
  return (
    <aside aria-label={t("Цена и связь с экспертом", "Price and contact")} {...hold} className="rounded-[30px] bg-white p-6 shadow-[0_24px_50px_-30px_rgb(22_52_87/0.5)]">
      {sold ? (
        <p className="text-[28px] font-bold leading-none text-slate-500">{t("Продано", "Sold")}</p>
      ) : (
        <>
          <p className="text-[32px] font-bold leading-none tabular-nums text-brand-500">
            {from && value ? <span className="me-1.5 text-lg font-normal text-muted-ink">{t("от", "from")}</span> : null}
            <Price value={value} currency={currency} />
          </p>
          {note && <p className="mt-2 text-sm tabular-nums text-slate-600">{note}</p>}
          {saving ? (
            <a href="#compare" className="mt-3 flex items-center justify-between gap-3 rounded-[16px] bg-permit/8 px-4 py-3 text-[14px] font-bold leading-snug text-permit transition-colors hover:bg-permit/14">
              <span>{t("На ", "")}<Price value={saving} currency={currency} />{t(" дешевле похожих в этом комплексе", " below similar ones in this complex")}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden><path d="M12 5v14m0 0 6-6m-6 6-6-6" /></svg>
            </a>
          ) : null}
          {value ? <CurrencySwitch variant="chips" className="mt-3" /> : null}
          {instalments && <a href="#instalments" className="mt-2 inline-block text-sm font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{t("Рассчитать рассрочку", "Instalment calculator")}</a>}
        </>
      )}
      <div className="my-5 h-px bg-line" />
      {e && (
        <div className={`flex items-center gap-3 ${ready ? "" : "invisible"}`}>
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-sand">
            <Image key={e.photo} src={e.photo} alt="" fill sizes="56px" className="animate-fade object-cover object-top" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-bold text-ink">{e.name}</span>
            <span className="block text-[13px] leading-snug text-slate-600">{e.role}</span>
            {e.langs && <span className="block text-[13px] leading-snug text-slate-600">{e.langs}</span>}
          </span>
        </div>
      )}
      {lang === "fa" && <p className="mt-3 text-pretty text-[13px] leading-relaxed text-slate-600">{`${FA_LINE.name} در واتساپ و تلفن به فارسی پاسخ می‌دهد.`}</p>}
      <div className="mt-4 grid gap-2">
        {/* The quickest way to ask: highlighted once per visit. */}
        <a href={`${lineOf(lang).whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener" data-hl="ring" data-once="object-wa" className={`${btn} bg-[#25d366] text-white [--ring:rgb(37_211_102/0.6)] hover:brightness-105`}>
          <MessengerIcon name="whatsapp" />{t("Спросить в WhatsApp", "Ask on WhatsApp")}
        </a>
        <div className="grid grid-cols-2 gap-2">
          <a href={CONTACTS.telegram} target="_blank" rel="noopener" className={`${btn} bg-[#2aabee] text-white hover:brightness-105`}><MessengerIcon name="telegram" />{t("Telegram", "Telegram")}</a>
          <a href={lineOf(lang).phoneHref} className={`${btn} bg-brand-500 text-white hover:bg-brand-700`}><MessengerIcon name="phone" />{t("Позвонить", "Call")}</a>
        </div>
        {!form && (
          <button type="button" onClick={() => setForm(true)} aria-expanded={form} className={`${btn} text-brand-500 ring-2 ring-inset ring-brand-500 hover:bg-brand-500 hover:text-white`}>
            {sold ? t("Подобрать похожий", "Find a similar one") : t("Записаться на просмотр", "Book a viewing")}
          </button>
        )}
      </div>
      {form && (
        <div className="mt-5">
          <p className="mb-3 font-bold text-ink">{sold ? t("Подберём похожий объект", "We'll find a similar property") : t("Запись на просмотр", "Book a viewing")}</p>
          <LeadForm form="object" context={context} />
        </div>
      )}
    </aside>
  );
}

/** Tabs to the sections of the page; the one being read is highlighted. */
export function SectionTabs({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((x) => document.getElementById(x.id)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((en) => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (seen) setOn(seen.target.id);
    }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label={trIn(useLang(), "Разделы страницы", "Page sections")} className="sticky top-16 z-20 -mx-4 bg-sand/95 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0 lg:top-[72px]">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white p-1.5 ring-1 ring-line">
        {items.map((x) => (
          <li key={x.id} className="shrink-0">
            <a href={`#${x.id}`} aria-current={on === x.id ? "true" : undefined}
              className={`block rounded-full px-4 py-2 text-sm font-bold transition-colors duration-150 ${on === x.id ? "bg-brand-500 text-white" : "text-brand-500 hover:bg-sand"}`}>{x.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "Поделиться": the phone's share sheet where there is one, otherwise the link is copied. */
export function ShareButton({ title, compact }: { title: string; compact?: boolean }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {}
  };
  return (
    <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-brand-500 ring-1 ring-brand-500/25 transition-[box-shadow] duration-150 hover:ring-brand-500/60">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13" /></svg>
      <span aria-live="polite" className={compact && !done ? "max-sm:sr-only" : undefined}>{done ? t("Ссылка скопирована", "Link copied") : t("Поделиться", "Share")}</span>
    </button>
  );
}

/** The presentation of the object as a file: to save, print or forward. */
export function PdfButton({ id }: { id: number }) {
  const lang = useLang();
  return (
    <a href={`/api/pdf/${lang === "ru" ? "" : `${lang}-`}${id}.pdf`} target="_blank" rel="nofollow noopener" onClick={() => track("object_pdf", { id })}
      className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 max-sm:px-3 text-sm font-bold text-brand-500 ring-1 ring-brand-500/25 transition-[box-shadow] duration-150 hover:ring-brand-500/60">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 20h16" /></svg>
      {trIn(lang, "Скачать PDF", "Download PDF")}
    </a>
  );
}

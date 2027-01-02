"use client";
import Link from "next/link";
import type { RefObject } from "react";
import type { AiResult, ChipKey } from "@/lib/ai-search";
import { trIn, type Lang, type More } from "@/lib/lang";

const EXAMPLES_RU = ["Двушка в Алании до 150 000 € с видом на море", "Вилла под гражданство в Анталии", "Квартира 1+1 у моря для сдачи в аренду"];
const EXAMPLES_EN = ["2+1 in Alanya up to €150,000 with sea view", "Villa for citizenship in Antalya", "1+1 by the sea to rent out"];

/**
 * The AI side of the hero search: one line in the visitor's own words. What the rules understood
 * shows as chips that can be removed; the search button and the way back to the filters live in HeroSearch.
 */
export default function AiPanel({ lang, inputId, inputRef, text, onText, result, onRemove, tried, near }: {
  lang: Lang;
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  text: string;
  onText: (v: string) => void;
  result: AiResult;
  onRemove: (k: ChipKey) => void;
  tried: boolean;
  near: { label: string; href: string; n: number }[] | null;
}) {
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const examples = EXAMPLES_RU.map((ru, i) => t(ru, EXAMPLES_EN[i]));

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 flex items-center gap-2 text-[13px] font-bold text-ink">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden className="text-sky">
          <path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
        </svg>
        {t("Опишите своими словами, что ищете", "Describe what you are looking for")}
      </label>
      <input
        id={inputId}
        ref={inputRef}
        value={text}
        onChange={(e) => onText(e.target.value)}
        placeholder={examples[0]}
        enterKeyHint="search"
        autoComplete="off"
        className="field !h-14 text-[15px]"
      />

      <div aria-live="polite" className="mt-3 min-h-8">
        {result.chips.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-1.5" aria-label={t("Что я понял", "What I understood")}>
            <li className="me-1 text-xs font-bold text-muted-ink">{t("Понял:", "Understood:")}</li>
            {result.chips.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={() => onRemove(c.key)}
                  aria-label={t(`Убрать: ${c.label}`, `Remove: ${c.label}`, { fa: `حذف: ${c.label}`, de: `Entfernen: ${c.label}` })}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-50 px-3 text-[13px] font-bold text-brand-500 ring-1 ring-inset ring-brand-100 transition-colors hover:bg-brand-100"
                >
                  {c.label}<span aria-hidden className="text-muted-ink">×</span>
                </button>
              </li>
            ))}
          </ul>
        ) : tried && text.trim() ? (
          <p className="text-pretty text-[13px] text-ink">
            {t("Не нашёл в запросе город, тип, комнаты или бюджет. Попробуйте как в примере или ", "I couldn't find a city, type, rooms or budget. Try it like the example or ")}
            <a href="#consult" className="font-bold text-brand-500 underline underline-offset-2">{t("отправьте запрос специалисту", "send your request to a specialist")}</a>.
          </p>
        ) : (
          <ul className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 sm:flex-wrap" aria-label={t("Примеры запросов", "Example requests")}>
            {examples.map((x) => (
              <li key={x} className="shrink-0">
                <button type="button" onClick={() => onText(x)} className="h-8 rounded-full bg-sand px-3 text-[13px] text-brand-700 ring-1 ring-inset ring-line transition-colors hover:bg-brand-50">{x}</button>
              </li>
            ))}
          </ul>
        )}
        {near && (
          <div className="mt-2.5 rounded-[18px] bg-sand p-3 text-[13px] text-ink">
            <p className="font-bold">{t("Точных совпадений нет. Ближайшие варианты:", "No exact matches. The nearest options:")}</p>
            <ul className="mt-1.5 space-y-1">
              {near.map((o) => (
                <li key={o.href}><Link href={o.href} className="font-bold text-brand-500 underline underline-offset-2">{t(`без «${o.label}»`, `without “${o.label}”`, { fa: `بدون «${o.label}»`, de: `ohne „${o.label}“` })}</Link> <span className="text-muted-ink">· {o.n}</span></li>
              ))}
              <li><a href="#consult" className="font-bold text-brand-500 underline underline-offset-2">{t("или попросите эксперта подобрать вручную", "or ask an expert to pick by hand")}</a></li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

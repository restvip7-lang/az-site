"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { parseRequest, requestHref, withoutChips, type AiVocab, type ChipKey } from "@/lib/ai-search";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { track } from "@/lib/track";
import HeroSearch, { type HeroOptions } from "@/components/HeroSearch";

const EXAMPLES_RU = ["Двушка в Алании до 150 000 € с видом на море", "Вилла под гражданство в Анталии", "Квартира 1+1 у моря для сдачи в аренду"];
const EXAMPLES_EN = ["2+1 in Alanya up to €150,000 with sea view", "Villa for citizenship in Antalya", "1+1 by the sea to rent out"];

/**
 * Hero search: one line in the visitor's own words. What the rules understood shows as chips
 * that can be removed; the classic filters of azpo.ru open under it for those who prefer them.
 */
export default function AiSearch({ vocab, options, quick }: { vocab: AiVocab; options: HeroOptions; quick: { label: string; href: string }[] }) {
  const router = useRouter();
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const id = useId();
  const [text, setText] = useState("");
  const [off, setOff] = useState<Set<ChipKey>>(new Set());
  const [filters, setFilters] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  // No exact match: the nearest requests without one of the conditions, with their counts.
  const [near, setNear] = useState<{ label: string; href: string; n: number }[] | null>(null);

  const parsed = useMemo(() => parseRequest(text, vocab, lang), [text, vocab, lang]);
  const result = useMemo(() => withoutChips(parsed, off), [parsed, off]);
  const examples = lang === "en" ? EXAMPLES_EN : EXAMPLES_RU;

  /** Number of properties behind a catalogue address, from the cached listing API (null if unknown). */
  const total = async (href: string) => {
    const [path, qs = ""] = href.split("?");
    try {
      const r = await fetch(`/api/listing/?path=${encodeURIComponent(path)}${qs ? `&${qs}` : ""}`);
      return r.ok ? ((await r.json()) as { total: number }).total : null;
    } catch {
      return null;
    }
  };

  const go = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTried(true);
    setNear(null);
    if (!result.chips.length || busy) return;
    const href = requestHref(result, vocab, lang);
    track("ai_search", { q: text.slice(0, 120), chips: result.chips.length });
    setBusy(true);
    const n = await total(href);
    if (n !== 0) return router.push(href);
    // Nothing matches all conditions: offer the request without one of them, the fullest lists first.
    const options = await Promise.all(result.chips.filter((c) => c.key !== "city").map(async (c) => {
      const h = requestHref(withoutChips(result, new Set([...off, c.key])), vocab, lang);
      return { label: c.label, href: h, n: (await total(h)) ?? 0 };
    }));
    setNear(options.filter((o) => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 3));
    setBusy(false);
  };

  return (
    <div className="w-full">
      <form onSubmit={go} role="search" aria-label={t("Поиск недвижимости своими словами", "Search in your own words")} className="rounded-[30px] bg-white/15 p-3 ring-1 ring-white/40 backdrop-blur-xl sm:p-4 lg:rounded-[40px]">
        <label htmlFor={id} className="mb-2 block px-2 text-left text-[13px] font-bold text-white">{t("Опишите, что ищете", "Describe what you are looking for")}</label>
        <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_10px_30px_-12px_rgb(14_32_56/0.6)] focus-within:ring-[3px] focus-within:ring-sky">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-brand-500" aria-hidden>
            <path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z" strokeLinejoin="round" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" strokeLinejoin="round" />
          </svg>
          <input
            id={id}
            value={text}
            onChange={(e) => { setText(e.target.value); setOff(new Set()); setTried(false); setNear(null); }}
            placeholder={examples[0]}
            enterKeyHint="search"
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted focus:outline-none"
          />
          <button type="submit" aria-busy={busy} className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-brand-500 px-4 font-bold text-white transition-colors hover:bg-brand-600 sm:px-6">
            <span className="hidden sm:inline">{t("Найти", "Search")}</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
            <span className="sr-only sm:hidden">{t("Найти", "Search")}</span>
          </button>
        </div>

        <div aria-live="polite" className="mt-3 min-h-8 px-1 text-left">
          {result.chips.length > 0 ? (
            <ul className="flex flex-wrap items-center gap-1.5" aria-label={t("Что я понял", "What I understood")}>
              <li className="mr-1 text-xs font-bold text-white/85">{t("Понял:", "Understood:")}</li>
              {result.chips.map((c) => (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={() => { setOff(new Set(off).add(c.key)); setNear(null); }}
                    aria-label={t(`Убрать: ${c.label}`, `Remove: ${c.label}`)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-bold text-brand-500 transition-colors hover:bg-brand-50"
                  >
                    {c.label}<span aria-hidden className="text-muted">×</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {near && (
            <div className="mt-2.5 rounded-[18px] bg-white p-3 text-[13px] text-ink">
              <p className="font-bold">{t("Точных совпадений нет. Ближайшие варианты:", "No exact matches. The nearest options:")}</p>
              <ul className="mt-1.5 space-y-1">
                {near.map((o) => (
                  <li key={o.href}><Link href={o.href} className="font-bold text-brand-500 underline underline-offset-2">{t(`без «${o.label}»`, `without “${o.label}”`)}</Link> <span className="text-muted">· {o.n}</span></li>
                ))}
                <li><a href="#consult" className="font-bold text-brand-500 underline underline-offset-2">{t("или попросите эксперта подобрать вручную", "or ask an expert to pick by hand")}</a></li>
              </ul>
            </div>
          )}
          {result.chips.length > 0 ? null : tried && text.trim() ? (
            <p className="text-pretty text-[13px] text-white">
              {t("Не нашёл в запросе город, тип, комнаты или бюджет. Попробуйте как в примерах ниже или ", "I couldn't find a city, type, rooms or budget. Try one of the examples below or ")}
              <a href="#consult" className="font-bold underline underline-offset-2">{t("отправьте запрос специалисту", "send your request to a specialist")}</a>.
            </p>
          ) : (
            <ul className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 sm:flex-wrap" aria-label={t("Примеры запросов", "Example requests")}>
              {examples.map((x) => (
                <li key={x} className="shrink-0">
                  <button type="button" onClick={() => setText(x)} className="h-8 rounded-full bg-white/20 px-3 text-[13px] text-white ring-1 ring-white/40 transition-colors hover:bg-white/30">{x}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {quick.map((q) => (
          <Link key={q.href} href={q.href} className="inline-flex h-10 items-center rounded-full bg-white/90 px-4 text-sm font-bold text-brand-500 transition-colors hover:bg-white">{q.label}</Link>
        ))}
        <button type="button" onClick={() => setFilters((v) => !v)} aria-expanded={filters} aria-controls={`${id}-filters`} className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold text-white ring-1 ring-white/60 transition-colors hover:bg-white/15">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
          {t("Фильтры", "Filters")}
        </button>
      </div>
      <div id={`${id}-filters`} hidden={!filters} className="mt-3">{filters && <HeroSearch options={options} />}</div>
    </div>
  );
}

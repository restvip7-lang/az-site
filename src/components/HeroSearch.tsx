"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import AiPanel from "@/components/home/AiSearch";
import { parseRequest, requestHref, withoutChips, type AiVocab, type ChipKey } from "@/lib/ai-search";
import { EMPTY, classicHref, digits, fromAi, type Classic } from "@/lib/hero-search";
import { objects } from "@/lib/format";
import { trIn, type More, locale } from "@/lib/lang";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";
import { useTick } from "@/lib/use-tick";
import { onlyDigits } from "@/lib/digits";

export interface HeroOptions {
  cities: { value: string; label: string }[];
  /** Districts of each city with their object counts, keyed by city slug. */
  districts: Record<string, { value: string; label: string }[]>;
  types: { value: string; label: string; residential: boolean }[];
  /** "Преимущество" of azpo.ru: sea view, citizenship, from the developer… (landing features). */
  features: { value: string; label: string }[];
}

/** Number of properties behind a catalogue address, from the cached listing API (null while unknown). */
async function countOf(href: string, signal?: AbortSignal) {
  const [path, qs = ""] = href.split("?");
  try {
    const r = await fetch(`/api/listing/?count=1&path=${encodeURIComponent(path)}${qs ? `&${qs}` : ""}`, { signal });
    return r.ok ? ((await r.json()) as { total: number }).total : null;
  } catch {
    return null;
  }
}

/** Live count for the search button; keeps the last number while the next one loads. */
function useCount(href: string | null) {
  const [count, setCount] = useState<{ href: string; n: number | null } | null>(null);
  useEffect(() => {
    if (!href) return;
    const ac = new AbortController();
    const timer = setTimeout(async () => {
      const n = await countOf(href, ac.signal);
      if (!ac.signal.aborted) setCount({ href, n });
    }, 250);
    return () => { clearTimeout(timer); ac.abort(); };
  }, [href]);
  return href && count ? count.n : null;
}

type Tab = "buy" | "new" | "citizenship" | "investment";
// The last two strings are shorter labels for phones, so the fourth tab peeks out and the row reads as scrollable.
const TABS: [Tab, string, string, string, string][] = [
  ["buy", "Купить", "Buy", "Купить", "Buy"],
  ["new", "Новостройки", "New builds", "Новостройки", "New builds"],
  ["citizenship", "Под гражданство", "For citizenship", "Гражданство", "Citizenship"],
  ["investment", "Для инвестиций", "For investment", "Инвестиции", "Investment"],
];
const TAB_FEATURES = ["citizenship", "investment"];

const ROOMS: [string, string, string][] = [["0", "Студия", "Studio"], ["1", "1+1", "1+1"], ["2", "2+1", "2+1"], ["3", "3+1", "3+1"], ["4", "4+1", "4+1"], ["5", "5+1 и больше", "5+1 and more"]];

/**
 * Hero search: the classic filters of azpo.ru with a live count on the button, and next to it
 * an "AI search" button that turns the same card into one line in the visitor's own words.
 * Going back to the filters fills them with what the AI understood.
 */
export default function HeroSearch({ options, vocab }: { options: HeroOptions; vocab: AiVocab }) {
  const router = useRouter();
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const uid = useId();
  const aiInput = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"classic" | "ai">("classic");
  const [s, setS] = useState<Classic>(EMPTY);
  const [more, setMore] = useState(false);
  const [filled, setFilled] = useState(false);
  const set = (patch: Partial<Classic>) => { setS((v) => ({ ...v, ...patch })); setFilled(false); };

  const [text, setText] = useState("");
  const [off, setOff] = useState<Set<ChipKey>>(new Set());
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  // No exact match: the request without one of its conditions, with counts.
  const [near, setNear] = useState<{ label: string; href: string; n: number }[] | null>(null);
  const parsed = useMemo(() => parseRequest(text, vocab, lang), [text, vocab, lang]);
  const result = useMemo(() => withoutChips(parsed, off), [parsed, off]);

  const id = onlyDigits(s.id);
  const href = mode === "classic" ? (id ? null : classicHref(s, options.types, lang)) : result.chips.length ? requestHref(result, vocab, lang) : null;
  const n = useCount(href);
  const districts = s.city ? options.districts[s.city] ?? [] : [];
  const dirty = Object.values(s).some(Boolean);

  // Render the AI field within the tap itself, so phones open the keyboard on focus.
  const toAi = () => {
    flushSync(() => setMode("ai"));
    aiInput.current?.focus();
  };
  const toClassic = () => {
    if (result.chips.length) {
      setS(fromAi(result));
      setFilled(true);
      if (result.features.length || result.district) setMore(true);
    }
    setMode("classic");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "classic") return router.push(id ? `/${lang}/property-turkey/${id}/` : href!);
    setTried(true);
    setNear(null);
    if (!href || busy) return;
    track("ai_search", { q: text.slice(0, 120), chips: result.chips.length });
    setBusy(true);
    const total = n ?? (await countOf(href));
    if (total !== 0) return router.push(href);
    // Nothing matches all conditions: offer the request without one of them, the fullest lists first.
    const alts = await Promise.all(result.chips.filter((c) => c.key !== "city").map(async (c) => {
      const h = requestHref(withoutChips(result, new Set([...off, c.key])), vocab, lang);
      return { label: c.label, href: h, n: (await countOf(h)) ?? 0 };
    }));
    setNear(alts.filter((o) => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 3));
    setBusy(false);
  };

  const label = "mb-1.5 block text-[13px] font-bold text-ink";
  const sel = "field select-chevron cursor-pointer pe-9 disabled:cursor-not-allowed disabled:bg-[#eef2f6] disabled:text-muted-ink";
  const money = (v: string) => (v ? digits(v).toLocaleString(locale(lang)) : "");
  // On a phone the button is half the width: the number alone, without "объектов".
  const [go, goShort] = id
    ? [t(`Открыть ID ${id}`, `Open ID ${id}`, { fa: `مشاهدهٔ ملک ID ${id}`, de: `ID ${id} öffnen` }), t(`Открыть ID ${id}`, `Open ID ${id}`, { fa: `مشاهدهٔ ID ${id}`, de: `ID ${id} öffnen` })]
    : mode === "ai" && !href ? [t("Найти", "Search"), t("Найти", "Search")]
    : n === null ? [t("Показать объекты", "Show properties"), t("Показать", "Show")]
    : n === 0 ? [t("Нет объектов", "No properties"), t("Нет объектов", "None found")]
    : [t(`Показать ${objects(n, lang)}`, `Show ${objects(n, lang)}`, { fa: `نمایش ${objects(n, lang)}`, de: `${objects(n, lang)} anzeigen` }), t(`Показать ${n}`, `Show ${n}`, { fa: `نمایش ${n}`, de: `${n} anzeigen` })];

  const tick = useTick(go);

  // Tabs over the photo: a view of the form's state (new builds, or the citizenship / investment feature).
  const tab: Tab = s.complexes ? "new" : s.feature === "citizenship" || s.feature === "investment" ? s.feature : "buy";
  const pick = (v: Tab) => {
    if (mode === "ai") setMode("classic");
    set({ complexes: v === "new" ? "1" : "", feature: v === "citizenship" || v === "investment" ? v : TAB_FEATURES.includes(s.feature) ? "" : s.feature });
  };
  const submitBtn = (
    // The ring says "start here" once per visit; the label ticks whenever the filters change the count.
    <button type="submit" aria-busy={busy} data-hl="ring" data-once="hero-search" style={{ "--hl-delay": "1100ms" } as CSSProperties} className="btn btn-primary h-12 min-w-0 flex-1 !px-5 !py-0 tabular-nums lg:min-w-[220px] lg:flex-none">
      <span key={`s${goShort}`} className={`${tick} truncate sm:hidden`} aria-hidden>{goShort}</span>
      <span key={go} className={`${tick} truncate max-sm:sr-only`}>{go}</span>
    </button>
  );

  return (
    <form onSubmit={submit} role="search" aria-label={t("Поиск недвижимости", "Property search")} className="text-start">
      <div className="no-scrollbar -mx-3 mb-3 overflow-x-auto px-3 sm:mx-0 sm:px-0">
        <div role="group" aria-label={t("Что ищете", "What are you looking for")} className="inline-flex gap-1 rounded-full bg-[rgb(14_32_56/0.45)] p-1 ring-1 ring-white/25 backdrop-blur-md">
          {TABS.map(([v, ru, en, ruShort, enShort]) => (
            <button
              key={v}
              type="button"
              aria-pressed={tab === v}
              onClick={() => pick(v)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors duration-150 ${tab === v ? "bg-white text-brand-500 shadow-sm" : "text-white hover:bg-white/15"}`}
            >
              <span className="sm:hidden">{t(ruShort, enShort)}</span>
              <span className="max-sm:hidden">{t(ru, en)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[26px] bg-white p-4 shadow-[0_30px_60px_-30px_rgb(14_32_56/0.7)] sm:p-5 lg:rounded-[30px]">
        {mode === "classic" ? (
          <>
            {filled && (
              <p role="status" className="mb-3 rounded-[16px] bg-brand-50 px-4 py-2.5 text-[13px] text-brand-700">
                {t("Заполнили поля по вашему запросу. Проверьте и нажмите «Показать».", "We filled in the fields from your request. Check them and press “Show”.")}
              </p>
            )}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.7fr)]">
                <label className="block min-w-0">
                  <span className={label}>{t("Город", "City")}</span>
                  <select value={s.city} onChange={(e) => set({ city: e.target.value, district: "" })} className={sel}>
                    <option value="">{t("Все города", "All cities")}</option>
                    {options.cities.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={label}>{t("Район", "Area", { fa: "محله", de: "Stadtteil" })}</span>
                  <select value={s.district} onChange={(e) => set({ district: e.target.value })} disabled={!districts.length} className={sel}>
                    <option value="">{t("Все районы", "All areas")}</option>
                    {districts.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={label}>{t("Тип объекта", "Property type")}</span>
                  <select value={s.complexes ? "" : s.type} onChange={(e) => set({ type: e.target.value })} disabled={!!s.complexes} className={sel}>
                    <option value="">{s.complexes ? t("Новостройки", "New builds") : t("Любой", "Any")}</option>
                    {options.types.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={label}>{t("Комнаты", "Bedrooms")}</span>
                  <select value={s.rooms} onChange={(e) => set({ rooms: e.target.value })} className={sel}>
                    <option value="">{t("Любые", "Any")}</option>
                    {ROOMS.map(([v, ru, en]) => <option key={v} value={v}>{t(ru, en)}</option>)}
                  </select>
                </label>
                <fieldset className="col-span-2 min-w-0 lg:col-span-1">
                  <legend className={label}>{t("Цена, €", "Price, €")}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <input inputMode="numeric" value={money(s.min)} onChange={(e) => set({ min: e.target.value })} placeholder={t("от", "from")} aria-label={t("Цена от, €", "Price from, €")} className="field tabular-nums" />
                    <input inputMode="numeric" value={money(s.max)} onChange={(e) => set({ max: e.target.value })} placeholder={t("до", "up to")} aria-label={t("Цена до, €", "Price up to, €")} className="field tabular-nums" />
                  </div>
                </fieldset>
              </div>
              <div className="flex gap-2 lg:shrink-0">
                <button type="button" onClick={toAi} className="btn h-12 shrink-0 !px-4 !py-0 bg-brand-50 text-brand-500 ring-1 ring-inset ring-brand-200 hover:bg-brand-100 sm:!px-5">
                  <Sparkle />
                  {t("ИИ-поиск", "AI search")}
                </button>
                {submitBtn}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} aria-controls={`${uid}-more`} className="flex h-8 items-center gap-2 text-sm font-bold text-brand-500 hover:text-brand-700">
                <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-[6px] border-[1.5px] border-current text-xs leading-none">{more ? "−" : "+"}</span>
                {t("Ещё фильтры: преимущество, ID объекта", "More: advantage, property ID")}
              </button>
              {dirty && (
                <button type="button" onClick={() => { setS(EMPTY); setFilled(false); }} className="h-8 text-sm text-muted-ink underline underline-offset-4 hover:text-ink">
                  {t("Сбросить", "Reset")}
                </button>
              )}
            </div>
            {more && (
              <div id={`${uid}-more`} className="mt-2 grid grid-cols-2 gap-3 lg:max-w-[560px]">
                <label className="block min-w-0">
                  <span className={label}>{t("Преимущество", "Advantage")}</span>
                  <select value={s.feature} onChange={(e) => set({ feature: e.target.value })} className={sel}>
                    <option value="">{t("Любое", "Any")}</option>
                    {options.features.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
                <label className="block min-w-0">
                  <span className={label}>{t("ID объекта", "Property ID")}</span>
                  <input inputMode="numeric" autoComplete="off" value={s.id} onChange={(e) => set({ id: e.target.value })} placeholder={t("например, 1094", "e.g. 1094")} className="field tabular-nums" />
                </label>
              </div>
            )}
            {n === 0 && (
              <p role="status" className="mt-3 text-pretty text-[13px] text-ink">
                {t("По этим условиям объектов нет. Уберите одно из условий, попробуйте ИИ-поиск или ", "Nothing matches these conditions. Drop one of them, try the AI search or ")}
                <a href="#consult" className="font-bold text-brand-500 underline underline-offset-2">{t("попросите эксперта подобрать", "ask an expert to pick")}</a>.
              </p>
            )}
          </>
        ) : (
          <>
            <AiPanel
              lang={lang}
              inputId={`${uid}-ai`}
              inputRef={aiInput}
              text={text}
              onText={(v) => { setText(v); setOff(new Set()); setTried(false); setNear(null); }}
              result={result}
              onRemove={(k) => { setOff(new Set(off).add(k)); setNear(null); }}
              tried={tried}
              near={near}
            />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
              <button type="button" onClick={toClassic} className="flex h-10 items-center gap-2 text-sm font-bold text-brand-500 hover:text-brand-700">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
                {result.chips.length ? t("Перенести в обычный поиск", "Move to the filters") : t("Обычный поиск", "Filters")}
              </button>
              <div className="flex w-full sm:ms-auto sm:w-auto">{submitBtn}</div>
            </div>
          </>
        )}
      </div>
    </form>
  );
}

const Sparkle = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden className="text-sky">
    <path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
  </svg>
);

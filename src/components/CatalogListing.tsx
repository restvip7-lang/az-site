"use client";
import { track } from "@/lib/track";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PropertyCard as Card } from "@/lib/api";
import { objects } from "@/lib/format";
import { trIn, type Lang, type More } from "@/lib/lang";
import { useTick } from "@/lib/use-tick";
import { useLang } from "@/lib/use-lang";
import { FILTER_KEYS, SORTS, SORTS_EN, pageList, type Sort } from "@/lib/listing";
import AlertButton from "./AlertButton";
import PropertyCard from "./PropertyCard";
import ComplexCard from "./ComplexCard";
import { onlyDigits } from "@/lib/digits";

/** Tiles or a list: the visitor's choice, remembered in this browser. */
type View = "grid" | "list";
const VIEW_KEY = "azpo_view";
const VIEW_EVENT = "azpo:view";
const readView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
};
const saveView = (v: View) => {
  try {
    localStorage.setItem(VIEW_KEY, v);
  } catch {}
  window.dispatchEvent(new Event(VIEW_EVENT));
};
const onView = (cb: () => void) => {
  window.addEventListener(VIEW_EVENT, cb);
  return () => window.removeEventListener(VIEW_EVENT, cb);
};

function ViewToggle({ view, lang }: { view: View; lang: Lang }) {
  const btn = (v: View, label: string, icon: React.ReactNode) => (
    <button type="button" aria-pressed={view === v} aria-label={label} title={label} onClick={() => saveView(v)}
      className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-[color,background-color] duration-150 hover:text-brand-500 aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:shadow-[0_1px_3px_rgb(22_52_87/0.18)]">
      {icon}
    </button>
  );
  const svg = (d: string) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
  return (
    <div role="group" aria-label={trIn(lang, "Вид каталога", "Listing view")} className="flex shrink-0 items-center gap-0.5 rounded-full bg-sand p-0.5">
      {btn("grid", trIn(lang, "Плиткой", "Grid"), svg("M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"))}
      {btn("list", trIn(lang, "Списком", "List"), svg("M4 5h4v4H4zM11 6h9M11 8.5h6M4 15h4v4H4zM11 16h9M11 18.5h6"))}
    </div>
  );
}

export interface Option { value: string; label: string; href: string }
export interface Nav {
  cities: Option[];
  districts: Option[];
  types: Option[];
  features: Option[];
  current: { city?: string; district?: string; type?: string; feature?: string };
  /** Landing without geo/type/feature, used by "Сбросить". */
  reset: string;
}

const pagePath = (base: string, n: number) => (n > 1 ? `${base}page-${n}/` : base);

/**
 * Listing of a landing page. The first page arrives in the server HTML; whitelisted choices (city,
 * district, type, one feature) navigate to clean landing URLs, everything else (price, rooms, sort,
 * search) becomes GET parameters and is loaded from /api/listing. "Показать ещё" appends the next page
 * and moves the address to /page-N/.
 */
export default function CatalogListing({
  initial, total, page, pages, basePath, nav, complexes = false, exclusives = false,
}: { initial: Card[]; total: number; page: number; pages: number; basePath: string; nav: Nav; complexes?: boolean; exclusives?: boolean }) {
  const router = useRouter();
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [items, setItems] = useState(initial);
  const [count, setCount] = useState(total);
  const tick = useTick(count);
  const [last, setLast] = useState(page);
  const [lastPage, setLastPage] = useState(pages);
  const [params, setParams] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  // The sheet closes with Esc, and the page under it does not scroll.
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = overflow; };
  }, [open]);
  const view = useSyncExternalStore(onView, readView, () => "grid" as View);
  // Only the latest request may update the list: when filters change quickly, an older, slower
  // response (e.g. "студия" → 0 objects) must not overwrite the newer one ("любое число" → 33).
  const pending = useRef<AbortController | null>(null);

  const load = useCallback(async (p: Record<string, string>, pageNo: number, append: boolean) => {
    pending.current?.abort();
    const ctrl = new AbortController();
    pending.current = ctrl;
    setLoading(true);
    try {
      const qs = new URLSearchParams({ path: basePath, page: String(pageNo), ...p });
      const res = await fetch(`/api/listing/?${qs}`, { signal: ctrl.signal });
      const j = (await res.json()) as { items: Card[]; total: number; pages: number };
      if (ctrl.signal.aborted) return;
      setItems((cur) => (append ? [...cur, ...j.items] : j.items));
      setCount(j.total);
      setLastPage(j.pages);
      setLast(pageNo);
    } catch (e) {
      if (!ctrl.signal.aborted) throw e;
    } finally {
      if (pending.current === ctrl) setLoading(false);
    }
  }, [basePath]);

  // A shared link with filters (?price_to=…) loads the filtered list after hydration.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const p = Object.fromEntries(FILTER_KEYS.filter((k) => sp.get(k)).map((k) => [k, sp.get(k)!]));
    if (Object.keys(p).length) {
      setParams(p);
      load(p, 1, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = Object.keys(params).length > 0;
  const search = new URLSearchParams(params).toString();
  const tags = (params.tags ?? "").split(",").filter(Boolean);
  const tagLabel = (slug: string) => nav.features.find((o) => o.value === slug)?.label ?? slug;
  const setParam = (k: string, v: string) => {
    track("catalog_filter", { filter: k });
    const next = { ...params, [k]: v };
    if (!v) delete next[k];
    setParams(next);
    const qs = new URLSearchParams(next).toString();
    window.history.replaceState(null, "", `${basePath}${qs ? `?${qs}` : ""}`);
    load(next, 1, false);
  };

  const reset = () => {
    pending.current?.abort();
    setLoading(false);
    setParams({});
    window.history.replaceState(null, "", basePath);
    setItems(initial);
    setCount(total);
    setLast(page);
    setLastPage(pages);
  };

  const more = async () => {
    const n = last + 1;
    await load(params, n, true);
    if (!filtered) window.history.pushState(null, "", pagePath(basePath, n));
  };

  const go = (href: string) => {
    track("catalog_filter", { filter: "page" });
    router.push(href);
  };
  const ctl = "field !h-11 pe-9 text-base sm:!text-sm";
  const label = "mb-1.5 block ps-3 text-[13px] font-bold text-ink";

  const select = (name: string, opts: Option[], value: string | undefined, any: string, disabled = false) => (
    <label className="block min-w-0">
      <span className={label}>{name}</span>
      <select
        className={`${ctl} select-chevron`}
        value={opts.find((o) => o.value === value)?.href ?? ""}
        disabled={disabled}
        onChange={(e) => go(e.target.value || nav.reset)}
      >
        <option value="">{any}</option>
        {opts.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
      </select>
    </label>
  );

  const isExclusive = nav.current.feature === "exclusive";
  const onlyExclusive = isExclusive || tags.includes("exclusive");
  const exclusiveSwitch = exclusives && (
    <button type="button" role="switch" aria-checked={onlyExclusive}
      onClick={() => (isExclusive ? go(nav.reset) : setParam("tags", (onlyExclusive ? tags.filter((x) => x !== "exclusive") : [...tags, "exclusive"]).join(",")))}
      className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-sand py-1.5 ps-1.5 pe-4 text-sm font-bold text-ink transition-colors aria-checked:bg-brand-900 aria-checked:text-white">
      <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-brand-200 transition-colors duration-200 group-aria-checked:bg-sky"><span className="absolute start-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 group-aria-checked:translate-x-5 rtl:group-aria-checked:-translate-x-5" /></span>
      <span className="inline-flex items-center gap-1.5"><svg width="14" height="14" viewBox="0 0 24 24" fill="#c9a227" aria-hidden><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8Z" /></svg>{t("Только эксклюзив AZPO", "AZPO exclusives only")}</span>
    </button>
  );
  const panel = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {exclusiveSwitch && <div className="sm:col-span-2 lg:hidden">{exclusiveSwitch}</div>}
      {select(t("Город", "City"), nav.cities, nav.current.city, t("Вся Турция", "All of Turkey"))}
      {select(t("Район", "Area", { fa: "محله", de: "Stadtteil" }), nav.districts, nav.current.district, nav.current.city ? t("Все районы", "All areas") : t("Сначала город", "Choose a city first"), !nav.current.city)}
      {select(t("Тип", "Type"), nav.types, nav.current.type, t("Любой тип", "Any type"))}
      {select(t("Особенность", "Feature"), nav.features, nav.current.feature, nav.features.length ? t("Любая", "Any") : t("Сначала тип", "Choose a type first"), !nav.features.length)}
      <label className="block">
        <span className={label}>{t("Цена от, €", "Price from, €")}</span>
        <input inputMode="numeric" className={`${ctl} !pe-4`} placeholder="0" defaultValue={params.price_from}
          onBlur={(e) => e.target.value !== (params.price_from ?? "") && setParam("price_from", onlyDigits(e.target.value))} />
      </label>
      <label className="block">
        <span className={label}>{t("Цена до, €", "Price up to, €")}</span>
        <input inputMode="numeric" className={`${ctl} !pe-4`} placeholder={t("Без ограничений", "No limit")} defaultValue={params.price_to}
          onBlur={(e) => e.target.value !== (params.price_to ?? "") && setParam("price_to", onlyDigits(e.target.value))} />
      </label>
      <label className="block">
        <span className={label}>{t("Спальни", "Bedrooms")}</span>
        <select className={`${ctl} select-chevron`} value={params.rooms ?? ""} onChange={(e) => setParam("rooms", e.target.value)}>
          <option value="">{t("Любое число", "Any number")}</option>
          <option value="0">{t("0+1 (студия)", "0+1 (studio)")}</option>
          {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r}+1{r === 5 ? t(" и больше", " or more") : ""}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={label}>{t("Поиск", "Search")}</span>
        <input type="search" className={`${ctl} !pe-4`} placeholder={t("ID или название", "ID or name")} defaultValue={params.q}
          onKeyDown={(e) => e.key === "Enter" && setParam("q", (e.target as HTMLInputElement).value)}
          onBlur={(e) => e.target.value !== (params.q ?? "") && setParam("q", e.target.value)} />
      </label>
    </div>
  );

  return (
    <section aria-labelledby="listing-h" className="scroll-mt-28" id="listing">
      <h2 id="listing-h" className="sr-only">{t("Объекты", "Properties")}</h2>
      <div className="mb-6 rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgb(22_52_87/0.06),0_18px_40px_-34px_rgb(22_52_87/0.6)] max-lg:sticky max-lg:top-[64px] max-lg:z-30 sm:p-6">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="filters-sheet" className="btn btn-primary !py-2.5 text-sm">
            {t("Фильтры", "Filters")}
          </button>
          <ViewToggle view={view} lang={lang} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 lg:hidden">
          <p className="text-sm font-bold tabular-nums text-slate-600" aria-live="polite">
            {loading ? t("Загружаем…", "Loading…") : <span key={count} className={`${tick} inline-block`}>{objects(count, lang)}</span>}
            {filtered && !loading && <button type="button" className="ms-3 text-brand-500 underline-offset-4 hover:underline" onClick={reset}>{t("Сбросить", "Reset")}</button>}
          </p>
          <SortSelect lang={lang} value={params.sort} onChange={(v) => setParam("sort", v)} />
        </div>
        {tags.filter((x) => x !== "exclusive").length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2 lg:order-last" aria-label={t("Дополнительные условия", "Extra conditions")}>
            {tags.filter((x) => x !== "exclusive").map((tag) => (
              <li key={tag}>
                <button type="button" onClick={() => setParam("tags", tags.filter((x) => x !== tag).join(","))} aria-label={t(`Убрать: ${tagLabel(tag)}`, `Remove: ${tagLabel(tag)}`, { fa: `حذف: ${tagLabel(tag)}`, de: `Entfernen: ${tagLabel(tag)}` })} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-50 px-3 text-[13px] font-bold text-brand-500 ring-1 ring-brand-500/20 hover:ring-brand-500">
                  {tagLabel(tag)}<span aria-hidden className="text-muted-ink">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {/* Computer: filters always open in the card. Phone: they slide up as a sheet over the page
            (in a portal, so the sticky card's stacking does not put the sheet under the header). */}
        <div id="filters" className="hidden lg:mt-4 lg:block">{panel}</div>
        {open && createPortal(
          <>
            <div aria-hidden className="fixed inset-0 z-[60] bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
            <div id="filters-sheet" role="dialog" aria-modal="true" aria-label={t("Фильтры", "Filters")} className="fixed inset-x-0 bottom-0 z-[61] max-h-[85svh] overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl lg:hidden">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-bold text-ink">{t("Фильтры", "Filters")}</p>
                <button type="button" onClick={() => setOpen(false)} aria-label={t("Закрыть", "Close")} className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-xl text-brand-500">×</button>
              </div>
              {panel}
              <button type="button" onClick={() => setOpen(false)} className="btn btn-primary mt-5 w-full">
                {loading ? t("Загружаем…", "Loading…") : <span key={count} className={tick}>{t(`Показать ${objects(count, "ru")}`, `Show ${objects(count, "en")}`, { fa: `نمایش ${objects(count, "fa")}`, de: `${objects(count, "de")} anzeigen` })}</span>}
              </button>
            </div>
          </>,
          document.body,
        )}
        <div className="mt-4 hidden items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:flex">
          <div className="flex items-center gap-5">
            {exclusiveSwitch}
            <p className="text-sm font-bold tabular-nums text-slate-600" aria-live="polite">
              {loading ? t("Загружаем…", "Loading…") : <span key={count} className={`${tick} inline-block`}>{objects(count, lang)}</span>}
            </p>
            <AlertButton path={basePath} filters={search} place="catalog" />
          </div>
          <div className="flex items-center gap-3">
            {filtered && <button type="button" className="text-sm font-bold text-brand-500 underline-offset-4 hover:underline" onClick={reset}>{t("Сбросить фильтры", "Reset filters")}</button>}
            {!complexes && <ViewToggle view={view} lang={lang} />}
            <SortSelect lang={lang} value={params.sort} onChange={(v) => setParam("sort", v)} />
          </div>
        </div>
      </div>

      <div className="-mt-2 mb-4 flex justify-end lg:hidden"><AlertButton path={basePath} filters={search} place="catalog" /></div>

      {items.length ? (
        <ul className={`grid transition-opacity duration-200 ${view === "list" || complexes ? "gap-4" : "gap-5 sm:grid-cols-2 2xl:grid-cols-3"} ${loading ? "opacity-60" : ""}`}>
          {items.map((p, i) => (
            // New cards (filters, "Показать ещё") appear by the site's rule: in reading order as they come into view.
            <li key={p.id}>
              {complexes && p.isProject
                ? <ComplexCard p={p} priority={i < 2 && page === 1 && !filtered} />
                : <PropertyCard p={p} list={view === "list"} priority={i < 3 && page === 1 && !filtered} />}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[20px] bg-white p-8 text-center text-slate-600">
          <p className="text-pretty">{loading ? t("Загружаем…", "Loading…") : t(`По этим условиям объектов нет${total ? `, а без фильтров здесь ${objects(total, "ru")}` : ""}. Измените фильтры или оставьте заявку ниже, и мы подберём варианты.`, `No properties match these filters${total ? `; without them there are ${objects(total, "en")} here` : ""}. Change the filters or leave a request below and we will find options for you.`, { fa: `با این فیلترها ملکی پیدا نشد${total ? `؛ بدون فیلتر اینجا ${objects(total, "fa")} موجود است` : ""}. فیلترها را تغییر دهید یا درخواست خود را در فرم پایین ثبت کنید تا گزینه‌های مناسب را پیدا کنیم.`, de: `Zu diesen Filtern gibt es keine Immobilien${total ? `; ohne Filter sind es hier ${objects(total, "de")}` : ""}. Ändern Sie die Filter oder hinterlassen Sie unten eine Anfrage, dann suchen wir für Sie.` })}</p>
          {!loading && (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <AlertButton path={basePath} filters={search} place="empty" className="btn btn-primary !py-2.5 text-sm">{t("Сообщить, когда появятся", "Tell me when they appear")}</AlertButton>
              {filtered && <button type="button" onClick={reset} className="btn btn-ghost !py-2.5 text-sm">{t("Сбросить фильтры", "Reset filters")}</button>}
            </div>
          )}
        </div>
      )}

      {last < lastPage && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={more} disabled={loading} className="btn btn-primary min-w-56">
            {loading ? t("Загружаем…", "Loading…") : t("Показать ещё", "Show more")}
          </button>
        </div>
      )}

      {items.length > 0 && last >= lastPage && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[30px] bg-white p-6 sm:px-8">
          <p className="min-w-0 flex-1 basis-72 text-pretty text-ink"><b>{t("Не нашли подходящий?", "Nothing suits you yet?")}</b> {t("Напишем на почту, когда по этому запросу появится новый объект.", "We will write to you when a new property for this search appears.")}</p>
          <AlertButton path={basePath} filters={search} place="catalog_end" className="btn btn-ghost" />
        </div>
      )}

      {!filtered && pages > 1 && (
        <nav aria-label={t("Страницы каталога", "Listing pages")} className="mt-8 flex flex-wrap justify-center gap-2">
          {pageList(page, pages).map((n, i) => n === 0 ? (
            <span key={`gap${i}`} aria-hidden className="flex h-10 w-6 items-end justify-center pb-2 text-muted-ink">…</span>
          ) : (
            <a
              key={n}
              href={pagePath(basePath, n)}
              aria-current={n === page ? "page" : undefined}
              className="flex h-10 min-w-10 items-center justify-center rounded-[12px] bg-white px-3 text-sm font-bold tabular-nums text-ink ring-1 ring-slate-200 transition-colors hover:ring-brand-500 aria-[current=page]:bg-brand-500 aria-[current=page]:text-white aria-[current=page]:ring-brand-500"
            >
              {n}
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}

function SortSelect({ value, onChange, lang }: { value?: string; onChange: (v: string) => void; lang: Lang }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="sr-only">{trIn(lang, "Сортировка", "Sort")}</span>
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="select-chevron h-11 rounded-full border-2 border-brand-500 bg-transparent ps-5 pe-10 text-sm text-brand-500 outline-none focus-visible:ring-2 focus-visible:ring-sky">
        <option value="">{trIn(lang, SORTS.new, SORTS_EN.new)}</option>
        {(Object.keys(SORTS) as Sort[]).filter((k) => k !== "new").map((k) => <option key={k} value={k}>{trIn(lang, SORTS[k], SORTS_EN[k])}</option>)}
      </select>
    </label>
  );
}

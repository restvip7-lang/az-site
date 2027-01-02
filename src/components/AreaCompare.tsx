"use client";
// Areas of Antalya in one table: chips narrow the list, a column header (on a phone, a list) sorts it.
// On a phone every row is a card, so nothing has to be scrolled sideways.
import Link from "next/link";
import { useRef, useState } from "react";
import type { Beach, Tram } from "@/lib/areas/data";
import { formatPrice, money } from "@/lib/format";
import { comma, trIn, type More } from "@/lib/lang";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";

export interface AreaRow {
  slug: string;
  name: string;
  guide: string;
  catalog: string;
  sea: number;
  beach: Beach;
  centre: number;
  airport: number;
  tram: Tram;
  m2: number | null;
  from: { price: number | null; currency: "USD" | "EUR"; eur: number } | null;
  count: number;
  /** Mostly villas and houses. */
  houses: boolean;
}

type ColKey = "sea" | "centre" | "airport" | "m2" | "from" | "count";
type FilterKey = "sea" | "sand" | "tram" | "airport" | "budget" | "houses";

const value = (r: AreaRow, k: ColKey) => (k === "from" ? r.from?.eur ?? null : k === "count" ? r.count : r[k]);

export default function AreaCompare({ rows, note }: { rows: AreaRow[]; note: string }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [on, setOn] = useState<FilterKey[]>([]);
  const [sort, setSort] = useState<{ key: ColKey; up: boolean } | null>(null);
  const [all, setAll] = useState(false);
  const used = useRef(false);
  const touch = () => {
    if (!used.current) track("district_compare");
    used.current = true;
  };

  const cheap = rows.map((r) => r.m2).filter((n): n is number => n !== null).sort((a, b) => a - b)[2] ?? 0;
  const FILTERS: { key: FilterKey; label: string; test: (r: AreaRow) => boolean }[] = [
    { key: "sea", label: t("У моря", "By the sea"), test: (r) => r.sea === 0 },
    { key: "sand", label: t("Песчаный пляж", "Sandy beach"), test: (r) => r.beach === "sand" },
    { key: "tram", label: t("Трамвай рядом", "Tram nearby"), test: (r) => r.tram !== "no" },
    { key: "airport", label: t("До аэропорта до 15 км", "Within 15 km of the airport"), test: (r) => r.airport <= 15 },
    { key: "budget", label: t("Недорогие", "Affordable"), test: (r) => r.m2 !== null && r.m2 <= cheap },
    { key: "houses", label: t("Виллы и дома", "Villas and houses"), test: (r) => r.houses },
  ];
  const COLS: { key: ColKey; label: string }[] = [
    { key: "sea", label: t("Море и пляж", "Sea and beach") },
    { key: "centre", label: t("До Калеичи", "To the old town") },
    { key: "airport", label: t("До аэропорта", "To the airport") },
    { key: "m2", label: t("м² в квартирах", "Flats, per m²") },
    { key: "from", label: t("Цены от", "Prices from") },
    { key: "count", label: t("Объекты AZPO", "AZPO listings") },
  ];
  const km = (n: number) => `${n}\u00a0${t("км", "km")}`;
  const beach: Record<Beach, string> = { sand: t("песок", "sand"), pebble: t("галька", "pebble"), rocks: t("скалы, площадки", "cliffs, platforms"), none: "" };
  const sea = (r: AreaRow) => (r.sea ? `${km(r.sea)} ${t("до пляжа", "to the beach")}` : `${t("у моря", "by the sea")}${comma(lang)}${beach[r.beach]}`);
  const tram: Record<Tram, string> = { yes: t("да", "yes"), near: t("рядом", "nearby"), no: t("нет", "no") };

  const shown = rows.filter((r) => on.every((k) => FILTERS.find((f) => f.key === k)!.test(r)));
  const list = sort
    ? [...shown].sort((a, b) => {
        const x = value(a, sort.key), y = value(b, sort.key);
        if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; // no data: always last
        return sort.up ? x - y : y - x;
      })
    : shown;
  const sortBy = (key: ColKey) => {
    touch();
    setSort((cur) => (cur?.key === key ? { key, up: !cur.up } : { key, up: key !== "count" }));
  };

  const cell = "flex flex-col gap-0.5 lg:table-cell lg:px-4 lg:py-3.5 lg:align-middle";
  const name = "text-[13px] leading-tight text-muted-ink lg:hidden";
  // On a phone a long list is folded; a chosen filter shows everything it found.
  const folded = !all && !on.length && list.length > 5;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <div role="group" aria-label={t("Что для вас важно", "What matters to you")} className="contents">
          {FILTERS.map((f) => {
            const active = on.includes(f.key);
            return (
              <button key={f.key} type="button" aria-pressed={active} onClick={() => { touch(); setOn((cur) => (active ? cur.filter((k) => k !== f.key) : [...cur, f.key])); }}
                className={`rounded-full px-4 py-2.5 ring-1 transition-[color,background-color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] ${active ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink ring-brand-500/15 hover:text-brand-500 hover:ring-brand-500/40"}`}>
                {active && <span aria-hidden className="me-1.5">✓</span>}{f.label}
              </button>
            );
          })}
        </div>
        {(on.length > 0 || sort) && (
          <button type="button" onClick={() => { setOn([]); setSort(null); }} className="px-3 py-2.5 text-muted-ink underline-offset-4 hover:text-brand-500 hover:underline">{t("Сбросить", "Reset")}</button>
        )}
        <label className="mt-1 flex w-full items-center gap-3 font-normal text-muted-ink lg:hidden">
          {t("Сначала", "Sort by")}
          <select value={sort?.key ?? ""} onChange={(e) => { touch(); const key = e.target.value as ColKey; setSort(key ? { key, up: key !== "count" } : null); }} className="select-chevron h-11 min-w-0 flex-1 rounded-full bg-white ps-4 pe-10 font-bold text-ink ring-1 ring-brand-500/15">
            <option value="">{t("по порядку", "default order")}</option>
            <option value="m2">{t("дешевле за м²", "lowest price per m²")}</option>
            <option value="sea">{t("ближе к морю", "closest to the sea")}</option>
            <option value="centre">{t("ближе к центру", "closest to the centre")}</option>
            <option value="airport">{t("ближе к аэропорту", "closest to the airport")}</option>
            <option value="count">{t("больше объектов", "most listings")}</option>
          </select>
        </label>
      </div>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm font-bold text-muted-ink">{on.length > 0 && t(`Подходят ${list.length} из ${rows.length}`, `${list.length} of ${rows.length} match`, { fa: `${list.length} از ${rows.length} محله مناسب است`, de: `${list.length} von ${rows.length} passen` })}</p>

      <div className="mt-2 lg:overflow-hidden lg:rounded-[28px] lg:bg-white lg:ring-1 lg:ring-brand-500/8">
        <table className="block w-full text-start text-[15px] lg:table">
          <caption className="sr-only">{t("Районы Анталии: море, расстояния, трамвай и цены", "Areas of Antalya: the sea, distances, the tram and prices")}</caption>
          <thead className="hidden bg-brand-500 text-white lg:table-header-group">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-bold">{t("Район", "Area", { fa: "محله", de: "Stadtteil" })}</th>
              {COLS.map((c) => {
                const active = sort?.key === c.key;
                return [
                  <th key={c.key} scope="col" aria-sort={active ? (sort!.up ? "ascending" : "descending") : undefined} className="px-2 py-1.5 font-bold">
                    <button type="button" onClick={() => sortBy(c.key)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-start leading-tight transition-colors hover:bg-white/10">
                      {c.label}<span aria-hidden className={active ? "text-sky" : "text-white/40"}>{active ? (sort!.up ? "▲" : "▼") : "↕"}</span>
                    </button>
                  </th>,
                  c.key === "airport" && <th key="tram" scope="col" className="px-4 py-3.5 font-bold">{t("Трамвай", "Tram")}</th>,
                ];
              })}
            </tr>
          </thead>
          <tbody className="grid gap-3 sm:grid-cols-2 lg:table-row-group">
            {list.map((r, i) => (
              <tr key={r.slug} className={`${folded && i > 3 ? "hidden" : "grid"} grid-cols-2 gap-x-4 gap-y-3 rounded-[24px] bg-white p-5 ring-1 ring-brand-500/8 lg:table-row lg:border-t lg:border-line lg:p-0 lg:ring-0 lg:transition-colors lg:hover:bg-brand-50`}>
                <th scope="row" className="col-span-2 lg:table-cell lg:px-5 lg:py-3.5"><Link href={r.guide} className="text-lg font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors hover:decoration-brand-500 lg:text-[15px]">{r.name}</Link></th>
                <td className={cell}><span className={name}>{COLS[0].label}</span><span>{sea(r)}</span></td>
                <td className={cell}><span className={name}>{COLS[1].label}</span><span className="tabular-nums">{r.centre ? km(r.centre) : t("в центре", "in the centre")}</span></td>
                <td className={cell}><span className={name}>{COLS[2].label}</span><span className="tabular-nums">{km(r.airport)}</span></td>
                <td className={cell}><span className={name}>{t("Трамвай", "Tram")}</span><span className={r.tram === "no" ? "text-muted-ink" : ""}>{tram[r.tram]}</span></td>
                <td className={cell}><span className={name}>{COLS[3].label}</span><span className="font-bold tabular-nums">{r.m2 ? `≈ ${money(r.m2, "EUR", lang)}` : "—"}</span></td>
                <td className={cell}><span className={name}>{COLS[4].label}</span><span className="whitespace-nowrap tabular-nums">{r.from ? formatPrice(r.from.price, r.from.currency, lang) : "—"}</span></td>
                <td className={cell}><span className={name}>{COLS[5].label}</span><span className="tabular-nums">{r.count ? <Link href={r.catalog} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{r.count}</Link> : 0}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {folded && (
          <button type="button" onClick={() => setAll(true)} className="btn btn-ghost mt-4 w-full bg-white lg:hidden">{t(`Показать все районы: ${list.length}`, `Show all ${list.length} areas`, { fa: `نمایش هر ${list.length} محله`, de: `Alle ${list.length} Stadtteile anzeigen` })}</button>
        )}
        {!list.length && <p className="rounded-[24px] bg-white p-6 text-center text-ink/70 lg:rounded-none">{t("Таких районов нет. Снимите один из фильтров.", "No area matches. Remove one of the filters.")}</p>}
      </div>
      <p className="mt-3 text-pretty text-xs leading-relaxed text-muted-ink">{note}</p>
    </div>
  );
}

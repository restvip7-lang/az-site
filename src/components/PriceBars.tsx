"use client";
// Prices by district as bars, the cheapest first: a square metre, a typical 1+1 or a typical 2+1, next to the city's average.
import Link from "next/link";
import { useState } from "react";
import { comma, trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import Price from "./Price";

type Metric = "m2" | "one" | "two";
export interface BarRow { key: string; name: string; href: string; m2: number | null; one: number | null; two: number | null }
export interface BarGroup { key: string; label: string; in: string; rows: BarRow[]; avg: Record<Metric, number | null> }

const tab = "min-h-11 rounded-[12px] px-3 text-slate-600 transition-colors aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:shadow-sm sm:px-5";

export default function PriceBars({ groups }: { groups: BarGroup[] }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [key, setKey] = useState(groups[0]?.key);
  const [metric, setMetric] = useState<Metric>("m2");
  const g = groups.find((x) => x.key === key) ?? groups[0];
  if (!g) return null;
  const rows = g.rows.filter((r) => r[metric]).sort((a, b) => a[metric]! - b[metric]!);
  const few = g.rows.filter((r) => !r[metric]).map((r) => r.name);
  const avg = g.avg[metric];
  const max = Math.max(...rows.map((r) => r[metric]!), avg ?? 0);
  const metrics: [Metric, string][] = [["m2", t("Цена м²", "Price per m²")], ["one", t("Цена 1+1", "Price of 1+1")], ["two", t("Цена 2+1", "Price of 2+1")]];
  const cols = "grid grid-cols-[6.75rem_minmax(0,1fr)_5.5rem] items-center gap-x-3 sm:grid-cols-[10rem_minmax(0,1fr)_7rem]";

  return (
    <div className="rounded-[28px] bg-white p-4 ring-1 ring-brand-500/8 sm:rounded-[32px] sm:p-8">
      <div className="flex flex-wrap gap-2 text-sm font-bold sm:text-[15px]">
        {groups.length > 1 && (
          <div role="group" aria-label={t("Город", "City")} className="flex flex-1 rounded-[16px] bg-sand p-1 sm:flex-none [&>button]:flex-1">
            {groups.map((x) => <button key={x.key} type="button" aria-pressed={x.key === g.key} onClick={() => setKey(x.key)} className={tab}>{x.label}</button>)}
          </div>
        )}
        <div role="group" aria-label={t("Что сравнить", "What to compare")} className="flex flex-1 rounded-[16px] bg-sand p-1 sm:ms-auto sm:flex-none [&>button]:flex-1 sm:[&>button]:whitespace-nowrap">
          {metrics.map(([m, label]) => <button key={m} type="button" aria-pressed={m === metric} onClick={() => setMetric(m)} className={`${tab} leading-tight`}>{label}</button>)}
        </div>
      </div>

      <div className="relative mt-6">
        {avg && (
          <div aria-hidden className={`${cols} pointer-events-none absolute inset-0 !items-stretch`}>
            <span className="relative col-start-2"><span className="absolute inset-y-0 border-s-2 border-dashed border-ink/35" style={{ insetInlineStart: `${(avg / max) * 100}%` }} /></span>
          </div>
        )}
        <ul className="relative grid gap-1.5">
          {rows.map((r) => (
            <li key={r.key} className={`${cols} min-h-8 text-[14px] sm:text-[15px]`}>
              <Link href={r.href} className="truncate py-1.5 font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors hover:decoration-brand-500">{r.name}</Link>
              <span aria-hidden className="h-4"><span className="block h-full rounded-e-[4px] bg-brand-500 transition-[width] duration-500 ease-out" style={{ width: `${(r[metric]! / max) * 100}%` }} /></span>
              <span className="whitespace-nowrap text-end font-bold tabular-nums text-ink"><Price value={r[metric]} currency="EUR" approx /></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/70">
        {avg && <><span aria-hidden className="h-4 border-s-2 border-dashed border-ink/35" /><span>{metric === "m2" ? t(`среднее ${g.in}`, `the average ${g.in}`, { fa: `میانگین ${g.in}`, de: `Durchschnitt ${g.in}` }) : t(`обычная цена ${g.in}`, `the typical price ${g.in}`, { fa: `میانهٔ قیمت ${g.in}`, de: `üblicher Preis ${g.in}` })}: <b className="whitespace-nowrap tabular-nums text-ink"><Price value={avg} currency="EUR" approx /></b></span></>}
        {few.length > 0 && <span className="w-full">{t("Мало предложений для подсчёта", "Too few offers to count")}: {few.join(comma(lang))}.</span>}
      </p>
    </div>
  );
}

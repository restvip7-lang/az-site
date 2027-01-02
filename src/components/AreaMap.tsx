"use client";
// Districts of Antalya on a map: a tap on a district or on its name shows what it is like, with links to its guide and flats.
import Link from "next/link";
import { useState } from "react";
import { AREA_POINTS, AREA_SHAPES, type AreaShape } from "@/lib/areas/map";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";
import MapArt, { MapPlane } from "./AreaMapArt";
import { Arrow } from "./ui";
import { trIn } from "@/lib/lang";

export interface MapRow {
  slug: string;
  name: string;
  short: string;
  shapes: AreaShape[];
  around?: AreaShape;
  label: [number, number];
  line?: [number, number];
  facts: [label: string, value: string][];
  guide: string;
  catalog: string;
  count: string;
}

export default function AreaMap({ rows, first = "konyaalti" }: { rows: MapRow[]; first?: string }) {
  const lang = useLang();
  const [on, setOn] = useState(first);
  const [over, setOver] = useState<string | null>(null);
  const [used, setUsed] = useState(false);
  const cur = rows.find((r) => r.slug === on) ?? rows[0];

  function pick(slug: string) {
    setOn(slug);
    if (!used) {
      setUsed(true);
      track("district_compare");
    }
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
      <div role="group" aria-label={trIn(lang, "Районы Анталии", "Areas of Antalya")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:col-span-2">
        {rows.map((r) => (
          <button key={r.slug} type="button" aria-pressed={r.slug === cur.slug} onClick={() => pick(r.slug)} onMouseEnter={() => setOver(r.slug)} onMouseLeave={() => setOver(null)}
            className="shrink-0 rounded-full bg-white px-4 py-2.5 text-[15px] font-bold text-ink ring-1 ring-brand-500/15 transition-[color,background-color,box-shadow,scale] duration-150 ease-out hover:text-brand-500 hover:ring-brand-500/40 active:scale-[0.97] aria-pressed:bg-brand-500 aria-pressed:text-white aria-pressed:ring-brand-500">
            {r.name}
          </button>
        ))}
      </div>

      <div className="relative overflow-hidden rounded-[28px] ring-1 ring-brand-500/10 sm:rounded-[40px]">
        <MapArt viewBox="112 72 776 612" title={trIn(lang, "Карта районов Анталии", "Map of the areas of Antalya")} className="block h-auto w-full select-none" marks={
          <>
            {/* Names go over every district: a small one has its name in the sea, at the end of a line. */}
            {rows.map((r) => {
              const active = r.slug === cur.slug;
              const out = !!r.line;
              return (
                <g key={r.slug} onClick={() => pick(r.slug)} onMouseEnter={() => setOver(r.slug)} onMouseLeave={() => setOver(null)} className="cursor-pointer">
                  {r.line && <path d={`M${r.line[0]} ${r.line[1]}L${r.label[0]} ${r.label[1] - (r.label[1] > r.line[1] ? 20 : -8)}`} className="stroke-brand-900" strokeWidth="1.5" fill="none" />}
                  <text x={r.label[0]} y={r.label[1]} textAnchor="middle" strokeLinejoin="round" className={`text-[25px] font-bold transition-[fill] duration-200 [paint-order:stroke] [stroke-width:6px] lg:text-[19px] ${active ? (out ? "fill-brand-500 stroke-white" : "fill-white stroke-transparent") : "fill-ink stroke-white/80"}`}>{r.name}</text>
                </g>
              );
            })}
            <MapPlane size={18} />
            <circle cx={AREA_POINTS.oldTown[0]} cy={AREA_POINTS.oldTown[1]} r="6" className="fill-alert stroke-white" strokeWidth="2.5" pointerEvents="none" />
            <text x="600" y="560" textAnchor="middle" className="fill-brand-500/55 text-[24px] italic lg:text-[20px]" pointerEvents="none">{trIn(lang, "Средиземное море", "Mediterranean Sea")}</text>
          </>
        }>
          {rows.map((r) => {
            const active = r.slug === cur.slug;
            const hover = r.slug === over;
            return (
              <g key={r.slug} onClick={() => pick(r.slug)} onMouseEnter={() => setOver(r.slug)} onMouseLeave={() => setOver(null)} className="cursor-pointer">
                {r.around && <path d={AREA_SHAPES[r.around]} strokeWidth="1.5" strokeLinejoin="round" className={`stroke-brand-200 transition-[fill] duration-200 ${active || hover ? "fill-brand-100" : "fill-[#f7fafd]"} ${r.slug === "lara" ? "hidden" : ""}`} />}
                {r.shapes.map((s) => <path key={s} d={AREA_SHAPES[s]} strokeWidth={active ? 2.5 : 1.5} strokeLinejoin="round" className={`transition-[fill] duration-200 ${active ? "fill-brand-500 stroke-white" : hover ? "fill-sky/45 stroke-brand-500/60" : r.around ? "fill-[#dcebf8] stroke-brand-500/45" : "fill-white stroke-brand-500/35"}`} />)}
              </g>
            );
          })}
        </MapArt>
        <ul className="absolute bottom-3 end-4 hidden gap-1 text-end text-[13px] leading-snug text-brand-900/80 sm:grid">
          <li><span className="text-alert">●</span> {trIn(lang, "Калеичи, старый город", "Kaleiçi, the old town")}</li>
          <li>✈ {trIn(lang, "аэропорт", "airport")} · - - {trIn(lang, "трамвай", "tram")}</li>
          <li className="text-[11px] text-brand-900/60">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="underline underline-offset-2">OpenStreetMap</a></li>
        </ul>
      </div>

      <div aria-live="polite" className="flex flex-col rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[40px] sm:p-8">
        <h3 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{cur.name}</h3>
        <p className="mt-2 text-pretty leading-relaxed text-ink/75">{cur.short}</p>
        <dl className="mt-5 divide-y divide-line border-y border-line text-[15px]">
          {cur.facts.map(([l, v]) => (
            <div key={l} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-muted-ink">{l}</dt>
              <dd className="text-end font-bold tabular-nums text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid gap-2 lg:mt-auto lg:pt-6">
          <Link href={cur.guide} className="btn btn-primary">{trIn(lang, "Гид по району", "Read the area guide")} <Arrow /></Link>
          <Link href={cur.catalog} className="btn btn-ghost">{cur.count}</Link>
        </div>
      </div>
      <p className="text-xs text-muted-ink sm:hidden"><span className="text-alert">●</span> {trIn(lang, "Калеичи, старый город", "Kaleiçi, the old town")} · ✈ {trIn(lang, "аэропорт", "airport")} · - - {trIn(lang, "трамвай", "tram")} · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="underline underline-offset-2">OpenStreetMap</a></p>
    </div>
  );
}

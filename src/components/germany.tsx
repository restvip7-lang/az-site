// Drawings of the page for buyers from Germany: flights, prices and square metres, who buys, road signs, a half-timbered
// house, the Bundesbank, two passports, inheritance, the sun. No federal eagle anywhere: its use needs a permit (§ 124 OWiG).
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { GER_AIRLINES, GER_AIRPORTS, GER_CITIES, GER_WORDS, GER_YEARS, AWV_PHONE, SUN_DAY, WINTER, type GerCity } from "@/lib/germany";
import type { GermanyText } from "@/lib/germany/de";
import { money, num } from "@/lib/format";
import { curLang, dayLocale } from "@/lib/lang";
import { R } from "@/lib/routes";
import { Art, type ArtName } from "./art";
import Din from "./Din";
import Fachwerk from "./Fachwerk";
import { COAST_H, COAST_W, Cover, LAND, PLANE, ROADS, box, cx, delay, link, shape } from "./country-blocks";
import LiveSvg from "./LiveSvg";
import { Check } from "./ui";

const nameOf = (c: { de: string; ru: string }) => (curLang() === "de" ? c.de : c.ru);
const sized = (v: Record<string, string | number>) => v as CSSProperties;

/* ───────────── Road signs ───────────── */

/** The yellow sign at the entrance of a German town. */
export function TownSign({ name, sub, className = "" }: { name: string; sub: string; className?: string }) {
  return (
    <span className={`inline-block rounded-[12px] bg-ger-gold p-[3px] text-black shadow-[0_10px_24px_-12px_rgb(0_0_0/0.7)] ${className}`}>
      <span className="block rounded-[9px] border-[3px] border-black px-6 pb-2 pt-1.5 text-center">
        <Din className="block text-[2rem] leading-none sm:text-4xl">{name}</Din>
        <Din className="mt-1 block text-[13px] leading-none sm:text-sm">{sub}</Din>
      </span>
    </span>
  );
}

/** The back of the town sign: what comes next, and under it what you leave, crossed out. */
function ExitSign({ next, far, left }: { next: string; far: string; left: string }) {
  return (
    <div className="mx-auto w-full max-w-[300px] rounded-[16px] bg-ger-gold p-1 text-center text-black shadow-[0_18px_36px_-20px_rgb(0_0_0/0.7)]">
      <div className="overflow-hidden rounded-[12px] border-[4px] border-black">
        <div className="flex items-center justify-center gap-4 border-b-[4px] border-black px-4 py-4">
          <svg viewBox="0 0 24 34" aria-hidden className="h-11 w-8 shrink-0"><path d="M12 32V5M3 14 12 4l9 10" fill="none" stroke="#000" strokeWidth="5" /></svg>
          <span><Din className="block text-[2rem] leading-none">{next}</Din><Din className="mt-1 block text-lg leading-none">{far}</Din></span>
        </div>
        <div className="relative px-4 py-5">
          <Din className="block text-[2.4rem] leading-none">{left}</Din>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full"><path d="M-2 41 102-1" stroke="var(--color-ger-red)" strokeWidth="4.5" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 9 }} /></svg>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Flights ───────────── */

// Germany is drawn larger than Turkey: only the way between them matters here, not the distance.
const [FW, FH] = [640, 500];
const ger = (lon: number, lat: number): [number, number] => [14 + (lon - 5.8) * 23.7, 14 + (55 - lat) * 37];
const tur = (lon: number, lat: number): [number, number] => [262 + (lon - 25.9) * 19.5, 326 + (42.1 - lat) * 25];
const GERMANY = [
  [
    15, 51.3, 14.8, 50.8, 14.3, 51, 13.6, 50.7, 12.9, 50.4, 12.3, 50.2, 12.1, 50.3, 12.5, 49.9, 12.4, 49.7, 12.7, 49.4, 13.8, 48.8, 13.4, 48.4, 12.8, 48.1, 13, 47.9, 13, 47.5, 12.7, 47.7, 12.2, 47.6, 11, 47.4, 10.4, 47.6, 10.2, 47.3, 9.8, 47.6, 9.5, 47.5, 8.6, 47.8, 7.6, 47.6,
    7.6, 48.2, 8.1, 49, 7.5, 49.2, 6.8, 49.2, 6.3, 49.5, 6.5, 49.8, 6.1, 50, 6.4, 50.3, 6.2, 50.6, 6, 50.9, 6.2, 51.4, 5.9, 51.8, 6.7, 51.9, 7, 52.4, 6.7, 52.6, 7.2, 53, 7.2, 53.7, 8, 53.7, 8.2, 53.4, 8.5, 53.5, 8.6, 53.9, 9.2, 53.9, 9.8, 53.6, 9, 53.9, 8.9, 54.3, 8.6, 54.4,
    9, 54.5, 8.7, 54.9, 9.6, 54.9, 9.9, 54.5, 10.7, 54.3, 11, 54.4, 10.9, 54, 11.4, 53.9, 12.1, 54.2, 12.6, 54.5, 13.4, 54.1, 13.9, 53.9, 14.3, 53.7, 14.4, 53.2, 14.1, 52.9, 14.6, 52.5, 14.8, 52.1, 14.6, 51.8, 14.7, 51.5,
  ],
  [13.7, 54.3, 13.4, 54.2, 13.2, 54.6, 13.4, 54.7, 13.6, 54.5],
].map((p) => shape(p, ger)).join("");
const TURKEY = [
  [
    44.8, 39.7, 44.4, 39.4, 44, 39.4, 44.3, 38.4, 44.5, 38.3, 44.2, 37.9, 44.8, 37.1, 44.3, 37, 43.7, 37.2, 42.8, 37.4, 42.2, 37.3, 40.7, 37.1, 39.4, 36.7, 38.2, 36.9, 36.7, 36.8, 36.6, 36.2, 36.1, 35.8, 35.8, 36.3, 36.2, 36.7, 36, 36.9, 35.4, 36.6, 34.7, 36.8, 33.7, 36.2, 32.8, 36,
    32, 36.5, 31.4, 36.8, 30.6, 36.9, 30.4, 36.3, 29.7, 36.2, 29, 36.7, 28.3, 36.8, 27.5, 36.7, 28.2, 37, 27.3, 37, 27.2, 37.4, 27.2, 38, 26.3, 38.3, 26.7, 38.3, 26.8, 39, 26.9, 39.6, 26.1, 39.5, 26.2, 40, 26.7, 40.4, 27.8, 40.4, 29, 40.4, 29.8, 40.7, 29, 41, 29.1, 41.2, 31.3, 41.1,
    32.3, 41.7, 33.3, 42, 35, 42.1, 35.6, 41.6, 36.1, 41.7, 36.8, 41.4, 38.4, 40.9, 40.3, 41, 41.5, 41.5, 42.5, 41.4, 43.6, 40.9, 43.7, 40.1, 44.4, 40,
  ],
  [29.1, 41.2, 28.8, 41, 27.5, 41, 27.3, 40.7, 26.2, 40.1, 26.8, 40.6, 26, 40.7, 26.6, 41.6, 26.6, 42, 27.5, 41.9, 28, 42, 28.2, 41.6],
].map((p) => shape(p, tur)).join("");
const AYT = tur(30.8, 36.95);
const GZP = tur(32.3, 36.3);
/** The lines bend to the south-west and leave the other half of the picture to the map of the coast. */
const arc = ([x, y]: [number, number], [tx, ty]: [number, number]) => `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + tx) / 2 - 46).toFixed(1)} ${((y + ty) / 2 + 42).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
const SIDE: Record<NonNullable<GerCity["at"]>, string> = {
  r: "-translate-y-1/2 ml-2",
  l: "-translate-x-full -translate-y-1/2 -ml-2",
  t: "-translate-x-1/2 -translate-y-full -mt-1.5",
  b: "-translate-x-1/2 mt-1.5",
};

/** The planes take off one after another: seconds of the whole round and of one flight. */
const ROUND = 15;
const FLIGHT = 6;
function Planes() {
  const from = GER_CITIES.filter((c) => c.fly);
  const share = FLIGHT / ROUND;
  return (
    <g className="motion-reduce:hidden">
      {from.map((c, i) => {
        const at = { dur: `${ROUND}s`, begin: `${-FLIGHT * 0.45 - (i * ROUND) / from.length}s`, repeatCount: "indefinite" };
        const path = { ...at, calcMode: "spline" as const, keyTimes: `0;${share};1`, keySplines: ".35 0 .65 1;0 0 1 1" };
        const p = ger(c.lon, c.lat);
        const d = arc(p, AYT);
        const seen = <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;${share * 0.08};${share * 0.92};${share};1`} {...at} />;
        return (
          <g key={c.de}>
            <path d={d} pathLength="100" fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="13 200" strokeDashoffset="13" opacity="0">
              <animate attributeName="stroke-dashoffset" values="13;-87;-87" {...path} />
              {seen}
            </path>
            <g opacity="0">
              <path d={PLANE} className="max-sm:scale-[1.65]" fill="#fff" stroke="#1f4472" strokeWidth="1" />
              <animateMotion path={d} rotate="auto" keyPoints="0;1;1" {...path} />
              {seen}
            </g>
          </g>
        );
      })}
      <circle cx={AYT[0]} cy={AYT[1]} r="5" fill="none" stroke="var(--color-sky)" strokeWidth="1.5" opacity="0">
        <animate attributeName="r" values="5;18" dur="2.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values=".8;0" dur="2.5s" repeatCount="indefinite" />
      </circle>
    </g>
  );
}

/** The coast between the two airports on a blue motorway sign: kilometres, time and the way to order a car. */
function CoastSign({ t, cars }: { t: GermanyText["map"]; cars: (number | null)[] }) {
  const at = (lon: number, lat: number) => { const [x, y] = cx(lon, lat); return { left: `${(x / COAST_W) * 100}%`, top: `${(y / COAST_H) * 100}%` }; };
  const pill = "absolute -translate-y-1/2 whitespace-nowrap rounded-[7px] bg-white px-2 py-1 leading-none text-ger-road";
  const [gzp, ayt] = GER_AIRPORTS;
  const town = cx(32.01, 36.56);
  return (
    <div className="z-10 w-full self-start justify-self-end rounded-[20px] bg-ger-road p-[5px] shadow-[0_20px_40px_-24px_rgb(0_0_0/0.8)] sm:w-[60%] sm:[grid-area:1/1]">
      <div className="overflow-hidden rounded-[15px] border-[2.5px] border-white">
        <div className="relative" style={{ aspectRatio: `${COAST_W} / ${COAST_H}` }}>
          <LiveSvg viewBox={`0 0 ${COAST_W} ${COAST_H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <path d={LAND} fill="#fff" fillOpacity=".16" stroke="#fff" strokeOpacity=".55" strokeLinejoin="round" />
            {ROADS.map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
                <path d={d} fill="none" stroke="var(--color-ger-road)" strokeWidth="1.6" strokeDasharray="4 4" className="flow" />
              </g>
            ))}
            {[cx(32.3, 36.31), cx(30.8, 36.91)].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <circle r="10" fill="#fff" />
                <path d={PLANE} transform="rotate(-45) scale(.64)" fill="var(--color-ger-road)" />
              </g>
            ))}
            <circle cx={town[0]} cy={town[1]} r="7.5" fill="var(--color-ger-gold)" stroke="#fff" strokeWidth="2.5" />
          </LiveSvg>
          <b style={at(30.95, 36.975)} className="absolute -translate-y-1/2 text-[15px] leading-none text-white sm:text-base"><Din>Antalya</Din></b>
          <b style={at(32.11, 36.64)} className="absolute -translate-y-1/2 text-[22px] leading-none text-white"><Din>Alanya</Din></b>
          <b style={at(32.42, 36.31)} className="absolute -translate-y-1/2 text-[15px] leading-none text-white sm:text-base"><Din>Gazipaşa</Din></b>
          <span style={at(30.72, 36.6)} className={pill}><Din className="text-[13px] sm:text-sm">{ayt.km} km · {t.drive[1]}</Din></span>
          <span style={at(32.12, 36.33)} className={`${pill} -translate-x-full`}><Din className="text-[13px] sm:text-sm">{gzp.km} km · {t.drive[0]}</Din></span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t-[2.5px] border-white px-3 py-2.5 lg:max-xl:flex-col lg:max-xl:items-start">
          <p className="text-pretty text-sm font-bold leading-snug text-white">{cars[0] != null && cars[1] != null ? t.cars(cars[0], cars[1]).map((s) => <span key={s} className="block whitespace-nowrap">{s}</span>) : t.meet}</p>
          <Link href={R.transfer} className="shrink-0 rounded-full bg-white px-4 py-2.5 text-sm font-bold leading-none text-ger-road transition-colors hover:bg-brand-100">{t.order}</Link>
        </div>
      </div>
    </div>
  );
}

/** Direct flights from Germany to Antalya and Gazipaşa on the dark first panel, and the coast on a motorway sign. */
export function GerFlightMap({ t, cars }: { t: GermanyText["map"]; cars: (number | null)[] }) {
  const at = ([x, y]: [number, number]) => ({ left: `${(x / FW) * 100}%`, top: `${(y / FH) * 100}%` });
  // The three stripes of the flag, each a third of the country.
  const [top, low] = [ger(0, 55.05)[1], ger(0, 47.3)[1]];
  const third = (low - top) / 3;
  return (
    <figure className="grid gap-5 sm:gap-0">
      <div className="relative w-full self-start sm:[grid-area:1/1]" style={{ aspectRatio: `${FW} / ${FH}` }}>
        <LiveSvg viewBox={`0 0 ${FW} ${FH}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <clipPath id="ger-shape"><path d={GERMANY} /></clipPath>
          <g clipPath="url(#ger-shape)">
            {["#101010", "var(--color-ger-red)", "var(--color-ger-gold)"].map((c, i) => <rect key={c} x="0" y={top + i * third} width="260" height={third + 1} fill={c} />)}
          </g>
          <path d={GERMANY} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.4" strokeLinejoin="round" />
          <path d={TURKEY} fill="#e30a17" fillOpacity=".8" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" strokeLinejoin="round" />
          {GER_CITIES.map((c) => {
            const p = ger(c.lon, c.lat);
            return (
              <g key={c.de}>
                {(c.at || c.gzp) && <path d={arc(p, AYT)} fill="none" stroke="var(--color-sky)" strokeWidth="1.5" strokeOpacity=".85" />}
                {c.gzp && <path d={arc(p, GZP)} fill="none" stroke="#fff" strokeWidth="2" strokeOpacity=".8" strokeDasharray="0.1 7" strokeLinecap="round" className="flow" />}
              </g>
            );
          })}
          {GER_CITIES.map((c) => { const [x, y] = ger(c.lon, c.lat); return <circle key={c.de} cx={x} cy={y} r={c.at ? 4.6 : 3} fill="#fff" stroke="#101010" strokeOpacity=".55" />; })}
          <circle cx={AYT[0]} cy={AYT[1]} r="6" fill="var(--color-sky)" stroke="#fff" strokeWidth="1.6" />
          <circle cx={GZP[0]} cy={GZP[1]} r="4.6" fill="var(--color-sky)" stroke="#fff" strokeWidth="1.4" />
          <Planes />
        </LiveSvg>
        {GER_CITIES.map((c) => {
          if (!c.at) return null;
          const onGold = c.lat < 49.9;
          return <span key={c.de} style={at(ger(c.lon, c.lat))} className={`absolute whitespace-nowrap text-[11px] font-bold leading-none sm:text-[13px] ${onGold ? "text-black" : "text-white [text-shadow:0_0_3px_#000]"} ${SIDE[c.at]} ${c.wide ? "max-sm:hidden" : ""}`}>{nameOf(c)}</span>;
        })}
        <b style={at(AYT)} className="absolute -mt-4 -translate-x-1/2 -translate-y-full whitespace-nowrap text-[13px] leading-none text-white [text-shadow:0_0_4px_#7d0009] sm:text-base"><Din>Antalya</Din></b>
        <b style={at(GZP)} className="absolute ml-2 -translate-y-1/2 whitespace-nowrap text-[11px] leading-none text-white [text-shadow:0_0_4px_#7d0009] sm:text-[13px]"><Din>Gazipaşa</Din></b>
        <figcaption className="absolute right-0 top-[4%] grid gap-y-2.5 text-[13px] leading-none text-white/90 sm:left-0 sm:right-auto sm:top-[80%] sm:text-sm">
          <span className="sr-only">{t.alt}: {GER_CITIES.map(nameOf).join(", ")}.</span>
          <span className="flex items-center gap-2"><svg viewBox="-16 -10 30 20" className="h-4 w-6" aria-hidden><path d="M-16 0H-10" stroke="var(--color-sky)" strokeWidth="2.4" /><path d={PLANE} fill="#fff" /></svg>{t.winter}</span>
          <span className="flex items-center gap-2"><svg viewBox="0 0 24 4" className="h-1 w-6" aria-hidden><path d="M2 2H23" stroke="#fff" strokeWidth="3" strokeDasharray="0.1 7" strokeLinecap="round" /></svg>{t.summer}</span>
        </figcaption>
      </div>
      <CoastSign t={t} cars={cars} />
    </figure>
  );
}

/** The board of the airport: one plane for each flight a week. */
export function Departures({ t }: { t: GermanyText["flights"] }) {
  const row = (c: GerCity, i: number) => (
    <li key={c.de} className="grid grid-cols-[8.2rem_minmax(0,1fr)_2.2rem] items-center gap-3 border-b border-white/10 py-2.5 sm:grid-cols-[11rem_minmax(0,1fr)_2.6rem]">
      <Din className="text-[15px] leading-tight text-ger-gold sm:text-lg">{nameOf(c)}</Din>
      <span aria-hidden className="draw-x flex gap-[2px] sm:gap-1" style={delay(80 + i * 50)}>
        {Array.from({ length: Math.ceil(c.week) }, (_, k) => <svg key={k} viewBox="-11 -10 23 20" className={`h-auto w-full max-w-[20px] text-white ${c.week < 1 ? "opacity-45" : ""}`}><path d={PLANE} fill="currentColor" /></svg>)}
      </span>
      <Din className="text-right text-lg tabular-nums leading-none text-white">{num(c.week)}</Din>
    </li>
  );
  const first = 8;
  return (
    <div className="reveal rounded-[28px] bg-[#14161a] p-5 text-white sm:rounded-[40px] sm:p-8">
      <p className="flex flex-wrap items-end gap-x-4 gap-y-1 border-b-2 border-ger-gold pb-3">
        <svg viewBox="0 0 40 30" aria-hidden className="h-8 w-10 text-ger-gold"><path d={PLANE} transform="translate(20 13) rotate(-28) scale(1.5)" fill="currentColor" /><path d="M4 28H36" stroke="currentColor" strokeWidth="2.6" /></svg>
        <Din className="text-3xl leading-none">{t.board[0]}</Din>
        <span className="text-[15px] leading-none text-white/75">{t.board[1]}</span>
        <span className="ms-auto text-sm leading-none text-white/75">{t.board[2]}</span>
      </p>
      <ul>{GER_CITIES.slice(0, first).map(row)}</ul>
      <details className="group">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-[15px] font-bold text-white [&::-webkit-details-marker]:hidden group-open:hidden">{t.more}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="m6 9 6 6 6-6" /></svg></summary>
        <ul>{GER_CITIES.slice(first).map((c) => row(c, 0))}</ul>
      </details>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-white/70">{t.boardNote}</p>
    </div>
  );
}

/** The two airports of the coast: how far to drive, who flies there. */
export function GerAirports({ t, map, cars }: { t: GermanyText["flights"]; map: GermanyText["map"]; cars: (number | null)[] }) {
  return (
    <ul className="grid gap-4 lg:grid-rows-2">
      {GER_AIRPORTS.map((a, i) => {
        const [h, d, text] = t.airports[i];
        return (
          <li key={a.code} className="reveal flex flex-col rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[40px] sm:p-7" style={delay(i * 90)}>
            <h3 className="flex items-start justify-between gap-3 text-xl font-bold leading-tight tracking-tight text-ink sm:text-2xl">{h}<Din className="rounded-[8px] bg-ger-gold px-2.5 py-1.5 text-base leading-none text-black">{a.code}</Din></h3>
            <p className="mt-1 text-[15px] text-ink/70">{d}</p>
            <p className="mt-4 flex items-baseline justify-between gap-3 text-ink"><span className="text-[15px]">{t.toAlanya}</span><b className="text-lg tabular-nums">{a.km} km, {map.drive[i]}</b></p>
            <span aria-hidden className="mt-2 block h-3 rounded-full bg-brand-50"><span className={`draw-x block h-full rounded-full ${i ? "bg-brand-200" : "bg-brand-500"}`} style={{ width: `${(a.minutes / 120) * 100}%` }} /></span>
            {cars[i] != null && <p className="mt-2 text-sm text-ink/70">{t.car(cars[i]!)}</p>}
            <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/80">{text}</p>
            <ul className="mt-auto flex flex-wrap gap-2 pt-4">
              {a.by.map((k) => {
                const { name, logo, w, h: high } = GER_AIRLINES[k];
                return <li key={k} className="flex h-10 items-center rounded-xl bg-white px-2.5 ring-1 ring-brand-500/12"><img src={logo} alt={name} width={w} height={high} loading="lazy" decoding="async" style={{ width: w, height: high }} /></li>;
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────── Prices ───────────── */

export interface EurRow { t: string; d: string; art: ArtName; href: string; cells: { city: string; eur: number; main: boolean }[] }

/** Typical prices by the number of rooms, a bar for each city. */
export function EurPrices({ rows }: { rows: EurRow[] }) {
  const max = Math.max(...rows.flatMap((r) => r.cells.map((c) => c.eur)));
  return (
    <ul className={`reveal grid gap-x-12 gap-y-8 lg:grid-cols-2 ${box}`}>
      {rows.map((r, k) => (
        <li key={r.t}>
          <div className="flex items-center gap-3">
            <Art name={r.art} className="h-12 w-12 shrink-0" />
            <div>
              <h3 className="text-xl font-bold leading-none tracking-tight text-ink sm:text-2xl"><Link href={r.href} className="transition-colors hover:text-brand-500">{r.t}</Link></h3>
              <p className="mt-1 text-sm leading-snug text-ink/70">{r.d}</p>
            </div>
          </div>
          <ul className="mt-4 grid gap-2.5">
            {r.cells.map((c, i) => (
              <li key={c.city}>
                <p className="flex items-baseline justify-between gap-3 text-[15px] leading-snug"><span className="text-ink/80">{c.city}</span><b className="whitespace-nowrap text-lg tabular-nums text-ink">{money(c.eur)}</b></p>
                <span aria-hidden className={`draw-x mt-1 block h-3.5 rounded-r-[4px] ${c.main ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(c.eur / max) * 100}%`, ...delay(80 + (k + i) * 90) }} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** What one sum buys in square metres: every little box of the floor is a metre. */
export function Metres({ sum, places, per }: { sum: number; places: { name: string; eur: number; ours: boolean; wide?: boolean }[]; per: string }) {
  return (
    <ul className={`reveal flex flex-wrap items-end justify-between gap-x-4 gap-y-7 [--u:11px] sm:[--u:13px] xl:[--u:15px] ${box}`}>
      {places.map((p, i) => {
        const m2 = sum / p.eur;
        const side = `calc(var(--u) * ${Math.sqrt(m2).toFixed(2)})`;
        return (
          <li key={p.name} className={`min-w-[5.4rem] ${p.wide ? "max-sm:hidden" : ""}`}>
            <span
              aria-hidden
              className={`draw-y block border-2 ${p.ours ? "border-brand-500 bg-brand-500" : "border-ink/70 bg-ger-gold"}`}
              style={sized({ width: side, height: side, backgroundImage: `linear-gradient(90deg, ${p.ours ? "rgb(255 255 255/.4)" : "rgb(0 0 0/.28)"} 1px, transparent 1px), linear-gradient(${p.ours ? "rgb(255 255 255/.4)" : "rgb(0 0 0/.28)"} 1px, transparent 1px)`, backgroundSize: "var(--u) var(--u)", "--g": `${80 + i * 80}ms` })}
            />
            <b className="mt-2.5 block whitespace-nowrap text-2xl leading-none tracking-tight tabular-nums text-ink">{num(Math.round(m2))}&nbsp;m²</b>
            <span className={`mt-1.5 block text-[15px] leading-tight ${p.ours ? "font-bold text-brand-500" : "text-ink"}`}>{p.name}</span>
            <span className="mt-0.5 block text-[13px] leading-tight tabular-nums text-ink/60">{money(Math.round(p.eur / 10) * 10)} {per}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────── The purchase here and there ───────────── */

export function Versus({ t }: { t: GermanyText["buy"] }) {
  const flag = [
    <span key="de" aria-hidden className="grid h-1.5 grid-rows-1 overflow-hidden rounded-full [grid-template-columns:repeat(3,1fr)]"><i className="bg-black" /><i className="bg-ger-red" /><i className="bg-ger-gold" /></span>,
    <span key="tr" aria-hidden className="block h-1.5 rounded-full bg-[#e30a17]" />,
  ];
  return (
    <div className={`reveal ${box}`}>
      <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-6">
        <span className="max-sm:hidden" />
        {t.sides.map((s, i) => <p key={s} className={`text-xl font-bold tracking-tight sm:text-2xl ${i ? "text-brand-500" : "text-ink"}`}>{flag[i]}<span className="mt-2.5 block">{s}</span></p>)}
      </div>
      <dl className="mt-3 sm:mt-4">
        {t.rows.map(([h, de, tr]) => (
          <div key={h} className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-line py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-x-6 sm:py-4">
            <dt className="text-[13px] leading-snug text-ink/65 max-sm:col-span-2 sm:text-base">{h}</dt>
            <dd className="text-pretty text-[15px] leading-snug text-ink sm:text-lg">{de}</dd>
            <dd className="text-pretty text-[15px] font-bold leading-snug text-brand-500 sm:text-lg">{tr}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 rounded-[20px] bg-sand p-4 text-pretty text-[15px] leading-relaxed text-ink/85 sm:mt-4 sm:p-6 sm:text-base">{t.note}</p>
      <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-[15px] sm:text-base">{t.more.map((l) => <Link key={l.t} href={l.href} className={link}>{l.t}</Link>)}</p>
    </div>
  );
}

/** Homes bought by Germans by year, and where in 2026. */
export function GerBuyers({ t }: { t: GermanyText["where"] }) {
  const max = Math.max(...GER_YEARS.map(([, n]) => n));
  const total = t.places.reduce((s, [, n]) => s + n, 0);
  const last = GER_YEARS.length - 1;
  return (
    <div className={`reveal grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14 ${box}`}>
      <div>
        <h3 className="font-bold text-ink sm:text-lg">{t.years}</h3>
        <ul className="mt-4 flex h-[220px] items-end gap-1.5 sm:h-[260px] sm:gap-3">
          {GER_YEARS.map(([y, n], i) => (
            <li key={y} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
              <b className="text-[11px] leading-none tabular-nums text-ink sm:text-sm">{num(n)}</b>
              <span aria-hidden className={`draw-y mt-1.5 block rounded-t-[5px] ${i === last ? "bg-brand-500" : n === max ? "bg-ger-gold" : "bg-brand-200"}`} style={{ height: `${(n / max) * 80}%`, ...delay(80 + i * 60) }} />
              <span className="mt-2 text-[11px] leading-none tabular-nums text-ink/70 sm:text-sm"><span className="sm:hidden">’{String(y).slice(2)}</span><span className="max-sm:hidden">{y}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink/65">{t.part}</p>
      </div>
      <div>
        <h3 className="font-bold text-ink sm:text-lg">2026</h3>
        <ul className="mt-4 grid gap-5">
          {t.places.map(([name, n], i) => (
            <li key={name}>
              <p className="flex items-baseline justify-between gap-3 text-ink"><span className="text-[15px] sm:text-base">{name}</span><span className="whitespace-nowrap tabular-nums"><b className="text-xl">{num(n)}</b> <span className="text-sm text-ink/60">{num(Math.round((n / total) * 100))}&nbsp;%</span></span></p>
              <span aria-hidden className={`draw-x mt-1.5 block h-5 rounded-r-[5px] ${i ? "bg-brand-200" : "bg-brand-500"}`} style={{ width: `${(n / t.places[0][1]) * 100}%`, ...delay(120 + i * 90) }} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-pretty text-[15px] leading-relaxed text-ink/75">{t.note}</p>
      </div>
    </div>
  );
}

/* ───────────── The house of words ───────────── */

const TILES = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="30"><rect width="28" height="30" fill="#8d3a26"/><g fill="#a5462f" stroke="#7a2f1e" stroke-width="1.2"><path d="M-14 -1V9a14 14 0 0 0 28 0V-1zM14 -1V9a14 14 0 0 0 28 0V-1z"/><path d="M0 -16V-6a14 14 0 0 0 28 0V-16z"/><path d="M0 14V24a14 14 0 0 0 28 0V14z" /></g></svg>')}")`;

/** Words that German and Turkish share, each in a window of a half-timbered house with geraniums. */
export function WordHouse({ t }: { t: GermanyText["words"] }) {
  return (
    <div className="reveal overflow-hidden rounded-[28px] bg-ger-wall text-ink ring-1 ring-ger-timber/15 sm:rounded-[40px]">
      <span aria-hidden className="block h-[60px] border-b-[6px] border-ger-timber" style={{ backgroundImage: TILES, backgroundPosition: "50% 0" }} />
      <ul className="grid grid-cols-2 gap-[6px] bg-ger-timber px-[6px] pb-[6px] sm:grid-cols-3 lg:grid-cols-6">
        {GER_WORDS.map((w) => (
          <li key={w.de} className="bg-ger-wall px-3 pb-3 pt-5 sm:px-4">
            <div className="rounded-t-[14px] border-[5px] border-white bg-brand-100 px-1 py-4 text-center shadow-[0_0_0_2px_var(--color-ger-timber)]">
              {[w.from, w.from === "tr" ? "de" : "tr"].map((l, k) => (
                <span key={l}>
                  {k > 0 && <svg viewBox="0 0 12 18" aria-hidden className="mx-auto my-2 h-4 w-3 text-brand-500"><path d="M6 1V15M1.5 10.5 6 15.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  <span lang={l} className={`block break-words text-[17px] font-bold leading-none tracking-tight lg:text-[15px] xl:text-lg ${l === "de" ? "text-ink" : "text-[#c20914]"}`}>{l === "de" ? w.de : w.tr}</span>
                </span>
              ))}
            </div>
            <svg viewBox="0 0 120 20" aria-hidden className="relative -mt-1 block w-full">
              <path d="M2 9H118L113 20H7Z" fill="var(--color-ger-timber)" />
              {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={8 + k * 9.4} cy={k % 2 ? 5.5 : 8} r="4.2" fill={k % 3 === 1 ? "#2f7d3b" : "var(--color-ger-red)"} />)}
            </svg>
            <p className="mt-2 text-center text-[13px] leading-tight text-ink/70">{t.origin[w.from]}</p>
          </li>
        ))}
      </ul>
      <Fachwerk fade={false} height={42} />
    </div>
  );
}

/* ───────────── The Bundesbank ───────────── */

/** Payments up to 50,000 € and above: nothing to do, or one call. */
export function Awv({ t }: { t: GermanyText["money"]["awv"] }) {
  const card = "flex flex-col rounded-[24px] p-5 sm:rounded-[32px] sm:p-7";
  return (
    <div className="reveal grid gap-3 sm:gap-4 lg:grid-cols-2">
      <div className={`${card} bg-white ring-1 ring-brand-500/8`}>
        <p className="flex items-center gap-3"><span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-permit text-white [&_svg]:h-5 [&_svg]:w-5"><Check /></span><Din className="text-2xl leading-none text-ink sm:text-3xl">{t.no[0]}</Din></p>
        <h4 className="mt-4 text-lg font-bold leading-snug text-ink sm:text-xl">{t.no[1]}</h4>
        <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-ink/75">{t.no[2]}</p>
      </div>
      <div className={`${card} bg-brand-500 text-white`}>
        <p className="flex items-center gap-3"><span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ger-gold text-black"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg></span><Din className="text-2xl leading-none sm:text-3xl">{t.yes[0]}</Din></p>
        <h4 className="mt-4 text-lg font-bold leading-snug sm:text-xl">{t.yes[1]}</h4>
        <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-white/90">{t.yes[2]}</p>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-3 pt-4" data-no-goal=""><a href={`tel:${AWV_PHONE.replace(/\s/g, "")}`} className="whitespace-nowrap text-xl font-bold tabular-nums underline decoration-white/40 underline-offset-4 hover:decoration-white">{AWV_PHONE}</a><span className="text-sm text-white/80">{t.hours}</span></p>
      </div>
    </div>
  );
}

/* ───────────── Passports ───────────── */

/** The burgundy cover of a German passport without the federal eagle. */
function GermanCover() {
  return (
    <svg viewBox="0 0 270 384" aria-hidden className="h-full w-auto rounded-r-[9px] shadow-md">
      <rect width="270" height="384" rx="14" fill="#6d1a2c" />
      <path d="M0 0H16V384H0Z" fill="#000" fillOpacity=".16" />
      <g fill="#dcb765" fontFamily="var(--font-lato), sans-serif" fontWeight="700" textAnchor="middle">
        <text x="141" y="50" fontSize="17" letterSpacing="1.6">EUROPÄISCHE UNION</text>
        <text x="141" y="84" fontSize="17" letterSpacing="1">BUNDESREPUBLIK</text>
        <text x="141" y="106" fontSize="17" letterSpacing="1">DEUTSCHLAND</text>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <path key={i} d="M0-10 2.4-3.1 9.5-3.1 3.8 1.2 5.9 8.1 0 3.9-5.9 8.1-3.8 1.2-9.5-3.1-2.4-3.1Z" transform={`translate(${(141 + Math.sin(a) * 56).toFixed(1)} ${(196 - Math.cos(a) * 56).toFixed(1)})`} />;
        })}
        <text x="141" y="312" fontSize="25" letterSpacing="3">REISEPASS</text>
      </g>
      <g transform="translate(141 346)" fill="none" stroke="#dcb765" strokeWidth="3.4"><rect x="-20" y="-12" width="40" height="24" rx="2" /><path d="M-20 0H-8M8 0H20" /><circle r="7" /></g>
    </svg>
  );
}

export function BothPassports({ t }: { t: GermanyText["stay"]["both"] }) {
  const pass = (cover: ReactNode, name: string) => <span className="text-center text-sm text-ink/70"><span className="mx-auto block h-36 w-fit sm:h-44">{cover}</span><span className="mt-2.5 block">{name}</span></span>;
  return (
    <div className={`reveal grid gap-7 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-14 ${box}`}>
      <div className="rounded-[24px] bg-sand px-6 py-7 sm:px-10">
        <div className="flex items-start justify-center gap-4 sm:gap-7">
          {pass(<GermanCover />, t.passes[0])}
          <span aria-hidden className="mt-14 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-permit text-white sm:mt-[4.4rem] [&_svg]:h-5 [&_svg]:w-5"><Check /></span>
          {pass(<Cover of="turkey" />, t.passes[1])}
        </div>
      </div>
      <div>
        <h4 className="text-xl font-bold leading-snug text-permit sm:text-2xl">{t.ok}</h4>
        <p className="mt-2 text-pretty leading-relaxed text-ink/80">{t.p}</p>
        <p className="mt-5 rounded-[20px] bg-[#e5f2fb] p-4 text-pretty text-[15px] leading-relaxed text-ink/85 sm:p-5"><b className="text-ink">{t.blue[0]}</b> {t.blue[1]}</p>
      </div>
    </div>
  );
}

/* ───────────── Inheritance ───────────── */

/** A house of four windows: one for the spouse, three for the children. */
export function Heirs({ t }: { t: GermanyText["heirs"] }) {
  const win = (x: number, y: number, gold: boolean) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
      <rect width="44" height="40" rx="3" fill={gold ? "var(--color-ger-gold)" : "var(--color-brand-500)"} stroke="#fff" strokeWidth="4" />
      <path d="M22 2V38M2 20H42" stroke="#fff" strokeWidth="3" />
    </g>
  );
  return (
    <div className={`reveal grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-14 ${box}`}>
      <div className="text-center">
        <svg viewBox="0 0 220 214" aria-hidden className="mx-auto h-48 w-auto sm:h-56">
          <path d="M28 82H192V210H28Z" fill="var(--color-ger-wall)" />
          <g fill="none" stroke="var(--color-ger-timber)" strokeWidth="7">
            <path d="M31 82V210M189 82V210M110 82V210M28 207H192M28 146H192M28 85H192" />
            <path d="M34 143 48 128M186 143 172 128M34 204 48 189M186 204 172 189" strokeWidth="5" />
          </g>
          <path d="M110 4 212 86H8Z" fill="var(--color-ger-roof)" />
          <path d="M110 34V82M110 58 84 82M110 58 136 82" stroke="var(--color-ger-wall)" strokeWidth="5" fill="none" />
          {[win(52, 94, true), win(124, 94, false), win(52, 155, false), win(124, 155, false)]}
        </svg>
        <p className="mt-4 text-sm text-ink/70">{t.title}</p>
        <p className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1.5 font-bold text-ink">
          {t.who.map((w, i) => <span key={w} className="flex items-center gap-2"><span aria-hidden className={`h-3.5 w-3.5 rounded-[3px] ${i ? "bg-brand-500" : "bg-ger-gold"}`} />{w}</span>)}
        </p>
      </div>
      <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {t.rows.map(([h, d]) => <div key={h}><dt className="font-bold leading-snug text-ink sm:text-lg">{h}</dt><dd className="mt-1 text-pretty text-[15px] leading-relaxed text-ink/75">{d}</dd></div>)}
      </dl>
    </div>
  );
}

/* ───────────── The sun ───────────── */

export function SunYear({ t }: { t: GermanyText["sun"] }) {
  const max = Math.max(...SUN_DAY);
  const month = (i: number) => new Date(Date.UTC(2027, i, 1)).toLocaleDateString(dayLocale(), { month: "short", timeZone: "UTC" }).replace(".", "");
  const winter = (i: number) => i === 11 || i < 2;
  const deg = (v: number) => `${num(v)}\u00a0°C`;
  const rows = [
    { h: t.winter, of: [WINTER.antalya.sun, WINTER.germany.sun], show: (v: number) => `${num(v)}\u00a0${curLang() === "de" ? "Std." : "ч"}` },
    { h: t.jan, of: [WINTER.antalya.jan, WINTER.germany.jan], show: deg },
  ];
  return (
    <div className={`reveal grid gap-9 lg:grid-cols-[1.5fr_1fr] lg:gap-14 ${box}`}>
      <div>
        <h3 className="font-bold text-ink sm:text-lg">{t.chart}</h3>
        <ul className="mt-4 flex h-[210px] items-end gap-1 sm:h-[250px] sm:gap-2.5">
          {SUN_DAY.map((v, i) => (
            <li key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
              <b className="text-[11px] leading-none tabular-nums text-ink sm:text-sm">{num(v)}</b>
              <span aria-hidden className={`draw-y mt-1.5 block rounded-t-[5px] ${winter(i) ? "bg-ger-gold" : "bg-brand-200"}`} style={{ height: `${(v / max) * 80}%`, ...delay(60 + i * 45) }} />
              <span className="mt-2 text-[11px] leading-none text-ink/70 sm:text-sm">{month(i)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.h}>
              <h4 className="text-[15px] font-bold leading-snug text-ink">{r.h}</h4>
              <ul className="mt-2.5 grid gap-2.5">
                {r.of.map((v, i) => (
                  <li key={i}>
                    <p className="flex items-baseline justify-between gap-3 text-[15px] text-ink"><span>{t.places[i]}</span><b className="tabular-nums">{r.show(v)}</b></p>
                    <span aria-hidden className={`draw-x mt-1 block h-3 rounded-r-[4px] ${i ? "bg-brand-200" : "bg-ger-gold"}`} style={{ width: `${(v / r.of[0]) * 100}%`, ...delay(120 + i * 90) }} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center"><ExitSign next={t.exit[0]} far={t.exit[1]} left={t.exit[2]} /></div>
    </div>
  );
}

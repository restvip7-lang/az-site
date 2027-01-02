// Drawings of the page for citizens of Kazakhstan: flights, prices in tenge, where people buy, the transfer, passports, taxes.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { AIRLINES, AIRPORTS, KZ_BUYERS, KZ_CITIES, KZ_WORDS, SWIFT_FEES, TRANSFER_STEPS, type Airline, type KzCity } from "@/lib/kazakhstan";
import { listingPath } from "@/lib/catalog";
import { R } from "@/lib/routes";
import { Art, type ArtName } from "./art";
import Kazakh from "./Kazakh";
import KzOrnament from "./KzOrnament";
import LiveSvg from "./LiveSvg";
import { ArrowDot } from "./ui";

const box = "rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[40px] sm:p-8 lg:p-10";
const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";
const delay = (ms: number) => ({ "--g": `${ms}ms` }) as CSSProperties;

/* ───────────── Flights ───────────── */

// Plain coordinates are enough at this size: a degree of longitude is drawn 0.72 as wide as a degree of latitude.
const [W, E, N, S] = [20, 88.5, 56.6, 33.4];
const K = 12;
const MAP_W = (E - W) * 0.72 * K;
const MAP_H = (N - S) * K;
const px = (lon: number, lat: number): [number, number] => [(lon - W) * 0.72 * K, (N - lat) * K];
/** Turkey is drawn larger than Kazakhstan, from its north-eastern corner, so that its coast can be told apart. */
const [TX, TY] = px(44.8, 42);
const tr = (lon: number, lat: number): [number, number] => {
  const [x, y] = px(lon, lat);
  return [TX + (x - TX) * 1.3, TY + (y - TY) * 1.3];
};
const shape = (pts: number[], at = px) => {
  const out: string[] = [];
  for (let i = 0; i < pts.length; i += 2) out.push(at(pts[i], pts[i + 1]).map((v) => v.toFixed(1)).join(" "));
  return `M${out.join("L")}Z`;
};
const KAZAKHSTAN = shape([
  49.1, 46.4, 48.5, 46.6, 48.6, 47.3, 47.1, 47.9, 46.5, 48.5, 46.9, 49.2, 47.5, 50.4, 48.6, 50.6, 50.6, 51.7, 52.3, 51.6, 54.6, 51, 55.7, 50.6, 56.8, 51, 58.6, 51.1, 59.6, 50.5, 61.4, 50.8, 61.5, 51.4, 60, 52,
  61.2, 53, 62.1, 53.3, 61.4, 54, 64.9, 54.4, 68.1, 54.9, 69, 55.3, 70.9, 55.3, 71.2, 54.2, 72.2, 54.3, 73.5, 53.6, 76.9, 54.4, 76.6, 53.9, 77.9, 53.3, 80, 50.8, 83.4, 51, 85, 49.9, 87.3, 49.1, 85.8, 48.4, 85.5, 47.1, 83, 47.2,
  82.3, 45.5, 80, 44.9, 80.8, 43.2, 80.1, 42.1, 79, 42.7, 77, 43, 75.7, 42.9, 73.6, 43.1, 71.8, 42.8, 70.9, 42.2, 69.1, 41.4, 68.3, 40.7, 66.7, 41.2, 66.5, 42, 66.1, 43, 64.9, 43.7, 62, 43.5, 61.1, 44.4, 58.5, 45.6, 56, 45, 56, 41.3,
  54.1, 42.3, 52.4, 41.8, 52.5, 42.8, 51.3, 43.1, 50.9, 44, 50.3, 44.4, 51.3, 44.5, 51.3, 45.2, 53, 45.3, 53.2, 46.2, 53, 46.9, 51.2, 47, 50, 46.6,
]);
const TURKEY = shape([
  44.8, 39.7, 44.4, 38.3, 44.8, 37.2, 43.9, 37.3, 42.3, 37.2, 40.7, 37.1, 39.5, 36.7, 38.2, 36.9, 36.7, 36.8, 36.4, 36, 36.1, 35.9, 36.2, 36.6, 35.5, 36.6, 34.7, 36.8, 34, 36.2, 32.5, 36.1, 31.7, 36.6, 30.6, 36.8, 30.4, 36.3, 29.7, 36.1,
  28.7, 36.7, 27.6, 36.7, 27, 37.7, 26.3, 38.2, 26.8, 39, 26.2, 39.5, 27.3, 40.4, 28.8, 40.5, 29.2, 41.2, 31.1, 41.1, 32.3, 41.7, 33.5, 42, 35.2, 42, 36.9, 41.3, 38.3, 41, 39.5, 41.1, 40.4, 41, 41.5, 41.5, 42.6, 41.6, 43.6, 41.1, 43.7, 40.3, 44.4, 40,
], tr);
const THRACE = shape([27.2, 40.6, 26.2, 40.1, 26, 40.7, 26.6, 41.6, 27.1, 42.1, 28, 42, 28.9, 41.3, 28.8, 41.1, 27.6, 41], tr);
const AYT = tr(30.8, 36.95);
const GZP = tr(32.3, 36.3);
/** A line to the coast bends to the north, the farther the city the more. */
const arc = (x: number, y: number, [tx, ty]: [number, number]) => `M${x} ${y}Q${(x + tx) / 2} ${(y + ty) / 2 - 18 - (x - tx) * 0.13} ${tx} ${ty}`;

const hours = ([a, b]: [number, number]) => {
  const f = (h: number) => {
    const m = Math.round((h % 1) * 60);
    return m ? `${Math.floor(h)}\u00a0ч\u00a0${m}\u00a0мин` : `${h}\u00a0ч`;
  };
  return a === b ? f(a) : Number.isInteger(a * 2) && Number.isInteger(b * 2) ? `${String(a).replace(".", ",")}–${String(b).replace(".", ",")}\u00a0ч` : f(b);
};

const SIDE: Record<KzCity["at"], string> = {
  r: "-translate-y-1/2 ml-2",
  t: "-translate-x-1/2 -translate-y-full -mt-1.5",
  b: "-translate-x-1/2 mt-1.5",
  bl: "-translate-x-[85%] mt-1.5",
};

/** A plane seen from above, nose to the right, its middle at 0 0. */
const PLANE = "M11 0C11 .9 10 1.5 8.6 1.5H3.2L-2.6 9H-5L-1.9 1.5H-6.4L-8.4 4H-10L-8.8 0L-10-4H-8.4L-6.4-1.5H-1.9L-5-9H-2.6L3.2-1.5H8.6C10-1.5 11-.9 11 0Z";
/** The flights of winter take off one after another: seconds of the whole round and of one flight. */
const ROUND = 12.5;
const FLIGHT = 6.25;
const FLIGHTS = (["Алматы", "Астана", "Шымкент", "Алматы", "Астана"] as const).map((name, i) => {
  const c = KZ_CITIES.find((x) => x.name === name)!;
  const [x, y] = px(c.lon, c.lat);
  return { x, y, d: arc(x, y, i % 2 ? GZP : AYT), begin: `${-FLIGHT * 0.45 + (i * ROUND) / 5 - (i ? ROUND : 0)}s` };
});

function Flights() {
  const share = FLIGHT / ROUND;
  const loop = (begin: string) => ({ dur: `${ROUND}s`, begin, repeatCount: "indefinite" });
  const path = (begin: string) => ({ ...loop(begin), calcMode: "spline" as const, keyTimes: `0;${share};1`, keySplines: ".35 0 .65 1;0 0 1 1" });
  return (
    <g className="motion-reduce:hidden">
      {FLIGHTS.map(({ x, y, d, begin }, i) => {
        const seen = <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;${share * 0.08};${share * 0.92};${share};1`} {...loop(begin)} />;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="4" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0">
              <animate attributeName="r" values="4;15;15" keyTimes="0;.12;1" {...loop(begin)} />
              <animate attributeName="opacity" values=".9;0;0" keyTimes="0;.12;1" {...loop(begin)} />
            </circle>
            <path d={d} pathLength="100" fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="13 200" strokeDashoffset="13" opacity="0">
              <animate attributeName="stroke-dashoffset" values="13;-87;-87" {...path(begin)} />
              {seen}
            </path>
            <g opacity="0">
              <path d={PLANE} className="max-sm:scale-[1.65]" fill="#fff" stroke="#1f4472" strokeWidth="1" />
              <animateMotion path={d} rotate="auto" keyPoints="0;1;1" {...path(begin)} />
              {seen}
            </g>
          </g>
        );
      })}
      {[AYT, GZP].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="none" stroke="var(--color-sky)" strokeWidth="1.5" opacity="0">
          <animate attributeName="r" values="5;18" dur="2.5s" begin={`${i * -1.25}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values=".8;0" dur="2.5s" begin={`${i * -1.25}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

// The coast around Alanya on its own, larger map.
const [CW, CN] = [30.35, 37.06];
const C = 170;
const COAST_W = 2.75 * 0.803 * C;
const COAST_H = 0.94 * C;
const cx = (lon: number, lat: number): [number, number] => [(lon - CW) * 0.803 * C, (CN - lat) * C];
const LAND = shape([
  30.2, 37.2, 33.2, 37.2, 33.2, 36.08, 32.85, 36.03, 32.55, 36.1, 32.4, 36.19, 32.27, 36.27, 32.19, 36.4, 32.08, 36.5, 32.01, 36.53, 31.99, 36.5, 31.97, 36.54, 31.8, 36.59, 31.6, 36.68, 31.39, 36.76, 31.1, 36.84, 30.85, 36.85, 30.7, 36.87, 30.62, 36.85, 30.57, 36.78, 30.58, 36.6,
  30.5, 36.5, 30.47, 36.3, 30.42, 36.1, 30.2, 36.1,
], cx);
const ROADS = [
  [[32.3, 36.31], [32.25, 36.4], [32.13, 36.5], [32.01, 36.56]],
  [[30.8, 36.91], [31.1, 36.89], [31.42, 36.83], [31.7, 36.69], [32.01, 36.56]],
].map((pts) => {
  const p = pts.map(([lon, lat]) => cx(lon, lat));
  return p.slice(1).reduce((d, [x, y], i) => {
    const [[x0, y0], [x1, y1]] = [p[i - 1] ?? p[i], p[i]];
    const [x3, y3] = p[i + 2] ?? [x, y];
    return `${d}C${[x1 + (x - x0) / 6, y1 + (y - y0) / 6, x - (x3 - x1) / 6, y - (y3 - y1) / 6, x, y].map((v) => v.toFixed(1)).join(" ")}`;
  }, `M${p[0].map((v) => v.toFixed(1)).join(" ")}`);
});

/** Alanya between its two airports: kilometres, time and the way to order a car. */
function Coast({ cars }: { cars: (number | null)[] }) {
  const at = (lon: number, lat: number) => { const [x, y] = cx(lon, lat); return { left: `${(x / COAST_W) * 100}%`, top: `${(y / COAST_H) * 100}%` }; };
  const pill = "absolute -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs leading-none text-ink sm:text-[13px]";
  const [gzp, ayt] = AIRPORTS;
  return (
    <div className="relative mt-[calc(49%+1rem)] self-end justify-self-end overflow-hidden rounded-[24px] bg-brand-500 ring-1 ring-white/25 [grid-area:1/1] max-sm:w-full sm:mt-[38%] sm:w-[62%]">
      <div className="relative" style={{ aspectRatio: `${COAST_W} / ${COAST_H}` }}>
        <LiveSvg viewBox={`0 0 ${COAST_W} ${COAST_H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={LAND} fill="#e30a17" fillOpacity=".55" stroke="#fff" strokeOpacity=".4" strokeLinejoin="round" />
          {ROADS.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
              <path d={d} fill="none" stroke="#fff" strokeWidth="2.6" strokeDasharray="0.1 7" strokeLinecap="round" className="flow" />
            </g>
          ))}
          {[cx(32.3, 36.31), cx(30.8, 36.91)].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="9.5" fill="#fff" />
              <path d={PLANE} transform="rotate(-45) scale(.62)" fill="var(--color-brand-700)" />
            </g>
          ))}
          <circle cx={cx(32.01, 36.56)[0]} cy={cx(32.01, 36.56)[1]} r="7" fill="none" stroke="var(--color-kz-gold)" strokeWidth="1.5" className="motion-reduce:hidden">
            <animate attributeName="r" values="7;20" dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values=".9;0" dur="2.5s" repeatCount="indefinite" />
          </circle>
          <circle cx={cx(32.01, 36.56)[0]} cy={cx(32.01, 36.56)[1]} r="7" fill="var(--color-kz-gold)" stroke="#fff" strokeWidth="2" />
        </LiveSvg>
        <b style={at(30.95, 36.97)} className="absolute -translate-y-1/2 text-[13px] leading-none text-white sm:text-[15px]">Анталия</b>
        <b style={at(32.11, 36.63)} className="absolute -translate-y-1/2 text-lg leading-none text-white sm:text-xl">Алания</b>
        <b style={at(32.41, 36.31)} className="absolute -translate-y-1/2 text-[13px] leading-none text-white sm:text-[15px]">Газипаша</b>
        <span style={at(30.98, 36.68)} className={pill}><b>{ayt.km} км</b>, {ayt.drive}</span>
        <span style={at(32.1, 36.33)} className={`${pill} -translate-x-full`}><b>{gzp.km} км</b>, {gzp.drive}</span>
      </div>
      <div className="flex items-center justify-between gap-3 bg-brand-700/60 px-4 py-3">
        <p className="text-pretty text-[13px] leading-snug text-white/90 sm:text-sm">{cars[0] != null && cars[1] != null ? <>Встретим и довезём: <b className="whitespace-nowrap text-white">{cars[0]} €</b> из Газипаши, <b className="whitespace-nowrap text-white">{cars[1]} €</b> из Анталии</> : "Встретим в аэропорту и довезём до Алании"}</p>
        <Link href={R.transfer} className="shrink-0 rounded-full bg-sky px-4 py-2.5 text-sm font-bold leading-none text-ink transition-colors hover:bg-[#63c8ee]">Заказать трансфер</Link>
      </div>
    </div>
  );
}

/** Direct flights from nine cities to Antalya and Gazipaşa, on the dark first panel: planes fly where there are flights in winter too. */
export function FlightMap({ cars }: { cars: (number | null)[] }) {
  const at = ([x, y]: [number, number]) => ({ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` });
  return (
    <figure>
      <div className="grid">
      <div className="relative w-full self-start [grid-area:1/1]" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
        <LiveSvg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          {([[KAZAKHSTAN, "var(--color-kz)", 0.5], [TURKEY, "#e30a17", 0.55], [THRACE, "#e30a17", 0.55]] as const).map(([d, fill, o]) => <path key={d} d={d} fill={fill} fillOpacity={o} stroke="#fff" strokeOpacity=".35" strokeWidth="1" strokeLinejoin="round" />)}
          {KZ_CITIES.map((c) => {
            const [x, y] = px(c.lon, c.lat);
            return (
              <g key={c.name}>
                <path d={arc(x, y, AYT)} fill="none" stroke="var(--color-sky)" strokeWidth={c.winter ? 1.6 : 2.2} strokeOpacity={c.winter ? 0.8 : 0.75} className={c.winter ? undefined : "flow"} strokeDasharray={c.winter ? undefined : "0.1 7"} strokeLinecap="round" />
                {c.gzp && <path d={arc(x, y, GZP)} fill="none" stroke="var(--color-sky)" strokeWidth="1.6" strokeOpacity=".8" />}
                <circle cx={x} cy={y} r={c.winter ? 4.5 : 3.2} fill="#fff" />
              </g>
            );
          })}
          <circle cx={AYT[0]} cy={AYT[1]} r="11" fill="var(--color-sky)" fillOpacity=".3" />
          <circle cx={AYT[0]} cy={AYT[1]} r="5.5" fill="var(--color-sky)" />
          <circle cx={GZP[0]} cy={GZP[1]} r="4" fill="var(--color-sky)" />
          <Flights />
        </LiveSvg>
        {KZ_CITIES.map((c) => (
          <span key={c.name} style={at(px(c.lon, c.lat))} className={`absolute whitespace-nowrap text-[11px] leading-none text-white [text-shadow:0_0_3px_#1f4472,0_0_5px_#1f4472] sm:text-[13px] ${SIDE[c.at]} ${c.winter ? "font-bold" : "text-white/85"} ${c.wide ? "max-sm:hidden" : ""}`}>{c.name}</span>
        ))}
        <b style={at(AYT)} className="absolute mt-3 -translate-x-[85%] whitespace-nowrap text-[13px] leading-none text-white sm:text-base">Анталия</b>
        <b style={at(GZP)} className="absolute ml-2 mt-0.5 whitespace-nowrap text-[11px] leading-none text-white [text-shadow:0_0_3px_#1f4472,0_0_5px_#1f4472] sm:text-[13px]">Газипаша</b>
      </div>
      <Coast cars={cars} />
      </div>
      <figcaption className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[13px] leading-none text-white/85 sm:justify-end sm:text-sm">
        <span className="sr-only">Прямые рейсы в Анталию из городов Казахстана: {KZ_CITIES.map((c) => `${c.name} ${hours(c.h)}`).join(", ")}. В Газипашу летают из Астаны и Алматы.</span>
        <span className="flex items-center gap-2"><svg viewBox="-16 -10 30 20" className="h-4 w-6" aria-hidden><path d="M-16 0H-10" stroke="var(--color-sky)" strokeWidth="2.4" /><path d={PLANE} fill="#fff" /></svg>летают и зимой</span>
        <span className="flex items-center gap-2"><svg viewBox="0 0 30 4" className="h-1 w-7" aria-hidden><path d="M2 2H29" stroke="var(--color-sky)" strokeWidth="3.4" strokeDasharray="0.1 8" strokeLinecap="round" /></svg>чаще с весны до осени</span>
      </figcaption>
    </figure>
  );
}

/** Logos of the airlines on white plates, so that they read on any card. */
function Carriers({ by }: { by: Airline[] }) {
  return (
    <span className="mt-2 flex flex-wrap gap-2">
      {by.map((k) => {
        const { name, logo, w, h } = AIRLINES[k];
        // eslint-disable-next-line @next/next/no-img-element -- small files of our own, nothing to resize
        return <span key={k} className="flex h-9 items-center rounded-xl bg-white px-2 ring-1 ring-brand-500/12"><img src={logo} alt={name} width={w} height={h} loading="lazy" decoding="async" style={{ width: w, height: h }} /></span>;
      })}
    </span>
  );
}

/** The airport near Alanya and the big one: how far to drive, who flies there and when. */
export function Airports({ cars }: { cars: (number | null)[] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-2 lg:gap-5">
      {AIRPORTS.map((a, i) => {
        const dark = i === 0;
        return (
          <li key={a.name} className={`reveal flex flex-col rounded-[28px] p-5 sm:rounded-[40px] sm:p-8 ${dark ? "bg-brand-500 text-white" : "bg-white text-ink ring-1 ring-brand-500/8"}`} style={delay(i * 90)}>
            <h3 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">{a.name}</h3>
            <p className={`mt-1 text-[15px] ${dark ? "text-white/80" : "text-ink/70"}`}>{a.d}</p>
            <div className="mt-5">
              <p className="flex items-baseline justify-between gap-3"><span className="text-[15px]">До Алании</span><b className="text-lg tabular-nums">{a.km} км, {a.drive}</b></p>
              <span aria-hidden className={`mt-2 block h-3 rounded-full ${dark ? "bg-white/15" : "bg-brand-50"}`}><span className={`draw-x block h-full rounded-full ${dark ? "bg-sky" : "bg-brand-200"}`} style={{ width: `${(a.minutes / 120) * 100}%` }} /></span>
              {cars[i] != null && <p className={`mt-2 text-sm ${dark ? "text-white/80" : "text-ink/70"}`}>трансфер AZPO {cars[i]}&nbsp;€ за машину</p>}
            </div>
            <dl className={`mt-5 divide-y border-t ${dark ? "divide-white/15 border-white/15" : "divide-brand-500/10 border-brand-500/10"}`}>
              {a.flights.map(([from, when, by]) => (
                <div key={from} className="grid grid-cols-[5.4rem_minmax(0,1fr)] gap-3 py-3 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
                  <dt className="font-bold">{from}</dt>
                  <dd className={`text-pretty text-[15px] leading-snug ${dark ? "text-white/90" : "text-ink/80"}`}>{when}<Carriers by={by} /></dd>
                </div>
              ))}
            </dl>
            <p className={`mt-auto pt-3 text-pretty text-sm leading-relaxed ${dark ? "text-white/80" : "text-ink/70"}`}>{a.note}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** How long each direct flight takes. */
export function FlightBars() {
  const max = Math.max(...KZ_CITIES.map((c) => c.h[1]));
  return (
    <div className={`reveal ${box}`}>
      <ul className="grid gap-x-12 gap-y-3 lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-5">
        {KZ_CITIES.map((c, i) => (
          <li key={c.name} className="grid grid-cols-[8.6rem_minmax(0,1fr)_5.4rem] items-center gap-3 text-[15px] sm:grid-cols-[10rem_minmax(0,1fr)_6rem] sm:text-base">
            <span className="text-ink">{c.name}</span>
            <span aria-hidden className="pr-4">
              <span className="relative block" style={{ width: `${(c.h[1] / max) * 100}%`, ...delay(100 + i * 60) }}>
                <span className={`draw-x block h-1.5 rounded-full ${c.winter ? "bg-brand-500" : "bg-brand-200"}`} />
                <span className="fly-x pointer-events-none absolute inset-0"><svg viewBox="-11 -10 23 20" className={`absolute -right-4 top-1/2 h-[18px] w-[21px] -translate-y-1/2 ${c.winter ? "text-brand-500" : "text-brand-200"}`}><path d={PLANE} fill="currentColor" /></svg></span>
              </span>
            </span>
            <b className="whitespace-nowrap text-right tabular-nums text-ink">{hours(c.h)}</b>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-ink/70">
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px] bg-brand-500" />летают и зимой</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-[3px] bg-brand-200" />чаще с весны до осени</span>
      </p>
    </div>
  );
}

/** Words that Kazakh and Turkish share, between two ornaments. */
export function KzWords() {
  return (
    <div className="reveal overflow-hidden rounded-[28px] bg-kz-soft text-ink sm:rounded-[40px]">
      <KzOrnament className="text-kz" gem="var(--color-kz-gold)" />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 px-5 py-7 sm:grid-cols-3 sm:px-8 sm:py-9 lg:grid-cols-6">
        {KZ_WORDS.map(([kk, tr, ru], i) => (
          <li key={kk} className="reveal text-center" style={delay(i * 70)}>
            <p className="text-2xl leading-none tracking-tight text-kz-deep"><Kazakh>{kk}</Kazakh></p>
            <span aria-hidden className="mx-auto my-2.5 block h-4 w-0.5 rounded-full bg-kz-gold" />
            <p lang="tr" className="text-2xl font-bold leading-none tracking-tight text-[#c20914]">{tr}</p>
            <p className="mt-2.5 text-[15px] leading-none text-ink/70">{ru}</p>
          </li>
        ))}
      </ul>
      <KzOrnament className="-scale-y-100 text-kz" gem="var(--color-kz-gold)" />
    </div>
  );
}

/* ───────────── Prices ───────────── */

export interface KztRow { t: string; d: string; art: ArtName; href: string; cells: { city: string; eur: number; main: boolean }[] }

/** "45 млн ₸" */
export const mln = (kzt: number) => {
  const m = kzt / 1e6;
  return `${(m < 10 ? Math.round(m * 10) / 10 : Math.round(m)).toLocaleString("ru-RU")}\u00a0млн\u00a0₸`;
};

/** Typical prices by layout in tenge, a bar for each city. */
export function KztPrices({ rows, perEur }: { rows: KztRow[]; perEur: number }) {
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
                <p className="flex items-baseline justify-between gap-3 text-[15px] leading-snug">
                  <span className="text-ink/80">{c.city}</span>
                  <span className="whitespace-nowrap tabular-nums"><b className="text-lg text-ink">≈ {mln(c.eur * perEur)}</b> <span className="ml-1 text-sm text-ink/60">{c.eur.toLocaleString("ru-RU")} €</span></span>
                </p>
                <span aria-hidden className={`draw-x mt-1 block h-3.5 rounded-r-[4px] ${c.main ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(c.eur / max) * 100}%`, ...delay(80 + (k + i) * 90) }} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** Where citizens of Kazakhstan bought homes in 2026. */
export function KzBuyers() {
  const { total, places } = KZ_BUYERS;
  const max = places[0].n;
  return (
    <div className={`reveal ${box}`}>
      <ul className="grid gap-3.5">
        {places.map((p, i) => (
          <li key={p.name} className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[17rem_minmax(0,1fr)]">
            <span className="text-[15px] leading-snug text-ink sm:text-base">{p.city ? <Link href={listingPath({ city: p.city })} className={link}>{p.name}</Link> : p.name}</span>
            <span className="flex items-center gap-3">
              <span aria-hidden className={`draw-x h-6 shrink-0 rounded-r-[4px] ${i ? "bg-brand-200" : "bg-brand-500"}`} style={{ width: `${(p.n / max) * 74}%`, ...delay(100 + i * 80) }} />
              <span className="whitespace-nowrap tabular-nums text-ink"><b className="text-lg">{p.n}</b> <span className="text-sm text-ink/60">{Math.round((p.n / total) * 100)}%</span></span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── The transfer ───────────── */

/** What the bank asks for: the larger the sum, the taller the step. */
export function SumSteps({ perUsd }: { perUsd: number }) {
  const look = ["bg-sand text-ink sm:min-h-[150px]", "bg-brand-100 text-ink sm:min-h-[205px]", "bg-brand-500 text-white sm:min-h-[260px]"];
  const art: ArtName[] = ["form", "deed", "certificate"];
  return (
    <ol className={`reveal grid items-end gap-2.5 sm:grid-cols-3 sm:gap-4 ${box}`}>
      {TRANSFER_STEPS.map((s, i) => (
        <li key={s.sum} className="h-full sm:flex sm:flex-col sm:justify-end">
          <Art name={art[i]} className="mx-auto mb-3 h-20 w-20 max-sm:hidden lg:h-24 lg:w-24" />
          <div className={`flex gap-4 rounded-[20px] p-4 sm:block sm:rounded-b-[6px] sm:rounded-t-[24px] sm:p-6 ${look[i]}`}>
            <span className="h-16 w-16 shrink-0 rounded-[16px] bg-white p-1.5 sm:hidden"><Art name={art[i]} className="h-full w-full" /></span>
            <div>
              <p className="whitespace-nowrap text-xl font-bold tabular-nums tracking-tight lg:text-2xl">{s.sum.replace(/ (?=\d)/g, "\u00a0")}</p>
              <p className="text-sm tabular-nums opacity-75">≈ {mln(s.usd * perUsd)}</p>
              <h3 className="mt-2 font-bold leading-snug sm:text-lg">{s.t}</h3>
              <p className="mt-1 text-pretty text-[15px] leading-snug opacity-85">{s.d}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The least and the most a bank takes for one transfer, on one scale of tenge. */
export function SwiftFees() {
  const top = Math.max(...SWIFT_FEES.map((f) => f.max));
  const n = (v: number) => `${(v / 1000).toLocaleString("ru-RU")}`;
  return (
    <div className={box}>
      <ul className="grid gap-4">
        {SWIFT_FEES.map((f) => (
          <li key={f.bank}>
            <p className="flex items-baseline justify-between gap-3 text-[15px] sm:text-base"><span className="text-ink">{f.bank}</span><b className="whitespace-nowrap tabular-nums text-ink">{n(f.min)}–{n(f.max)}&nbsp;тыс.&nbsp;₸</b></p>
            <span aria-hidden className="relative mt-1.5 block h-3.5 rounded-[4px] bg-sand"><span className="absolute inset-y-0 rounded-[4px] bg-sky" style={{ left: `${(f.min / top) * 100}%`, width: `${((f.max - f.min) / top) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-pretty text-sm leading-relaxed text-ink/70">Ставка у всех 0,3% от суммы из приложения, полоса показывает наименьшую и наибольшую комиссию за один перевод. В отделении обычно дороже. Тарифы октября 2026 года.</p>
    </div>
  );
}

/* ───────────── How long one can stay ───────────── */

export function StayCards({ items }: { items: { art: ArtName; v: string; h: string; d: ReactNode; tone: "plain" | "main" | "warn" }[] }) {
  const look = { plain: "bg-white ring-1 ring-brand-500/8 text-ink", main: "bg-brand-500 text-white", warn: "bg-white ring-2 ring-alert/25 text-ink" };
  return (
    <ul className="grid gap-2.5 sm:gap-4 lg:grid-cols-3">
      {items.map((x) => (
        <li key={x.h} className={`reveal flex gap-4 rounded-[24px] p-5 sm:rounded-[32px] lg:block lg:p-8 ${look[x.tone]}`}>
          <Art name={x.art} className="h-16 w-16 shrink-0 lg:h-24 lg:w-24" />
          <div>
            <h3 className="text-[15px] font-bold leading-snug opacity-80 lg:mt-5 lg:text-base">{x.h}</h3>
            <p className="mt-0.5 text-2xl font-bold leading-tight tracking-tight tabular-nums lg:text-3xl">{x.v}</p>
            <div className="mt-2 text-pretty text-[15px] leading-relaxed opacity-90">{x.d}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A Turkish passport ends the citizenship of Kazakhstan; a residence permit does not. */
export function OnePassport({ children }: { children: ReactNode }) {
  const pair = (left: ArtName, ok: boolean, title: string, text: string) => (
    <div className={`rounded-[24px] p-5 sm:p-7 ${ok ? "bg-sand" : "bg-alert/6"}`}>
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <span className="text-center text-sm text-ink/70"><Art name={left} className="mx-auto h-16 w-16 sm:h-20 sm:w-20" />{ok ? "ВНЖ Турции" : "паспорт Турции"}</span>
        <ArrowDot size={24} className="shrink-0 text-brand-500" />
        <span className="text-center text-sm text-ink/70">
          <span className="relative mx-auto block h-16 w-16 sm:h-20 sm:w-20">
            <KzPassport className={`h-full w-full ${ok ? "" : "opacity-40 grayscale"}`} />
            {!ok && <svg viewBox="0 0 48 48" aria-hidden className="absolute inset-0 text-alert"><path d="M10 10l28 28M38 10 10 38" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>}
          </span>
          паспорт Казахстана
        </span>
      </div>
      <h3 className={`mt-4 text-lg font-bold leading-snug sm:text-xl ${ok ? "text-permit" : "text-alert"}`}>{title}</h3>
      <p className="mt-1.5 text-pretty text-[15px] leading-relaxed text-ink/80">{text}</p>
    </div>
  );
  return (
    <div className={`reveal ${box}`}>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        {pair("card", true, "С ВНЖ вы остаётесь гражданином Казахстана", "ВНЖ разрешает жить в Турции и не меняет гражданство. Казахстанский паспорт остаётся у вас.")}
        {pair("passport", false, "С паспортом Турции гражданство Казахстана прекращается", "Конституция Казахстана не допускает второго гражданства. Паспорт и удостоверение личности нужно сдать.")}
      </div>
      <div className="mt-5 text-pretty text-[15px] leading-relaxed text-ink/80 sm:mt-7 sm:text-base">{children}</div>
    </div>
  );
}

function KzPassport({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <rect x="10" y="4" width="28" height="40" rx="3.5" fill="#1f7ea8" />
      <circle cx="24" cy="20" r="5" fill="#ffd34d" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M24 11.5v2.2" stroke="#ffd34d" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${i * 30} 24 20)`} />)}
      <path d="M16.5 34h15M19.5 38h9" stroke="#ffd34d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────── Taxes ───────────── */

export function TaxSides({ sides }: { sides: { h: string; rows: [t: string, v: string, d: string][]; more?: ReactNode }[] }) {
  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
      {sides.map((s) => (
        <div key={s.h} className={`reveal ${box}`}>
          <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{s.h}</h3>
          <dl className="mt-3 divide-y divide-line">
            {s.rows.map(([t, v, d]) => (
              <div key={t} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3.5">
                <dt className="font-bold leading-snug text-ink">{t}</dt>
                <dd className="whitespace-nowrap text-lg font-bold tabular-nums text-brand-500 sm:text-xl">{v}</dd>
                <dd className="col-span-2 mt-0.5 text-pretty text-[15px] leading-snug text-ink/70">{d}</dd>
              </div>
            ))}
          </dl>
          {s.more && <p className="mt-3 text-[15px]">{s.more}</p>}
        </div>
      ))}
    </div>
  );
}

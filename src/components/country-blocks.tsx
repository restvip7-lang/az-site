// Blocks shared by the pages for the citizens of one country (Kazakhstan, Iran): prices in their money, where they buy,
// how long they can stay, taxes, and the map of the coast around Alanya, airports and shared words.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { listingPath } from "@/lib/catalog";
import { money, num } from "@/lib/format";
import { comma, curLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { Art, type ArtName } from "./art";
import LiveSvg from "./LiveSvg";

export const box = "rounded-[28px] bg-white p-5 ring-1 ring-brand-500/8 sm:rounded-[40px] sm:p-8 lg:p-10";
export const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";
export const delay = (ms: number) => ({ "--g": `${ms}ms` }) as CSSProperties;

/* ───────────── The frame of the page ───────────── */

export function Section({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 pt-14 sm:pt-20">
      <h2 id={`${id}-h`} className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {lead && <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-ink/75 sm:text-lg">{lead}</p>}
      <div className="mt-6 sm:mt-8">{children}</div>
    </section>
  );
}

/** A heading inside a section. */
export const SubHead = ({ children }: { children: ReactNode }) => <h3 className="mb-4 mt-10 text-xl font-bold tracking-tight text-ink sm:mb-5 sm:mt-12 sm:text-2xl">{children}</h3>;

/** The first panel: a greeting in two languages, the short answer, the map and four numbers. */
export function CountryHero({ hello, h1, lead, actions, map, band, facts, checked }: { hello: ReactNode; h1: string; lead: string; actions: ReactNode; map: ReactNode; band: ReactNode; facts: [value: string, label: string][]; checked: string }) {
  return (
    <section className="px-2 sm:px-4">
      <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:p-14">
        <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 end-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12">
          <div>
            <p className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-lg font-bold leading-tight text-kz-gold sm:text-xl">{hello}<span lang="tr" dir="ltr" className="text-white/80">Hoş geldiniz!</span></p>
            <h1 className="text-balance text-[2.1rem] font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">{h1}</h1>
            <p className="mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-white/85 sm:text-lg">{lead}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">{actions}</div>
          </div>
          {map}
        </div>
        {band}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
          {facts.map(([v, l]) => (
            <div key={l} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-pretty text-[13px] leading-snug text-white/75 sm:text-sm">{l}</dt>
              <dd className="whitespace-nowrap text-xl font-bold leading-tight tracking-tight tabular-nums sm:text-[1.7rem]">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-white/65">{checked}</p>
      </div>
    </section>
  );
}

/** The page for search engines. `day` is when its facts were checked. */
export const CountryLd = ({ h1, description, url, day }: { h1: string; description: string; url: string; day: string }) => (
  <JsonLd
    data={{
      "@context": "https://schema.org",
      "@type": "Article",
      headline: h1,
      description,
      inLanguage: curLang(),
      mainEntityOfPage: absUrl(url),
      image: absUrl("/img/dest/alanya.webp"),
      datePublished: day,
      dateModified: day,
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    }}
  />
);

/* ───────────── Maps ───────────── */

/** The outline of a country: longitude and latitude in turn, `at` puts them on the map. */
export const shape = (pts: number[], at: (lon: number, lat: number) => [number, number]) => {
  const out: string[] = [];
  for (let i = 0; i < pts.length; i += 2) out.push(at(pts[i], pts[i + 1]).map((v) => v.toFixed(1)).join(" "));
  return `M${out.join("L")}Z`;
};
export const TURKEY_AT = [
  44.8, 39.7, 44.4, 38.3, 44.8, 37.2, 43.9, 37.3, 42.3, 37.2, 40.7, 37.1, 39.5, 36.7, 38.2, 36.9, 36.7, 36.8, 36.4, 36, 36.1, 35.9, 36.2, 36.6, 35.5, 36.6, 34.7, 36.8, 34, 36.2, 32.5, 36.1, 31.7, 36.6, 30.6, 36.8, 30.4, 36.3, 29.7, 36.1,
  28.7, 36.7, 27.6, 36.7, 27, 37.7, 26.3, 38.2, 26.8, 39, 26.2, 39.5, 27.3, 40.4, 28.8, 40.5, 29.2, 41.2, 31.1, 41.1, 32.3, 41.7, 33.5, 42, 35.2, 42, 36.9, 41.3, 38.3, 41, 39.5, 41.1, 40.4, 41, 41.5, 41.5, 42.6, 41.6, 43.6, 41.1, 43.7, 40.3, 44.4, 40,
];
export const THRACE_AT = [27.2, 40.6, 26.2, 40.1, 26, 40.7, 26.6, 41.6, 27.1, 42.1, 28, 42, 28.9, 41.3, 28.8, 41.1, 27.6, 41];

/** A plane seen from above, nose to the right, its middle at 0 0. */
export const PLANE = "M11 0C11 .9 10 1.5 8.6 1.5H3.2L-2.6 9H-5L-1.9 1.5H-6.4L-8.4 4H-10L-8.8 0L-10-4H-8.4L-6.4-1.5H-1.9L-5-9H-2.6L3.2-1.5H8.6C10-1.5 11-.9 11 0Z";

// The coast around Alanya on its own, larger map.
const [CW, CN] = [30.35, 37.06];
const C = 170;
export const COAST_W = 2.75 * 0.803 * C;
export const COAST_H = 0.94 * C;
export const cx = (lon: number, lat: number): [number, number] => [(lon - CW) * 0.803 * C, (CN - lat) * C];
export const LAND = shape([
  30.2, 37.2, 33.2, 37.2, 33.2, 36.08, 32.85, 36.03, 32.55, 36.1, 32.4, 36.19, 32.27, 36.27, 32.19, 36.4, 32.08, 36.5, 32.01, 36.53, 31.99, 36.5, 31.97, 36.54, 31.8, 36.59, 31.6, 36.68, 31.39, 36.76, 31.1, 36.84, 30.85, 36.85, 30.7, 36.87, 30.62, 36.85, 30.57, 36.78, 30.58, 36.6,
  30.5, 36.5, 30.47, 36.3, 30.42, 36.1, 30.2, 36.1,
], cx);
export const ROADS = [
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

export interface CoastWords {
  antalya: string;
  alanya: string;
  gazipasa: string;
  /** The way to Alanya from either airport: kilometres and time. */
  far: [km: string, time: string];
  near: [km: string, time: string];
}

/** Alanya between its two airports: kilometres, time and the way to order a car. */
export function CoastMap({ words, action, className = "", children }: { words: CoastWords; action: string; className?: string; children: ReactNode }) {
  const at = (lon: number, lat: number) => { const [x, y] = cx(lon, lat); return { left: `${(x / COAST_W) * 100}%`, top: `${(y / COAST_H) * 100}%` }; };
  const sep = comma(curLang());
  const pill = "absolute -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs leading-none text-ink sm:text-[13px]";
  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-brand-500 ring-1 ring-white/25 ${className}`}>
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
        <b style={at(30.95, 36.97)} className="absolute -translate-y-1/2 text-[13px] leading-none text-white sm:text-[15px]">{words.antalya}</b>
        <b style={at(32.11, 36.63)} className="absolute -translate-y-1/2 text-lg leading-none text-white sm:text-xl">{words.alanya}</b>
        <b style={at(32.41, 36.31)} className="absolute -translate-y-1/2 text-[13px] leading-none text-white sm:text-[15px]">{words.gazipasa}</b>
        <span style={at(30.98, 36.68)} className={pill}><b>{words.far[0]}</b>{sep}{words.far[1]}</span>
        <span style={at(32.1, 36.33)} className={`${pill} -translate-x-full`}><b>{words.near[0]}</b>{sep}{words.near[1]}</span>
      </div>
      <div className="flex items-center justify-between gap-3 bg-brand-700/60 px-4 py-3 lg:max-xl:flex-col lg:max-xl:items-start">
        <p className="text-pretty text-[13px] leading-snug text-white/90 sm:text-sm">{children}</p>
        <Link href={R.transfer} className="shrink-0 rounded-full bg-sky px-4 py-2.5 text-sm font-bold leading-none text-ink transition-colors hover:bg-[#63c8ee]">{action}</Link>
      </div>
    </div>
  );
}

/** An airport: how far it is from Alanya, on a scale of two hours, and what the car costs. */
export function AirportCard({ name, d, to, way, minutes, car, dark, i, children, note }: { name: string; d: string; to: string; way: string; minutes: number; car?: ReactNode; dark: boolean; i: number; children?: ReactNode; note: ReactNode }) {
  return (
    <li className={`reveal flex flex-col rounded-[28px] p-5 sm:rounded-[40px] sm:p-8 ${dark ? "bg-brand-500 text-white" : "bg-white text-ink ring-1 ring-brand-500/8"}`} style={delay(i * 90)}>
      <h3 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">{name}</h3>
      <p className={`mt-1 text-[15px] ${dark ? "text-white/80" : "text-ink/70"}`}>{d}</p>
      <div className="mt-5">
        <p className="flex items-baseline justify-between gap-3"><span className="text-[15px]">{to}</span><b className="text-lg tabular-nums">{way}</b></p>
        <span aria-hidden className={`mt-2 block h-3 rounded-full ${dark ? "bg-white/15" : "bg-brand-50"}`}><span className={`draw-x block h-full rounded-full ${dark ? "bg-sky" : "bg-brand-200"}`} style={{ width: `${(minutes / 120) * 100}%` }} /></span>
        {car && <p className={`mt-2 text-sm ${dark ? "text-white/80" : "text-ink/70"}`}>{car}</p>}
      </div>
      {children}
      <p className={`mt-auto pt-3 text-pretty text-sm leading-relaxed ${dark ? "text-white/80" : "text-ink/70"}`}>{note}</p>
    </li>
  );
}

/** Words that the language of the visitor and Turkish share, between two bands of an ornament. */
export function SharedWords({ items, band, look }: { items: { own: ReactNode; tr: string; say: ReactNode }[]; band: (className: string) => ReactNode; look: { bg: string; own: string } }) {
  return (
    <div className={`reveal overflow-hidden rounded-[28px] text-ink sm:rounded-[40px] ${look.bg}`}>
      {band("")}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 px-5 py-7 sm:grid-cols-3 sm:px-8 sm:py-9 lg:grid-cols-6">
        {items.map((w, i) => (
          <li key={w.tr} className="reveal text-center" style={delay(i * 70)}>
            <p className={`text-2xl leading-none tracking-tight ${look.own}`}>{w.own}</p>
            <span aria-hidden className="mx-auto my-2.5 block h-4 w-0.5 rounded-full bg-kz-gold" />
            <p lang="tr" className="text-2xl font-bold leading-none tracking-tight text-[#c20914]">{w.tr}</p>
            <p className="mt-2.5 text-[15px] leading-none text-ink/70">{w.say}</p>
          </li>
        ))}
      </ul>
      {band("-scale-y-100")}
    </div>
  );
}

/* ───────────── Prices and buyers ───────────── */

export interface PriceRow { t: string; d: string; art: ArtName; href: string; cells: { city: string; eur: number; main: boolean }[] }

/** Typical prices by layout, a bar for each city; `big` writes the price in the money of the page. */
export function PriceBars({ rows, big }: { rows: PriceRow[]; big: (eur: number) => string }) {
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
                  <span className="whitespace-nowrap tabular-nums"><b className="text-lg text-ink">≈ {big(c.eur)}</b> <span className="ms-1 text-sm text-ink/60">{money(c.eur)}</span></span>
                </p>
                <span aria-hidden className={`draw-x mt-1 block h-3.5 rounded-e-[4px] ${c.main ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(c.eur / max) * 100}%`, ...delay(80 + (k + i) * 90) }} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** Where the citizens of one country bought homes. */
export function Buyers({ total, places }: { total: number; places: readonly { city: string | null; name: string; n: number }[] }) {
  const max = places[0].n;
  return (
    <div className={`reveal ${box}`}>
      <ul className="grid gap-3.5">
        {places.map((p, i) => (
          <li key={p.name} className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[17rem_minmax(0,1fr)]">
            <span className="text-[15px] leading-snug text-ink sm:text-base">{p.city ? <Link href={listingPath({ city: p.city })} className={link}>{p.name}</Link> : p.name}</span>
            <span className="flex items-center gap-3">
              <span aria-hidden className={`draw-x h-6 shrink-0 rounded-e-[4px] ${i ? "bg-brand-200" : "bg-brand-500"}`} style={{ width: `${(p.n / max) * 74}%`, ...delay(100 + i * 80) }} />
              <span className="whitespace-nowrap tabular-nums text-ink"><b className="text-lg">{num(p.n)}</b> <span className="text-sm text-ink/60">{Math.round((p.n / total) * 100)}{tr("%", "%")}</span></span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────── Staying and taxes ───────────── */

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

/** `children`: a cell of its own in place of a second country. */
export function TaxSides({ sides, children }: { sides: { h: string; rows: [t: string, v: string, d: string][]; more?: ReactNode }[]; children?: ReactNode }) {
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
      {children}
    </div>
  );
}

/** Passport covers as issued today, from Wikimedia Commons (public domain). */
export function Cover({ of, className = "" }: { of: "turkey" | "kazakhstan"; className?: string }) {
  return <img src={`/img/passports/${of}.webp`} alt="" width={270} height={384} loading="lazy" decoding="async" className={`h-full w-auto rounded-r-[9px] shadow-md ${className}`} />;
}

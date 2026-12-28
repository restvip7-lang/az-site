import type { ReactNode } from "react";
import { AREA_POINTS, AREA_SHAPES, SEA, TRAMS, type AreaShape } from "@/lib/areas/map";

/** Municipalities, the bottom layer of the map. */
const BASE: AreaShape[] = ["dosemealti", "kepez", "aksu", "muratpasa", "serik", "konyaalti", "kemer"];

const PLANE = "M10 1.2c.7 0 1.2 1 1.2 2.3v3.6l7 4.2v1.9l-7-2.2v4l2 1.5v1.4L10 17l-3.2.9v-1.4l2-1.5v-4l-7 2.2v-1.9l7-4.2V3.5C8.8 2.2 9.3 1.200 10 1.200z";

/** A dot with a name next to it. */
export function MapPoint({ at, label, side = "right", size = 15 }: { at: [number, number]; label: string; side?: "left" | "right" | "below"; size?: number }) {
  const below = side === "below";
  const dx = below ? 0 : side === "right" ? size * 0.7 : -size * 0.7;
  return (
    <g pointerEvents="none">
      <circle cx={at[0]} cy={at[1]} r={size / 2.6} className="fill-brand-900 stroke-white" strokeWidth={size / 6} />
      <text x={at[0] + dx} y={at[1] + (below ? size * 1.5 : size / 3)} fontSize={size} textAnchor={below ? "middle" : side === "right" ? "start" : "end"} className="fill-brand-900 font-bold [paint-order:stroke] stroke-white/85" strokeWidth={size / 4} strokeLinejoin="round">{label}</text>
    </g>
  );
}

export function MapPlane({ size = 15 }: { size?: number }) {
  const [x, y] = AREA_POINTS.airport;
  const r = size * 0.85;
  return (
    <g pointerEvents="none" transform={`translate(${x} ${y})`}>
      <circle r={r} className="fill-brand-900 stroke-white" strokeWidth={size / 8} />
      <path d={PLANE} transform={`scale(${(r * 1.25) / 20}) translate(-10 -9.5)`} className="fill-white" />
    </g>
  );
}

/** Land, sea and municipalities, then districts (`children`), trams over them, and names and marks on top. */
export default function MapArt({ viewBox, title, tramWidth = 2.5, children, marks, className, slice = false }: { viewBox: string; title: string; tramWidth?: number; children?: ReactNode; marks?: ReactNode; className?: string; slice?: boolean }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={title} preserveAspectRatio={slice ? "xMidYMid slice" : "xMidYMid meet"} className={className}>
      <rect x="-200" y="-200" width="1400" height="1300" className="fill-[#e2e9ef]" />
      <path d={SEA} className="fill-[#c9e8f7]" />
      {BASE.map((k) => <path key={k} d={AREA_SHAPES[k]} className="fill-[#f7fafd] stroke-brand-200" strokeWidth="1.5" strokeLinejoin="round" />)}
      {children}
      {/* A light line under the dashes keeps a tram visible on a dark district. */}
      {TRAMS.map((d) => <path key={d} d={d} fill="none" className="stroke-white/65" strokeWidth={tramWidth * 1.9} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />)}
      {TRAMS.map((d) => <path key={d} d={d} fill="none" className="stroke-brand-900/55" strokeWidth={tramWidth} strokeDasharray={`${tramWidth * 2.4} ${tramWidth * 1.4}`} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />)}
      {marks}
    </svg>
  );
}

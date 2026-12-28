// Small flat pictures for the infographics of the residence permit and citizenship pages: homes, papers, people.
// One 48×48 grid and the brand colours; the residence card is green and the passport red, like the tags on the listings.
import type { ReactNode } from "react";

const L = "#d6e4f4";
const B = "#bdcee1";
const M = "#2e5a90";
const D = "#1f4472";
const S = "#3fb9e7";
const W = "#fff";
const G = "#15803d";
const R = "#d1293d";

const line = (d: string, stroke = M, w = 2.4) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const paper = (
  <>
    <path d="M11 7a3 3 0 0 1 3-3h15l9 9v28a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill={L} />
    <path d="M29 4l9 9h-7a2 2 0 0 1-2-2z" fill={B} />
  </>
);
const person = (x: number, y: number, k: number, fill: string) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill={fill}>
    <circle cx="0" cy="-7" r="5" />
    <path d="M-9 10c0-6 4-9.5 9-9.5s9 3.5 9 9.5z" />
  </g>
);
const tick = (x: number, y: number, fill = G) => (
  <>
    <circle cx={x} cy={y} r="8" fill={W} />
    <circle cx={x} cy={y} r="6.5" fill={fill} />
    {line(`M${x - 2.8} ${y + 0.2}l2 2 3.7-4.2`, W, 1.9)}
  </>
);
const crescent = (x: number, y: number, k = 1, fill = W) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill={fill}>
    <path d="M2.3-4.8a5.2 5.2 0 1 0 0 9.6 4.2 4.2 0 1 1 0-9.6z" />
    <path d="M5.4-2.5l.8 1.7 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.3 1.9-.2z" />
  </g>
);
const home = (x: number, y: number, k = 1, wall = L, roof = M) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-11 0h22v14a2 2 0 0 1-2 2H-9a2 2 0 0 1-2-2z" fill={wall} />
    <path d="M-14 1.5 0-11 14 1.5z" fill={roof} stroke={roof} strokeWidth="2" strokeLinejoin="round" />
    <rect x="-3" y="6" width="6" height="10" rx="1" fill={roof} />
  </g>
);

const ART = {
  /* Homes and plots */
  flat: (
    <>
      <rect x="10" y="5" width="28" height="39" rx="3" fill={L} />
      <path d="M10 8a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3v2H10z" fill={M} />
      {[14, 22, 30].map((y) => [15, 27].map((x) => <g key={`${x}${y}`}><rect x={x} y={y} width="6" height="4.5" rx="1" fill={S} /><rect x={x - 1} y={y + 4.5} width="8" height="1.6" rx=".8" fill={M} /></g>))}
      <rect x="21" y="37.5" width="6" height="6.5" rx="1" fill={M} />
    </>
  ),
  villa: (
    <>
      <path d="M8 24h24v18H8z" fill={L} />
      <path d="M4.5 25 20 11l15.5 14z" fill={M} stroke={M} strokeWidth="2" strokeLinejoin="round" />
      <rect x="12.5" y="29" width="6.5" height="6" rx="1" fill={S} />
      <rect x="22.5" y="30" width="6" height="12" rx="1" fill={M} />
      {line("M40 42V25", D, 2)}
      <path d="M40 25c-1-4-4-5-7-4 2 0 4 1.5 7 4zm0 0c1-4 3-5 6-4-2 0-3 1.5-6 4zm0 0c-3-2-7-1-8 2 2-1 5-2 8-2zm0 0c2-2 5-1 6 2-1-1-4-2-6-2z" fill={G} stroke={G} strokeWidth="1" strokeLinejoin="round" />
      <rect x="4" y="42" width="40" height="2.5" rx="1.2" fill={S} />
    </>
  ),
  plot: (
    <>
      <path d="M4 33 20 24l24 7-15 12z" fill={B} stroke={B} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 33.2 20.5 28l15 4.2-8 6.3z" fill={L} />
      {[[8, 32], [20, 25], [40, 31], [28, 41]].map(([x, y]) => <path key={x} d={`M${x} ${y}v-9`} stroke={M} strokeWidth="2.2" strokeLinecap="round" />)}
      {line("M8 25l12-7 20 6-12 10z", M, 1.4)}
    </>
  ),
  shop: (
    <>
      <path d="M9 22h30v20a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill={L} />
      <path d="M9 8h30l4 12H5z" fill={M} />
      <path d="M5 20a4.75 4.75 0 0 0 9.5 0 4.75 4.75 0 0 0 9.5 0 4.75 4.75 0 0 0 9.5 0 4.75 4.75 0 0 0 9.5 0z" fill={S} />
      <rect x="13" y="29" width="12" height="9" rx="1" fill={W} />
      <rect x="29" y="29" width="7" height="15" rx="1" fill={M} />
    </>
  ),
  office: (
    <>
      <rect x="9" y="7" width="26" height="18" rx="2.5" fill={M} />
      <rect x="12" y="10" width="20" height="12" rx="1" fill={L} />
      {line("M15.5 18.5l4-4 3.5 2.5 5-4.5", S, 2)}
      <path d="M20 25h4v5h-4z" fill={B} />
      <rect x="4" y="30" width="40" height="4" rx="1.5" fill={M} />
      {line("M9 34v9M39 34v9", M, 2.6)}
      <path d="M37 30v-6h5v6z" fill={S} />
    </>
  ),
  build: (
    <>
      <path d="M8 22h20v22H8z" fill={L} />
      {[26, 32, 38].map((y) => [11.5, 20.5].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="4.5" height="3.5" rx=".8" fill={y === 26 ? W : S} />))}
      {line("M38 44V6M22 10h22M38 6 28 10M38 6l6 4M26 10v6", M, 2.2)}
      <rect x="23" y="15.5" width="6" height="3.5" rx=".8" fill={S} />
      {line("M33 44h10", M, 2.6)}
    </>
  ),
  several: (
    <>
      {home(14.5, 17, 0.72)}
      {home(33.5, 27, 0.86, L, M)}
      <circle cx="14" cy="37" r="7" fill={S} />
      {line("M14 33.5v7M10.5 37h7", W, 2.2)}
    </>
  ),
  share: (
    <>
      <g transform="translate(-2.5 0)">
        <path d="M22 24H10v16a3 3 0 0 0 3 3h9z" fill={L} />
        <path d="M22 9 6.5 23.5H22z" fill={M} stroke={M} strokeWidth="2" strokeLinejoin="round" />
      </g>
      <g transform="translate(2.5 0)">
        <path d="M26 24h12v16a3 3 0 0 1-3 3h-9z" fill={W} stroke={B} strokeWidth="1.6" />
        <path d="M26 9l15.5 14.5H26z" fill={B} stroke={B} strokeWidth="2" strokeLinejoin="round" />
      </g>
      {line("M24 5v41", M, 1.6)}
    </>
  ),
  foreign: (
    <>
      {home(19, 21, 1.15)}
      <circle cx="35" cy="34" r="11" fill={W} />
      <circle cx="35" cy="34" r="9" fill={S} />
      {line("M26.5 34h17M35 25.5c-5.5 5-5.5 12 0 17M35 25.5c5.5 5 5.5 12 0 17", W, 1.5)}
    </>
  ),
  used: (
    <>
      {home(19, 21, 1.15)}
      <rect x="26" y="23" width="19" height="23" rx="3" fill={W} />
      <rect x="28" y="25" width="15" height="19" rx="2" fill={R} />
      {crescent(34.5, 32.5, 0.8)}
      <path d="M31.5 39.5h8" stroke={W} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  /* Papers */
  deed: (
    <>
      {paper}
      {home(24.5, 21, 0.62, W, M)}
      {line("M16 36h10M16 39.8h7", B, 2)}
      <circle cx="32.5" cy="37" r="5.5" fill={S} />
      {line("M30.3 37.1l1.6 1.6 2.9-3.3", W, 1.7)}
    </>
  ),
  card: (
    <>
      <rect x="4" y="11" width="40" height="27" rx="4" fill={G} />
      <rect x="4" y="16" width="40" height="22" rx="4" fill="#d9efe1" />
      <path d="M4 16h40v4H4z" fill={G} />
      <rect x="8.5" y="23.5" width="10" height="11" rx="1.5" fill={W} />
      {person(13.5, 31, 0.36, G)}
      {line("M23 26h16M23 30.2h12M23 34.4h8", G, 1.9)}
    </>
  ),
  passport: (
    <>
      <rect x="10" y="4" width="29" height="40" rx="4" fill="#a81c2e" />
      <rect x="9" y="4" width="28" height="40" rx="4" fill={R} />
      {crescent(22.5, 20, 1.45)}
      <path d="M17 34h12M19 38h8" stroke={W} strokeWidth="1.9" strokeLinecap="round" />
      <path d="M16 9.5h14" stroke={W} strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  abroad: (
    <>
      <rect x="9" y="4" width="29" height="40" rx="4" fill={M} />
      <circle cx="23.5" cy="21" r="8" fill="none" stroke={W} strokeWidth="1.7" />
      {line("M15.5 21h16M23.5 13c-5 4.5-5 11.5 0 16M23.5 13c5 4.5 5 11.5 0 16", W, 1.4)}
      <path d="M17 36h13" stroke={S} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  form: (
    <>
      <rect x="5" y="8" width="38" height="26" rx="3" fill={M} />
      <rect x="8.5" y="11.5" width="31" height="19" rx="1" fill={W} />
      {line("M12.5 16.5h12M12.5 21h9M12.5 25.5h11", B, 2)}
      <rect x="28" y="15" width="8" height="8" rx="1.5" fill={S} />
      <path d="M18 34h12l2 7H16z" fill={B} />
      <rect x="13" y="40" width="22" height="3" rx="1.5" fill={M} />
    </>
  ),
  photo: (
    <>
      <rect x="15" y="5" width="25" height="31" rx="3" fill={B} />
      <rect x="9" y="11" width="26" height="33" rx="3" fill={M} />
      <rect x="11.5" y="13.5" width="21" height="28" rx="1.5" fill={W} />
      {person(22, 31.5, 0.98, S)}
    </>
  ),
  insurance: (
    <>
      <path d="M24 4l16 6v13c0 10-6.5 17-16 21C14.5 40 8 33 8 23V10z" fill={M} />
      <path d="M24 8.5l12 4.5v10.5c0 7.7-4.7 12.7-12 16z" fill={D} opacity=".35" />
      {line("M24 16v14M17 23h14", W, 4.4)}
    </>
  ),
  receipt: (
    <>
      <path d="M11 5h26v38l-4.3-3-4.4 3-4.3-3-4.3 3-4.4-3L11 43z" fill={L} />
      {line("M17 13h14M17 19h14", B, 2.2)}
      <circle cx="24" cy="30" r="6.5" fill={S} />
      {line("M22.5 34v-7.5M20.5 30.3l5-2M20.5 32.6l5-2M22.5 34c2.5 0 4-1.2 4.2-3", W, 1.4)}
    </>
  ),
  family: (
    <>
      {person(15, 27, 1.05, M)}
      {person(33.5, 28, 0.98, S)}
      <circle cx="24.5" cy="28.5" r="6.4" fill={W} />
      <path d="M14.5 45c0-7 4-10.6 10-10.6S34.5 38 34.5 45z" fill={W} />
      {person(24.5, 36.5, 0.74, D)}
    </>
  ),
  clean: (
    <>
      {paper}
      {line("M16 14h9M16 19.5h15M16 25h15", M, 2)}
      {tick(32.5, 35.5)}
    </>
  ),
  valuation: (
    <>
      {home(17, 18, 0.95)}
      <rect x="25" y="19" width="20" height="26" rx="3.5" fill={W} />
      <rect x="27" y="21" width="16" height="22" rx="2.5" fill={M} />
      <rect x="29.5" y="23.5" width="11" height="5" rx="1" fill={L} />
      {[32, 36, 40].map((y) => [31, 35, 39].map((x) => <circle key={`${x}${y}`} cx={x} cy={y - 0.3} r="1.2" fill={x === 39 && y === 40 ? S : W} />))}
    </>
  ),
  certificate: (
    <>
      <rect x="5" y="8" width="38" height="27" rx="3" fill={L} />
      {line("M11 15h18M11 21h13M11 27h9", M, 2)}
      <path d="M30 33l-2.5 11 5.5-3 5.5 3L36 33z" fill={M} />
      <circle cx="33" cy="28.5" r="7.5" fill={S} />
      {line("M29.9 28.7l2.2 2.2 4-4.5", W, 2)}
    </>
  ),
  study: (
    <>
      <path d="M12 22v11c0 3.5 6 6 12 6s12-2.5 12-6V22z" fill={S} />
      <path d="M24 8 45 18.5 24 29 3 18.5z" fill={M} stroke={M} strokeWidth="2" strokeLinejoin="round" />
      {line("M41 20.5V34", D, 2.2)}
      <circle cx="41" cy="36" r="2.6" fill={D} />
    </>
  ),
  work: (
    <>
      {line("M17 14v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4", M, 3)}
      <rect x="4" y="13" width="40" height="29" rx="4" fill={L} />
      <path d="M4 17a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v7c-6 3-13 4.5-20 4.5S10 27 4 24z" fill={M} />
      <rect x="20.5" y="25" width="7" height="7" rx="1.5" fill={S} />
    </>
  ),
  /* Actions */
  talk: (
    <>
      <path d="M5 11a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H16l-7 6v-6a4 4 0 0 1-4-4z" fill={M} />
      {line("M11.5 14h15M11.5 19h9", W, 2.2)}
      <path d="M43 23a4 4 0 0 0-4-4h-3v5a5 5 0 0 1-5 5H18v3a4 4 0 0 0 4 4h11l6 6v-6a4 4 0 0 0 4-4z" fill={S} />
    </>
  ),
  check: (
    <>
      {home(20, 20, 1.1)}
      <circle cx="31" cy="30" r="10" fill={W} />
      {line("M37 36l7 7", D, 4)}
      <circle cx="31" cy="30" r="7.5" fill={W} stroke={S} strokeWidth="3" />
      {line("M27.8 30.2l2.3 2.3 4-4.6", M, 2)}
    </>
  ),
  key: (
    <>
      <circle cx="16" cy="17" r="11" fill={M} />
      <circle cx="16" cy="17" r="4.5" fill={W} />
      {line("M23.5 24.5 41 42M33.5 34.5l5-5M38.5 39.5l4-4", M, 4)}
      <circle cx="16" cy="17" r="8" fill="none" stroke={S} strokeWidth="1.8" />
    </>
  ),
  bank: (
    <>
      <path d="M24 5 44 16v4H4v-4z" fill={M} />
      <circle cx="24" cy="14.5" r="2.6" fill={S} />
      {[8.5, 17.5, 26, 35].map((x) => <rect key={x} x={x} y="22" width="4.5" height="14" rx="1" fill={B} />)}
      <rect x="6" y="36" width="36" height="3.5" rx="1" fill={M} />
      <rect x="4" y="40.5" width="40" height="3.5" rx="1" fill={M} />
    </>
  ),
  exchange: (
    <>
      <rect x="4" y="9" width="28" height="17" rx="3" fill={M} />
      <circle cx="18" cy="17.5" r="5" fill={L} />
      {line("M19.8 15.7c-.5-.7-3.3-.9-3.3.7 0 1.5 3.3.8 3.3 2.4 0 1.5-2.9 1.4-3.6.5M18 14.3v6.5", M, 1.1)}
      <rect x="16" y="23" width="28" height="17" rx="3" fill={W} />
      <rect x="17.5" y="24.5" width="26.5" height="15.5" rx="2.5" fill={S} />
      <circle cx="30.8" cy="32.3" r="5" fill={W} />
      {line("M29.7 35.3v-6M28.2 32.2l3.6-1.4M28.2 34l3.6-1.4M29.7 35.3c1.9 0 3-.9 3.2-2.3", M, 1.1)}
      {line("M36 13c4 0 6 2 6 6M39.5 17l2.5 2.5 2.5-2.5M12 37c-4 0-6-2-6-6M8.5 33 6 30.5 3.5 33", D, 1.9)}
    </>
  ),
  bonds: (
    <>
      <rect x="6" y="6" width="28" height="19" rx="3" fill={B} />
      <rect x="10" y="11" width="30" height="20" rx="3" fill={M} />
      {line("M15 25.5l5.5-5.5 4.5 3.5 8-7.5M28.5 16H33v4.5", W, 2.2)}
      <ellipse cx="34" cy="41" rx="9" ry="3.5" fill={S} />
      <path d="M25 36.5V41a9 3.5 0 0 0 18 0v-4.5z" fill={S} />
      <ellipse cx="34" cy="36.5" rx="9" ry="3.5" fill="#8fd6f2" />
    </>
  ),
  visit: (
    <>
      <rect x="6" y="17" width="36" height="27" rx="2.5" fill={L} />
      <path d="M24 4 44 15v4H4v-4z" fill={M} />
      {crescent(23.3, 12.5, 0.62)}
      <rect x="10" y="23" width="6" height="7" rx="1" fill={S} />
      <rect x="32" y="23" width="6" height="7" rx="1" fill={S} />
      <path d="M19 44V29a5 5 0 0 1 10 0v15z" fill={M} />
    </>
  ),
  renew: (
    <>
      <rect x="11" y="16" width="26" height="17" rx="2.8" fill={G} />
      <path d="M11 21h26v9.2a2.8 2.8 0 0 1-2.8 2.8H13.8a2.8 2.8 0 0 1-2.8-2.8z" fill="#d9efe1" />
      {line("M20.5 25h12M20.5 29h8", G, 1.7)}
      <circle cx="15.8" cy="27" r="2" fill={G} />
      {line("M7.5 17A18 18 0 0 1 39 13.5M40.5 6.5V14H33M40.5 31A18 18 0 0 1 9 34.5M7.5 41.5V34H15", S, 2.8)}
    </>
  ),
  post: (
    <>
      <rect x="4" y="12" width="40" height="28" rx="3.5" fill={L} />
      <rect x="13" y="5" width="24" height="17" rx="2.5" fill={G} />
      <path d="M13 10h24v12H13z" fill="#d9efe1" />
      {line("M22.5 14h11M22.5 18h7", G, 1.7)}
      <circle cx="17.8" cy="15.5" r="2" fill={G} />
      <path d="M4 17l20 13 20-13v19.5a3.5 3.5 0 0 1-3.5 3.5h-33A3.5 3.5 0 0 1 4 36.5z" fill={M} />
    </>
  ),
  lock: (
    <>
      {line("M15.5 22v-6.5a8.5 8.5 0 0 1 17 0V22", M, 4)}
      <rect x="9" y="21" width="30" height="23" rx="4.5" fill={M} />
      <circle cx="24" cy="31" r="3.2" fill={W} />
      {line("M24 32v5", W, 2.6)}
    </>
  ),
  sold: (
    <>
      {home(20, 20, 1.15)}
      <circle cx="34.5" cy="33.5" r="11" fill={W} />
      <circle cx="34.5" cy="33.5" r="9" fill={S} />
      {line("M37.6 30.4c-.9-1.3-5.9-1.6-5.9 1 0 2.5 6 1.3 6 4 0 2.5-5.3 2.4-6.5.8M34.5 28v11", W, 1.8)}
    </>
  ),
} satisfies Record<string, ReactNode>;

export type ArtName = keyof typeof ART;

export function Art({ name, size = 48, className = "" }: { name: ArtName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden>
      {ART[name]}
    </svg>
  );
}

/** A person for the owners of a deed, drawn on its own small grid. */
export function PersonArt({ child = false, className = "" }: { child?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className={`shrink-0 ${className}`} aria-hidden>
      <g fill={child ? S : M}>
        <circle cx="12" cy={child ? 9.5 : 7.5} r={child ? 3.6 : 4.3} />
        <path d={child ? "M5.5 21c0-4.5 2.8-6.5 6.5-6.5s6.5 2 6.5 6.5z" : "M4 21.5c0-5.5 3.4-8 8-8s8 2.5 8 8z"} />
      </g>
    </svg>
  );
}

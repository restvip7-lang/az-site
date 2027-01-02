import { Fragment, type ReactNode } from "react";

/**
 * Section heading as on azpo.ru: a centred semibold title with a one-line subtitle under it.
 * `n`, `kicker` and `align` are accepted for older call sites; the kicker is kept for screen readers only.
 */
export function SectionHead({
  kicker,
  title,
  sub,
  light = false,
  action,
}: {
  n?: string;
  kicker?: string;
  title: ReactNode;
  sub?: ReactNode;
  light?: boolean;
  align?: "left" | "right";
  action?: ReactNode;
}) {
  return (
    <div className="reveal mb-7 sm:mb-10">
      <h2 className={`sec-title ${light ? "!text-white" : ""}`}>
        {kicker && <span className="sr-only">{kicker}: </span>}
        {title}
      </h2>
      {sub && <p className={`sec-sub mx-auto max-w-2xl ${light ? "!text-white/85" : ""}`}>{sub}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Words between asterisks are set in the accent colour: mark("Похожие *объекты*"). */
export const mark = (text: string, accent = "slant"): ReactNode =>
  text.split("*").map((t, i) => (i % 2 ? <span key={i} className={accent}>{t}</span> : <Fragment key={i}>{t}</Fragment>));

/** Circle with an arrow, the button shape azpo.ru puts on every card. */
export function ArrowDot({ className = "", size = 16, dir = "right" }: { className?: string; size?: number; dir?: "right" | "left" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={`rtl:-scale-x-100 ${className}`} aria-hidden>
      <path d={dir === "right" ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
    </svg>
  );
}

/** Two slanted parallelograms in the proportions of the AZPO mark, used as a large decorative watermark. */
export function MarkShapes({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden>
      <defs>
        <linearGradient id={light ? "mk-l" : "mk-d"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light ? "#ffffff" : "#bdcee1"} stopOpacity={light ? 0.35 : 1} />
          <stop offset="1" stopColor={light ? "#ffffff" : "#edf4fc"} stopOpacity={light ? 0.05 : 1} />
        </linearGradient>
      </defs>
      <path d="M150 20 Q160 0 182 0 H262 Q280 0 272 18 L150 282 Q142 300 120 300 H40 Q22 300 30 282 Z" fill={light ? "rgba(255,255,255,0.14)" : "#2e5a90"} />
      <path d="M250 150 H330 Q348 150 356 166 L400 282 Q406 300 386 300 H306 Q290 300 284 284 L240 166 Q234 150 250 150 Z" fill={`url(#${light ? "mk-l" : "mk-d"})`} />
    </svg>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 12.5 10 17 19 7" />
    </svg>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={`rtl:-scale-x-100 ${className}`} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

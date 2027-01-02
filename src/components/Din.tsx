import localFont from "next/font/local";
import type { ReactNode } from "react";

// The lettering of German road signs (DINish, SIL Open Font License), cut down to German, Turkish and Russian letters.
const din = localFont({ src: "../fonts/Dinish-Bold.woff2", weight: "700", variable: "--font-din", display: "swap", preload: false, adjustFontFallback: false });

/** Words as on a German road sign. */
export default function Din({ className = "", children }: { className?: string; children: ReactNode }) {
  return <span className={`${din.variable} font-bold [font-family:var(--font-din),var(--font-lato),sans-serif] ${className}`}>{children}</span>;
}

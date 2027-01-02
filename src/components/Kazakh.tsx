import localFont from "next/font/local";
import type { ReactNode } from "react";

// The site's Lato is cut down to Russian letters; the letters only Kazakh has come from a file of their own (1 KB).
const letters = localFont({
  src: "../fonts/Lato-Bold-Kazakh.woff2",
  weight: "700",
  variable: "--font-kazakh",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0492-0493, U+049A-049B, U+04A2-04A3, U+04AE-04B1, U+04BA-04BB, U+04D8-04D9, U+04E8-04E9" }],
});

/** Words in Kazakh, in bold. */
export default function Kazakh({ className = "", children }: { className?: string; children: ReactNode }) {
  return <span lang="kk" className={`${letters.variable} font-bold [font-family:var(--font-kazakh),var(--font-lato),sans-serif] ${className}`}>{children}</span>;
}

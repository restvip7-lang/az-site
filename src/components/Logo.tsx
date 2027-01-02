import Link from "next/link";
import type { Lang } from "@/lib/lang";
import { ESTATE, ESTATE_TRANSFORM, MARK_BAR, MARK_BASE, WORD } from "@/lib/logo-paths";
import { trIn } from "@/lib/lang";

/** The AZPO sign alone: a blue slanted bar and a sky-blue base. */
export function LogoMark({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="60 64 1306 866" aria-hidden className={`aspect-[1306/866] shrink-0 ${className}`}>
      <path d={MARK_BAR} className={light ? "fill-white" : "fill-brand-500"} />
      <path d={MARK_BASE} className="fill-sky" />
    </svg>
  );
}

/** The AZPO Estate logo from the brand book: the sign, "AZPO" and "ESTATE" in blue (white on dark backgrounds). */
export function LogoFull({ light = false, className = "" }: { light?: boolean; className?: string }) {
  const word = light ? "fill-white" : "fill-brand-500";
  return (
    <svg viewBox="60 58 3478 875" aria-hidden className={`aspect-[3478/875] shrink-0 ${className}`}>
      <path d={MARK_BAR} className={word} />
      <path d={MARK_BASE} className="fill-sky" />
      {WORD.map(([v, kind]) => (kind === "d" ? <path key={v} d={v} className={word} /> : <polygon key={v} points={v} className={word} />))}
      <g transform={ESTATE_TRANSFORM}>
        {ESTATE.map((d) => <path key={d} d={d} className={word} />)}
      </g>
    </svg>
  );
}

export default function Logo({ light = false, lang = "ru" }: { light?: boolean; lang?: Lang }) {
  return (
    <Link href={`/${lang}/`} className="flex select-none items-center" aria-label={trIn(lang, "AZPO Estate — на главную", "AZPO Estate home")}>
      <LogoFull light={light} className="h-[30px] lg:h-[36px]" />
    </Link>
  );
}

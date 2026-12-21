import Link from "next/link";
import type { Lang } from "@/lib/lang";

/** The AZPO mark as a vector (the same paths as the OG image), so it stays sharp at any size. */
export function LogoMark({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="620 0 416 313" aria-hidden className={`aspect-[416/313] shrink-0 ${className}`}>
      <path d="M729.982 311.172H620.775L731.576 56.6307C746.451 22.4607 776.668 0.908203 809.701 0.908203H905.411L788.533 269.41C777.385 295.019 754.739 311.172 729.982 311.172Z" className={light ? "fill-white" : "fill-brand-500"} />
      <path d="M914.244 312.011H1035.63L986.733 195.341C981.516 183.795 971.21 176.562 959.978 176.562H829.469L874.907 283.607C882.289 300.998 897.541 312.011 914.244 312.011Z" className="fill-sky" />
    </svg>
  );
}

/** AZPO Estate logo: the mark leads, with "AZPO" and a small spaced-out "ESTATE" beside it. */
export default function Logo({ light = false, lang = "ru" }: { light?: boolean; lang?: Lang }) {
  return (
    <Link href={`/${lang}/`} className="flex items-center gap-2.5 select-none" aria-label={lang === "en" ? "AZPO Estate home" : "AZPO Estate — на главную"}>
      <LogoMark light={light} className="h-[34px] lg:h-10" />
      <span className="flex flex-col">
        <span className={`text-[18px] font-bold leading-none tracking-[0.02em] lg:text-[21px] ${light ? "text-white" : "text-brand-500"}`}>AZPO</span>
        <span className="mt-[3px] text-[8.5px] font-bold uppercase leading-none tracking-[0.36em] text-sky lg:mt-1 lg:text-[10px] lg:tracking-[0.37em]">Estate</span>
      </span>
    </Link>
  );
}

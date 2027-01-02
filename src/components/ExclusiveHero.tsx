import Link from "next/link";
import type { Property } from "@/lib/api";
import type { Landing } from "@/lib/landings";
import { tr } from "@/lib/lang";
import { cardPath, roomsLabel } from "@/lib/paths";
import Price from "./Price";
import { ShareButton } from "./object-parts";

/** Header of the exclusives page: why only AZPO has them, and one live price comparison from the catalogue. */
export default function ExclusiveHero({ l, best, complex, market }: { l: Landing; best?: Property; complex?: string | null; market?: number[] }) {
  const m = [...(market ?? [])].sort((a, b) => a - b);
  const mid = m.length ? (m[Math.floor((m.length - 1) / 2)] + m[Math.ceil((m.length - 1) / 2)]) / 2 : 0;
  const bars = best && m.length
    ? [[tr("Наша цена", "Our price"), best.price!, true], [tr("Самая доступная из похожих", "Cheapest similar listing"), m[0], false], [tr("Середина рынка", "Market median"), mid, false]] as [string, number, boolean][]
    : [];
  const max = Math.max(...bars.map((b) => b[1]), 1);
  return (
    <section aria-labelledby="terms-h" className="mb-8 grid gap-6 rounded-[30px] bg-brand-900 p-5 text-white sm:p-8 lg:grid-cols-[1fr_400px] lg:gap-12">
      <div className="flex flex-col">
        <h2 id="terms-h" className="text-balance text-2xl font-bold tracking-tight sm:text-[32px] sm:leading-tight">{l.title}</h2>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8 sm:gap-y-4">
          {l.facts.map(([k, v]) => (
            <div key={k} className="border-s-2 border-sky ps-3 sm:ps-4">
              <dt className="text-[15px] font-bold leading-snug sm:text-base">{k}</dt>
              <dd className="mt-0.5 hidden text-pretty sm:block text-[14px] leading-snug text-white/75">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-6">
          <a href="#request" className="btn shrink-0 bg-white !px-5 !py-3 text-sm !text-brand-500"><span>{tr("Получать новые", "Get new ones")}<span className="hidden sm:inline"> {tr("первыми", "first")}</span></span></a>
          <span className="text-ink"><ShareButton title={tr("Эксклюзивные объекты AZPO", "AZPO exclusives")} /></span>
        </div>
      </div>
      {best && bars.length > 0 ? (
        <Link href={cardPath(best)} className="group block rounded-[24px] bg-white p-5 text-ink sm:p-6">
          <p className="text-[15px] font-bold leading-snug">{tr(`Пример: ${roomsLabel(best)}, ${complex}`, `Example: ${roomsLabel(best)}, ${complex}`, { fa: `نمونه: ${roomsLabel(best)}، ${complex}`, de: `Beispiel: ${roomsLabel(best)}, ${complex}` })}</p>
          <div className="mt-4 grid gap-3.5">
            {bars.map(([label, v, own]) => (
              <div key={label}>
                <p className="flex items-baseline justify-between gap-3"><span className="text-[13px] text-slate-600">{label}</span><span className={`tabular-nums ${own ? "text-xl font-bold text-brand-500" : "font-bold text-ink/80"}`}><Price value={v} currency={best.currency} /></span></p>
                <span aria-hidden className={`mt-1 block h-2 rounded-e-[4px] ${own ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(v / max) * 100}%` }} />
              </div>
            ))}
          </div>
          <p className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 text-[15px] font-bold text-permit">
            <span>{tr("Выгода от ", "You save from ")}<Price value={best.saving!} currency={best.currency} /></span>
            <span className="text-sm text-brand-500 underline decoration-brand-500/30 underline-offset-4 group-hover:decoration-brand-500">{tr("Все цены", "All prices")}</span>
          </p>
        </Link>
      ) : (
        <div className="rounded-[24px] bg-white p-5 text-ink sm:p-6">
          <p className="text-[15px] font-bold leading-snug">{tr("Как мы показываем выгоду", "How we show what you save")}</p>
          <div className="mt-4 grid gap-3.5">
            {([[tr("Наша цена", "Our price"), 72], [tr("Объявление 1 в том же комплексе", "Listing 1 in the same complex"), 84], [tr("Объявление 2", "Listing 2"), 91], [tr("Объявление 3", "Listing 3"), 100]] as [string, number][]).map(([label, w], i) => (
              <div key={label}>
                <p className={`text-[13px] ${i ? "text-slate-600" : "font-bold text-brand-500"}`}>{label}</p>
                <span aria-hidden className={`mt-1 block h-2 rounded-e-[4px] ${i ? "bg-brand-200" : "bg-brand-500"}`} style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
          <p className="mt-5 text-pretty border-t border-line pt-4 text-[13px] leading-snug text-slate-600">{tr("Это схема. Настоящие цены из открытых объявлений и дата проверки стоят на странице каждого объекта, где есть с чем сравнить.", "This is a diagram. Real prices from public listings, with the date of the check, are on the page of every property that has something to compare with.")}</p>
        </div>
      )}
    </section>
  );
}

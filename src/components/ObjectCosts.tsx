import Link from "next/link";
import { COST_NAMES } from "@/lib/guide/cost-names";
import { purchaseCosts, roundEstimate, upkeep } from "@/lib/guide/costs";
import { tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import AskButton from "./AskButton";
import Price from "./Price";

/**
 * What this very object costs to buy and to keep: the price with the paperwork on top, then the monthly fee and the
 * yearly payments. The same amounts as in the buyer's guide, counted for the price and the area of the object.
 */
export default function ObjectCosts({ id, title, price, listed, area, isNew, from, aidat, tryPerEur, alanya, className }: {
  id: number;
  /** The name of the object, for the request. */
  title: string;
  /** Euros. */
  price: number;
  /** The price as it is listed. */
  listed: { value: number; currency: "USD" | "EUR" };
  area: number;
  isNew: boolean;
  /** A complex: the price is the lowest one. */
  from: boolean;
  aidat: number | null;
  tryPerEur: number;
  alanya: boolean;
  className: string;
}) {
  const buy = purchaseCosts({ price, area, isNew, wholeFee: true, remote: false, citizenship: false }, tryPerEur);
  const keep = upkeep({ area, aidat }, tryPerEur);
  const deed = buy.rows.find((r) => r.key === "deed")!.max;
  const whole = price + buy.max;
  const part = (v: number) => `${Math.max(1.5, (v / whole) * 100)}%`;
  /** Totals to a hundred: the parts under them must add up. */
  const total = (v: number) => Math.round(v / 100) * 100;
  const range = (a: number, b: number) => <Price value={roundEstimate(a)} to={roundEstimate(b)} currency="EUR" />;
  const link = "font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4";
  return (
    <section id="costs" aria-labelledby="costs-h" className={className}>
      <h2 id="costs-h" className="text-xl font-bold text-ink">{tr("Расходы при покупке", "Costs of buying")}</h2>
      <p className="mt-1 text-pretty text-[15px] text-slate-600">{tr("Оплачиваются дополнительно к цене объекта: сбор за ТАПУ, кадастр, переводчик, страховка, подключение воды и света.", "Paid on top of the price of the property: the title deed fee, the land registry, an interpreter, insurance, water and electricity.")}{" "}{from ? tr("Расчёт для самой доступной квартиры комплекса.", "Counted for the least expensive home of the complex.") : tr("Расчёт по цене и площади этого объекта.", "Counted for the price and the area of this property.")}</p>

      <div className="mt-5 grid gap-3 grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-[24px] bg-brand-900 p-5 text-white sm:p-6">
          <p className="text-sm text-white/75">{tr("Всего: цена и дополнительные расходы", "In total: the price and the additional costs")}</p>
          <p className="mt-1 text-[1.6rem] font-bold leading-tight tracking-tight tabular-nums sm:text-[1.9rem]"><Price value={total(price + buy.min)} to={total(whole)} currency="EUR" /></p>
          <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            <span className="flex-1 bg-white/90" />
            <span className="bg-sky" style={{ width: part(deed) }} />
            <span className="bg-[#f0b83f]" style={{ width: part(buy.max - deed) }} />
          </div>
          <dl className="mt-3 grid gap-2 text-[15px]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/90" aria-hidden />{tr("Цена", "Price")}</dt>
              <dd className="font-bold tabular-nums"><Price value={listed.value} currency={listed.currency} /></dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky" aria-hidden />{tr("Сбор за ТАПУ, 4%", "Title deed fee, 4%")}</dt>
              <dd className="whitespace-nowrap font-bold tabular-nums">{range(deed, deed)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f0b83f]" aria-hidden />{tr("Остальное оформление", "Other paperwork")}</dt>
              <dd className="whitespace-nowrap font-bold tabular-nums">{range(buy.min - deed, buy.max - deed)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[24px] bg-sand p-5 sm:p-6">
          <p className="text-sm text-slate-600">{keep.known ? tr("После покупки: айдат этого дома, в месяц", "After buying: the fee of this building, a month") : tr("После покупки: айдат, в месяц", "After buying: the building's fee (aidat), a month")}</p>
          <p className="mt-1 text-[1.6rem] font-bold leading-tight tracking-tight tabular-nums text-brand-500 sm:text-[1.9rem]">{range(keep.aidat.min, keep.aidat.max)}</p>
          {!keep.known && <p className="mt-1 text-[13px] leading-snug text-slate-600">{alanya ? tr("Обычно в комплексах Алании. Точную сумму дома скажет эксперт.", "Usual in the complexes of Alanya. The expert will tell the exact fee of this building.") : tr("Ориентир по комплексам Алании. Точную сумму дома скажет эксперт.", "A guide from the complexes of Alanya. The expert will tell the exact fee of this building.")}</p>}
          <dl className="mt-3 grid gap-2 text-[15px]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-ink/80">{tr("Страховка DASK, в год", "DASK insurance, a year")}</dt>
              <dd className="whitespace-nowrap font-bold tabular-nums text-ink">{range(keep.dask.min, keep.dask.max)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="shrink-0 text-ink/80">{tr("Налог, в год", "Tax, a year")}</dt>
              <dd className="text-end font-bold text-ink">{tr("0,2% от кадастровой стоимости", "0.2% of the tax value")}</dd>
            </div>
          </dl>
        </div>
      </div>

      <details className="group mt-4">
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full bg-sand px-5 py-2 text-sm font-bold text-brand-500 ring-1 ring-brand-500/15 transition-colors hover:bg-brand-100 [&::-webkit-details-marker]:hidden">
          {tr("Из чего складываются дополнительные расходы", "What the additional costs consist of")}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className="shrink-0 transition-transform group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
        <div className="mt-3">
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {buy.rows.map((r) => (
              <div key={r.key} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                <dt className="min-w-0">
                  <span className="block text-[15px] font-bold leading-snug text-ink">{tr(...COST_NAMES[r.key].name)}</span>
                  <span className="block text-[13px] leading-snug text-slate-600">{r.key === "deed" ? `4${tr("%", "%")} ` : ""}{tr(...COST_NAMES[r.key].note)}</span>
                </dt>
                <dd className="shrink-0 whitespace-nowrap text-[15px] font-bold tabular-nums text-ink">{range(r.min, r.max)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-pretty text-[13px] leading-snug text-slate-600">{tr("Сбор за ТАПУ посчитан целиком: по закону половину платит продавец, но на практике часто всё платит покупатель. Комиссия агентства, НДС и мебель сюда не входят.", "The deed fee is counted in full: by law the seller pays half, but in practice the buyer often pays it all. The agent's commission, VAT and furniture are not included.")}</p>
        </div>
      </details>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
        <AskButton
          className="btn btn-primary max-sm:w-full"
          title={tr("Пришлём точный расчёт расходов по этому объекту", "We will send you the exact costs for this property")}
          text={tr("Оставьте телефон: эксперт уточнит сбор за ТАПУ, оформление, айдат дома и налог.", "Leave your phone: the expert will check the title deed fee, the paperwork, the building's fee and the tax.")}
          context={tr(`расчёт расходов на покупку, объект ID ${id} (${title})`, `costs of buying, property ID ${id} (${title})`, { fa: `هزینه‌های خرید، ملک ID ${id} (${title})`, de: `Kaufnebenkosten, Immobilie ID ${id} (${title})` })}
        >
          {tr("Рассчитать доп. расходы", "Calculate additional costs")}
        </AskButton>
        <Link href={R.guidePage("costs")} className={link}>{tr("Калькулятор расходов", "Cost calculator")}</Link>
        <Link href={R.guidePage("aidat")} className={link}>{tr("Что такое айдат", "What aidat is")}</Link>
      </div>
    </section>
  );
}

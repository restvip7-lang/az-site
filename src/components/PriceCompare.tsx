import type { Property } from "@/lib/api";
import { formatPrice, plural } from "@/lib/format";
import { tr, dayLocale } from "@/lib/lang";
import { roomsLabel } from "@/lib/paths";
import Price from "./Price";
import type { Details } from "./ObjectPage";

const Star = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="#c9a227" className="shrink-0" aria-hidden><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8Z" /></svg>;

/**
 * "Что даёт эксклюзив": what the buyer gets, and the prices of similar flats in the same complex next to ours.
 * Other listings are anonymous: Turkish rules on comparative advertising forbid naming the competitor.
 */
export default function PriceCompare({ p, d, floor, sea, full }: { p: Property; d: Details; floor: string | null; sea: boolean; full: boolean }) {
  const rows = [
    { own: true, area: p.area ?? 0, floor: floor ? Number(floor) : null, furnished: !!p.furnished, sea, price: p.price! },
    ...[...d.market].sort((a, b) => a.price - b.price).map((m) => ({ own: false, ...m })),
  ];
  const max = Math.max(...rows.map((r) => r.price));
  const n = d.market.length;
  const layout = roomsLabel(p);
  const date = d.marketAt && new Date(d.marketAt).toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric" }).replace(/ г\.$/, "");
  const facts = (r: (typeof rows)[number]) => [
    `${r.area} ${tr("м²", "m²")}`,
    r.floor ? tr(`${r.floor} этаж`, `floor ${r.floor}`, { fa: `طبقهٔ ${r.floor}`, de: `${r.floor}. Etage` }) : null,
    r.furnished ? tr("с мебелью", "furnished") : tr("без мебели", "unfurnished"),
    r.sea ? tr("вид на море", "sea view") : null,
  ].filter(Boolean);
  const points = p.exclusive === "own"
    ? [tr("Продаёт сама AZPO: объект принадлежит компании", "Sold by AZPO itself: the company owns it"), tr("ТАПУ и долги проверены при покупке", "Title deed and debts were checked when we bought it"), tr("Цену обсуждаете сразу с продавцом", "You discuss the price with the seller")]
    : [tr("Продаёт только AZPO по договору с собственником", "Sold only by AZPO under a contract with the owner"), tr("Цену и торг решаем с собственником напрямую", "Price is settled with the owner directly"), tr("ТАПУ и долги проверяем до задатка", "Title deed and debts checked before you pay")];
  return (
    <section id="compare" aria-labelledby="compare-h" className="scroll-mt-36 overflow-hidden rounded-[30px] bg-white">
      <div className="bg-brand-900 p-6 text-white sm:p-8">
        <p className="flex items-center gap-1.5 text-sm font-bold text-white/85"><Star />{tr("Эксклюзив AZPO", "AZPO exclusive")}</p>
        <h2 id="compare-h" className="mt-2 text-balance text-2xl font-bold tracking-tight sm:text-[28px]">
          {full
            ? <>{tr("Минимум на ", "At least ")}<Price value={p.saving!} currency={p.currency} />{tr(` дешевле похожих ${layout} в ${d.complex ?? "этом районе"}`, ` below similar ${layout} homes in ${d.complex ?? "this area"}`, { fa: ` ارزان‌تر از املاک مشابه ${layout} در ${d.complex ?? "این محله"}`, de: ` günstiger als ähnliche Wohnungen ${layout} in ${d.complex ?? "diesem Stadtteil"}` })}</>
            : tr("Этот объект есть только у нас", "Only we have this property")}
        </h2>
        <ul className="mt-4 grid gap-2 text-[14px] leading-snug text-white/85 sm:grid-cols-3 sm:gap-5">
          {points.map((x) => (
            <li key={x} className="flex gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-sky" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{x}
            </li>
          ))}
        </ul>
      </div>
      {full && (
        <div className="p-6 sm:p-8">
          <table className="block w-full border-collapse text-start sm:table">
            <caption className="mb-3 block sm:table-caption text-start text-[15px] text-slate-600">
              {tr(`Квартиры ${layout} в комплексе ${d.complex}: наша и ${n} ${plural(n, ["объявление", "объявления", "объявлений"])} с открытого рынка`, `${layout} apartments in ${d.complex}: ours and ${n} listings from the open market`, { fa: `آپارتمان‌های ${layout} در ${d.complex}: ملک ما و ${n} آگهی عمومی`, de: `Wohnungen ${layout} in ${d.complex}: unsere und ${n} öffentliche Anzeigen` })}
            </caption>
            <thead className="sr-only"><tr><th>{tr("Объявление", "Listing")}</th><th>{tr("Цена", "Price")}</th></tr></thead>
            <tbody className="block sm:table-row-group">
              {rows.map((r, i) => (
                <tr key={i} className={`block py-3 sm:table-row sm:py-0 ${r.own ? "rounded-[18px] bg-brand-50" : i > 1 ? "border-t border-line" : ""}`}>
                  <th scope="row" className={`block px-4 align-middle font-normal sm:table-cell sm:w-[46%] sm:py-3 sm:pe-3 ${r.own ? "sm:rounded-s-[18px]" : ""}`}>
                    <span className={`flex items-center gap-1.5 text-[15px] ${r.own ? "font-bold text-ink" : "text-ink/85"}`}>{r.own ? <><Star />{tr(`AZPO, ID ${p.id}`, `AZPO, ID ${p.id}`, { fa: `AZPO، ID ${p.id}`, de: `AZPO, ID ${p.id}` })}</> : tr(`Объявление ${i}`, `Listing ${i}`, { fa: `آگهی ${i}`, de: `Anzeige ${i}` })}</span>
                    <span className="mt-0.5 block text-pretty text-[13px] leading-snug text-slate-600">{facts(r).join(" · ")}</span>
                  </th>
                  <td className={`mt-1.5 block px-4 align-middle sm:mt-0 sm:table-cell sm:py-3 sm:ps-0 ${r.own ? "sm:rounded-e-[18px]" : ""}`}>
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`text-[17px] tabular-nums ${r.own ? "font-bold text-brand-500" : "font-bold text-ink/80"}`}><Price value={r.price} currency={p.currency} /></span>
                      {!r.own && <span className="text-[13px] tabular-nums text-slate-600">+{formatPrice(r.price - p.price!, p.currency)}</span>}
                    </span>
                    <span aria-hidden className="mt-1.5 block h-2 rounded-full bg-transparent"><span className={`block h-full rounded-e-[4px] ${r.own ? "bg-brand-500" : "bg-brand-200"}`} style={{ width: `${(r.price / max) * 100}%` }} /></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {d.exclusiveWhy && (
            <div className="mt-5 rounded-[20px] bg-sand p-4 sm:p-5">
              <h3 className="text-[15px] font-bold text-ink">{tr("Почему такая цена", "Why this price")}</h3>
              <p className="mt-1 text-pretty text-[15px] leading-relaxed text-ink/80">{d.exclusiveWhy}</p>
            </div>
          )}
          <p className="mt-4 text-pretty text-[13px] leading-snug text-slate-600">
            {tr(`Цены из открытых объявлений, проверено ${date}. Это цены предложения, а не сделок; цены в лирах пересчитаны по курсу. Ссылки на источники эксперт покажет по запросу.`, `Prices from public listings, checked on ${date}. These are asking prices, not deal prices; lira prices are converted at the current rate. An expert will show the sources on request.`, { fa: `قیمت‌ها از آگهی‌های عمومی گرفته و در تاریخ ${date} بررسی شده‌اند. این قیمت‌ها پیشنهادی هستند، نه قیمت معامله؛ قیمت‌های لیری با نرخ روز تبدیل شده‌اند. کارشناس در صورت درخواست، منابع را نشان می‌دهد.`, de: `Preise aus öffentlichen Anzeigen, geprüft am ${date}. Es sind Angebotspreise, keine tatsächlichen Kaufpreise; Preise in Lira sind zum aktuellen Kurs umgerechnet. Auf Wunsch zeigt Ihnen ein Experte die Quellen.` })}
          </p>
        </div>
      )}
    </section>
  );
}

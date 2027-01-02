import Link from "next/link";
import type { ReactNode } from "react";
import type { Property } from "@/lib/api";
import { formatPrice, money } from "@/lib/format";
import { tr, dayLocale } from "@/lib/lang";
import type { LayoutRow } from "@/lib/catalog";
import type { AreaRow, CityPart, EntryRow } from "@/lib/city-pages";
import type { RubRates } from "@/lib/fx";
import Collapsible from "./Collapsible";

const link = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 transition-colors duration-150 hover:decoration-brand-500";

/** Jumps to the parts of a long city page. */
export function PageJumps({ items }: { items: [id: string, label: string][] }) {
  return (
    <nav aria-label={tr("На этой странице", "On this page")} className="-mt-2 mb-8">
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 text-sm font-bold sm:mx-0 sm:flex-wrap sm:px-0">
        {items.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a href={`#${id}`} className="inline-block rounded-full bg-white px-4 py-2.5 text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] hover:text-brand-500 hover:ring-brand-500/40">{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const eur = (n: number | null) => (n === null ? "—" : `≈ ${money(n)}`);

interface Row { key: string; name: ReactNode; cells: ReactNode[] }

/** A longer table shows its first rows and the button `more`. */
const FOLD_ROWS = 9;

/** `fit`: the table fits a phone without scrolling, its second column (the count) shows from sm up. */
function PriceTable({ id, title, head, rows, note, fit = false, more }: { id: string; title: string; head: string[]; rows: Row[]; note: string; fit?: boolean; more?: string }) {
  const count = fit ? " hidden sm:table-cell" : "";
  const table = (
    <div className="overflow-x-auto rounded-[20px] bg-white ring-1 ring-brand-500/8">
      <table className={`w-full text-start text-sm ${fit ? "" : head.length > 4 ? "min-w-[640px]" : "min-w-[480px]"}`}>
        <thead className="bg-sand text-xs uppercase tracking-wider text-brand-700">
          <tr>{head.map((h, i) => <th key={h} scope="col" className={`px-4 py-3 sm:px-5${i === 1 ? count : ""}`}>{h}</th>)}</tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-slate-100">
              <th scope="row" className="px-4 py-3 font-bold text-ink sm:px-5">{r.name}</th>
              {r.cells.map((c, i) => <td key={i} className={`whitespace-nowrap px-4 py-3 sm:px-5${i === 0 ? count : ""}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-12 scroll-mt-28">
      <h2 id={`${id}-h`} className="mb-4 text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      {more && rows.length > FOLD_ROWS ? <Collapsible folded height={520} more={more}>{table}</Collapsible> : table}
      <p className="mt-2 text-xs text-slate-600">{note}</p>
    </section>
  );
}

const from = (p: Property | null) => (p ? formatPrice(p.price, p.currency) : "—");
const updated = () => tr(`Обновлено ${new Date().toLocaleDateString("ru-RU")} по каталогу AZPO.`, `Updated ${new Date().toLocaleDateString("en-GB")} from the AZPO catalogue.`, { fa: `به‌روزشده در ${new Date().toLocaleDateString(dayLocale())} بر اساس فهرست املاک AZPO.`, de: `Stand ${new Date().toLocaleDateString(dayLocale())}, AZPO-Katalog.` });

/** What the table compares: everything on sale, apartments, houses, or the first prices of complexes. */
export type AreaKind = "all" | "flats" | "houses" | "projects";

const AREA_COLS: Record<AreaKind, () => { n: string; cols: [string, (r: AreaRow) => ReactNode][]; note: string }> = {
  all: () => ({
    n: tr("Объектов", "Properties"),
    cols: [[tr("Цена от", "Price from"), (r) => from(r.from)], [tr("м² в квартирах", "Apartments, per m²"), (r) => eur(r.m2)]],
    note: tr("Цена метра посчитана по готовым квартирам, прочерк значит, что их пока мало.", "The price per m² is for ready apartments; a dash means there are too few of them."),
  }),
  flats: () => ({
    n: tr("Квартир", "Flats"),
    cols: [
      [tr("Цена от", "Price from"), (r) => from(r.from)], [tr("Обычная 1+1", "Typical 1+1"), (r) => eur(r.one)],
      [tr("Обычная 2+1", "Typical 2+1"), (r) => eur(r.two)], [tr("Средняя цена м²", "Average per m²"), (r) => eur(r.m2)],
    ],
    note: tr("Обычная цена — середина ряда цен. Прочерк значит, что таких квартир пока мало для подсчёта.", "The typical price is the middle of the range. A dash means there are too few such flats to count."),
  }),
  houses: () => ({
    n: tr("Домов и вилл", "Houses"),
    cols: [[tr("Цена от", "Price from"), (r) => from(r.from)], [tr("Обычная цена", "Typical price"), (r) => eur(r.middle)], [tr("Средняя цена м²", "Average per m²"), (r) => eur(r.m2)]],
    note: tr("Обычная цена — середина ряда цен.", "The typical price is the middle of the range."),
  }),
  projects: () => ({
    n: tr("Предложений", "Offers"),
    cols: [[tr("Цена от", "Price from"), (r) => from(r.from)], [tr("Обычно от", "Usually from"), (r) => eur(r.middle)]],
    note: tr("У комплекса учтена цена самой маленькой квартиры. «Обычно от» — середина ряда таких цен.", "A complex counts with the price of its smallest flat. “Usually from” is the middle of these prices."),
  }),
};

/** Prices by district of a city, or by city of the country (`cities`), counted from the catalogue. */
export function AreaPrices({ title, rows, kind, cities = false }: { title: string; rows: AreaRow[]; kind: AreaKind; cities?: boolean }) {
  if (rows.length < 2) return null;
  const t = AREA_COLS[kind]();
  return (
    <PriceTable
      id="districts"
      fit={kind === "all" || kind === "projects"}
      more={cities ? tr(`Показать все города (${rows.length})`, `Show all ${rows.length} cities`, { fa: `نمایش هر ${rows.length} شهر`, de: `Alle ${rows.length} Städte anzeigen` }) : tr(`Показать все районы (${rows.length})`, `Show all ${rows.length} districts`, { fa: `نمایش هر ${rows.length} محله`, de: `Alle ${rows.length} Stadtteile anzeigen` })}
      title={title}
      head={[cities ? tr("Город", "City") : tr("Район", "District"), t.n, ...t.cols.map(([h]) => h)]}
      rows={rows.map((r) => ({
        key: r.slug,
        name: <>
          <Link href={r.href} className={link}>{r.name}</Link>
          {kind === "all" && r.note && <span className="mt-0.5 block text-xs font-normal leading-snug text-slate-600">{r.note}</span>}
        </>,
        cells: [r.n, ...t.cols.map(([, cell]) => cell(r))],
      }))}
      note={`${updated()} ${cities
        ? tr("Показаны города, где есть хотя бы три предложения.", "Cities with at least three offers are shown.")
        : tr("Показаны районы, где есть хотя бы три предложения.", "Districts with at least three offers are shown.")} ${t.note}`}
    />
  );
}

/** Houses by bedrooms. */
export function HousePrices({ title, rows }: { title: string; rows: LayoutRow[] }) {
  return (
    <PriceTable
      id="layouts"
      fit
      title={title}
      head={[tr("Планировка", "Layout"), tr("Домов", "Houses"), tr("Цена от", "Price from"), tr("Обычная цена", "Typical price")]}
      rows={rows.map((r) => ({ key: r.layout, name: r.layout === "5+1" ? tr("5+1 и больше", "5+1 and larger") : r.layout, cells: [r.n, from(r.from), eur(r.median)] }))}
      note={`${updated()} ${tr("Первая цифра — спальни, вторая — гостиная. Обычная цена — середина ряда цен.", "The first number is the bedrooms, the second is the living room. The typical price is the middle of the range.")}`}
    />
  );
}

/** Typical prices of the page in roubles and tenge, for Russian-speaking buyers. */
export function RubPrices({ title, rows, rates }: { title: string; rows: { name: string; eur: number }[]; rates: RubRates }) {
  const m = (n: number, sign: string) => `≈ ${(n / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} млн ${sign}`;
  return (
    <PriceTable
      id="rub"
      fit
      title={title}
      head={["Что покупают", "В евро", "В рублях", "В тенге"]}
      rows={rows.map((r) => ({ key: r.name, name: r.name, cells: [eur(r.eur), m(r.eur * rates.EUR, "₽"), m((r.eur * rates.EUR) / rates.KZT, "₸")] }))}
      note={`${updated()} Пересчёт обычных цен по курсу Банка России на сегодня, для ориентира. Все цены на сайте можно переключить в рубли или тенге в верхней части страницы.`}
    />
  );
}

/** A city of developers' projects: what the smallest flat of a complex costs. */
export function EntryPrices({ title, rows }: { title: string; rows: EntryRow[] }) {
  return (
    <PriceTable
      id="layouts"
      fit
      title={title}
      head={[tr("Самая маленькая квартира", "Smallest flat"), tr("Комплексов", "Complexes"), tr("Цена от", "Price from"), tr("Обычно от", "Usually from")]}
      rows={rows.map((r) => ({ key: String(r.beds), name: r.beds === 0 ? tr("Студия", "Studio") : r.beds < 4 ? `${r.beds}+1` : tr("4+1 и больше", "4+1 and larger"), cells: [r.n, from(r.from), eur(r.median)] }))}
      note={`${updated()} ${tr("Застройщик указывает цену самой маленькой квартиры в комплексе. «Обычно от» — середина ряда таких цен, если комплексов хотя бы три.", "Developers give the price of the smallest flat in a complex. “Usually from” is the middle of these prices when there are at least three complexes.")}`}
    />
  );
}

/** The text of a city page: two columns of short parts with links to what each part is about. */
export function CityText({ title, parts }: { title: string; parts: CityPart[] }) {
  return (
    <section id="about" aria-labelledby="about-h" className="mt-16 scroll-mt-28 rounded-[40px] bg-white p-6 sm:p-10">
      <h2 id="about-h" className="mb-6 text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      <Collapsible folded height={340} more={tr("Читать полностью", "Read more")}>
        <div className="gap-12 lg:columns-2">
          {parts.map((b) => (
            <div key={b.h} className="mb-9 break-inside-avoid">
              <h3 className="text-balance text-xl font-bold tracking-tight text-ink">{b.h}</h3>
              {b.p.filter(Boolean).map((t, i) => <p key={i} className="mt-3 text-pretty leading-relaxed text-ink/80">{t}</p>)}
              {b.list && (
                <dl className="mt-3 grid gap-3">
                  {b.list.map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-bold text-ink">{k}</dt>
                      <dd className="text-pretty leading-relaxed text-ink/80">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {b.links && (
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {b.links.map(([l, href]) => <li key={href}><Link href={href} className={link}>{l}</Link></li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Collapsible>
    </section>
  );
}

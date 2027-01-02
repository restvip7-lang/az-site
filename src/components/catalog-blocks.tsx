import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Crumb, LayoutRow, LinkItem, SeoBlock } from "@/lib/catalog";
import { formatPrice, objects, money, plural } from "@/lib/format";
import { JsonLd, absUrl } from "@/lib/site";
import { tr, dayLocale } from "@/lib/lang";
import type { Source } from "@/lib/legal";
import Collapsible from "./Collapsible";
import { inline } from "@/lib/markdown";
import { ArrowDot } from "./ui";
import MoreBelow from "./MoreBelow";

/** Breadcrumbs: visible <nav><ol> plus BreadcrumbList markup. The last item is the current page. */
export function Breadcrumbs({ items, current }: { items: Crumb[]; current?: string }) {
  const all = current ? [...items, { name: current, href: "" }] : items;
  return (
    <>
      <nav aria-label={tr("Хлебные крошки", "Breadcrumbs")} className="mb-4 text-sm">
        <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {all.map((c, i) => (
            <li key={`${c.href}${i}`} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="text-brand-500">»</span>}
              {c.href && i < all.length - 1 ? (
                <Link href={c.href} className="font-bold text-brand-500 transition-colors hover:text-sky">{c.name}</Link>
              ) : (
                <span aria-current="page" className="text-ink">{c.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            ...(c.href ? { item: absUrl(c.href) } : {}),
          })),
        }}
      />
    </>
  );
}

/** A block of interlinking chips: "Уточнить запрос", "Соседние районы"… */
export function LinkBlock({ title, items, id }: { title: string; items: LinkItem[]; id?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="mb-4 flex items-center gap-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {title}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] hover:text-brand-500 hover:ring-brand-500/40 active:scale-[0.98]"
            >
              {l.label}
              <span className="rounded-full bg-sand px-2 py-0.5 text-xs tabular-nums text-brand-700">{l.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Child geo with a photo and object count (cities of Turkey, districts of a city). */
export function GeoCards({ title, items, images }: { title?: string; items: LinkItem[]; images: Record<string, string | undefined> }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={title ? "geo-h" : undefined} aria-label={title ? undefined : tr("Районы", "Areas")} className="mb-10">
      {title && (
        <h2 id="geo-h" className="mb-4 flex items-center gap-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {title}
        </h2>
      )}
      <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
        {items.map((g, i) => (
          <li key={g.href} className="w-[46%] shrink-0 snap-start sm:w-auto">
            <Link href={g.href} className={`group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden p-4 text-white ${i % 2 ? "rounded-[20px]" : "rounded-[20px]"}`}>
              {/* The first cards are on the first screen of a phone and are its largest picture (LCP): no lazy loading. */}
              {images[g.href] && <Image src={images[g.href]!} alt="" fill loading={i < 2 ? "eager" : "lazy"} fetchPriority={i < 2 ? "high" : "auto"} sizes="(max-width: 640px) 46vw, 240px" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/20 to-brand-700/30" />
              <span className="text-lg font-bold leading-tight">{g.label}</span>
              <span className="mt-0.5 text-sm font-bold tabular-nums text-sky">{objects(g.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SeoText({ blocks }: { blocks: SeoBlock[] }) {
  return (
    <section aria-label={tr("О подборке", "About this selection")} className="mt-16 rounded-[40px] bg-white p-6 sm:p-10">
      <Collapsible folded height={300} more={tr("Читать полностью", "Read more")}>
        <div className="grid gap-8 lg:grid-cols-2">
          {blocks.map((b) => (
            <div key={b.h}>
              <h2 className="text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{b.h}</h2>
              {b.p.map((t, i) => <p key={i} className="mt-3 text-pretty leading-relaxed text-ink/80">{t}</p>)}
            </div>
          ))}
        </div>
      </Collapsible>
    </section>
  );
}

type QA = { q: string; a: string };

/** Questions as an accordion of <details>, without markup. */
export function FaqList({ items }: { items: QA[] }) {
  return (
    <div className="grid gap-3">
      {items.map((f) => (
        <details key={f.q} className="group rounded-[20px] bg-white p-5 ring-1 ring-brand-500/8 open:ring-brand-500/25 sm:p-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
            <h3 className="text-pretty text-base sm:text-lg">{f.q}</h3>
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-sand text-brand-500 transition-transform duration-200 ease-out group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 text-pretty leading-relaxed text-ink/80">{inline(f.a)}</p>
        </details>
      ))}
    </div>
  );
}

/** The words of an answer without the Markdown marks. */
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

export const faqLd = (items: QA[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
});

/** `show`: how many questions stand open to view, the rest are under a button. */
export function Faq({ items, title = tr("Частые вопросы", "Frequently asked questions"), show }: { items: QA[]; title?: string; show?: number }) {
  if (!items.length) return null;
  const rest = show ? items.length - show : 0;
  return (
    <section id="faq" aria-labelledby="faq-h" className="mt-16 scroll-mt-28">
      <h2 id="faq-h" className="mb-6 text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      <FaqList items={items.slice(0, show)} />
      {rest > 0 && <MoreBelow label={tr(`Показать ещё ${rest} ${plural(rest, ["вопрос", "вопроса", "вопросов"])}`, `Show ${rest} more`, { fa: `نمایش ${rest} سؤال دیگر`, de: `${rest} ${rest === 1 ? "weitere Frage" : "weitere Fragen"} anzeigen` })}><FaqList items={items.slice(show)} /></MoreBelow>}
      <JsonLd data={faqLd(items)} />
    </section>
  );
}

/** Where to go next. */
export function UsefulLinks({ links }: { links: readonly (readonly [label: string, href: string])[] }) {
  return (
    <section className="pt-12">
      <h2 className="mb-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Полезные разделы", "Useful pages")}</h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="group flex h-full items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-4 font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">
              {l}
              <ArrowDot className="shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * A table in words. Without `head` it is a list of names and values; `sums` keeps the values on one line at the right edge.
 * With three columns or more it turns into blocks with labelled lines on a phone.
 */
export function InfoTable({ id, title, head, rows, total, note, sums = false, className = "" }: { id?: string; title?: string; head?: string[]; rows: ReactNode[][]; total?: ReactNode[]; note?: ReactNode; sums?: boolean; className?: string }) {
  const wide = !!head && head.length > 2;
  const value = sums ? "whitespace-nowrap text-end font-bold text-ink" : "text-ink/80";
  return (
    <section id={id} aria-labelledby={title && `${id}-h`} className={`scroll-mt-28 ${className}`}>
      {title && <h2 id={`${id}-h`} className="mb-4 text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>}
      <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-brand-500/8">
        <table className={`w-full text-start text-[15px] leading-snug ${wide ? "max-sm:block" : ""}`}>
          {head && (
            <thead className={`bg-sand text-xs uppercase tracking-wider text-brand-700 ${wide ? "max-sm:sr-only" : ""}`}>
              <tr>{head.map((h, i) => (h ? <th key={h} scope="col" className="px-4 py-3 sm:px-5">{h}</th> : <td key={i} />))}</tr>
            </thead>
          )}
          <tbody className={`tabular-nums ${wide ? "max-sm:block" : ""}`}>
            {rows.map(([name, ...cells], i) => (
              <tr key={i} className={`border-t border-slate-100 first:border-t-0 ${wide ? "max-sm:block max-sm:py-3.5" : ""}`}>
                <th scope="row" className={`px-4 py-3.5 align-top font-bold text-ink sm:px-5 ${sums ? "" : "w-[34%]"} ${wide ? "max-sm:block max-sm:w-auto max-sm:pb-1.5 max-sm:pt-0" : ""}`}>{name}</th>
                {cells.map((c, k) => (
                  <td key={k} className={`px-4 py-3.5 align-top sm:px-5 ${value} ${wide ? "max-sm:flex max-sm:gap-3 max-sm:py-1" : ""}`}>
                    {wide && <span aria-hidden className="w-[42%] shrink-0 text-sm text-ink/60 sm:hidden">{head[k + 1]}</span>}
                    <span>{c}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {total && (
            <tfoot className="bg-sand font-bold text-ink">
              <tr>{total.map((c, i) => (i ? <td key={i} className={`px-4 py-4 tabular-nums sm:px-5 ${value}`}>{c}</td> : <th key={i} scope="row" className="px-4 py-4 sm:px-5">{c}</th>))}</tr>
            </tfoot>
          )}
        </table>
      </div>
      {note && <p className="mt-2.5 text-pretty text-sm leading-relaxed text-slate-600">{note}</p>}
    </section>
  );
}

/** When the legal rules (or the market statistics) on a page were checked and the official sources they come from. */
export function RulesSources({ sources, checked, kind = "rules", className = "mt-8" }: { sources: Source[]; checked: string; kind?: "rules" | "market"; className?: string }) {
  const [title, text] = kind === "rules"
    ? [tr(`Правила проверены: ${checked}`, `Rules checked: ${checked}`, { fa: `تاریخ بررسی مقررات: ${checked}`, de: `Regeln geprüft: ${checked}` }), tr("Правила меняются, поэтому перед вашей сделкой мы сверяем их ещё раз. Источники:", "Rules change, so we check them again before your purchase. Sources:")]
    : [tr(`Статистика рынка проверена: ${checked}`, `Market statistics checked: ${checked}`, { fa: `تاریخ بررسی آمار بازار: ${checked}`, de: `Marktstatistik geprüft: ${checked}` }), tr("Цены по городам и районам считаются по каталогу AZPO и меняются вместе с ним. Источники обзора рынка:", "Prices by city and district are counted from the AZPO catalogue and change with it. Sources of the market review:")];
  return (
    <aside className={`rounded-[20px] bg-white p-5 text-sm leading-relaxed text-ink/75 ring-1 ring-brand-500/8 sm:p-6 ${className}`}>
      <p className="font-bold text-ink">{title}</p>
      <p className="mt-1">{text}</p>
      <ul className="mt-2 grid gap-1.5">
        {sources.map((s) => (
          <li key={s.name} className="flex gap-2">
            <span aria-hidden className="text-brand-500">·</span>
            {s.url ? <a href={s.url} target="_blank" rel="noopener" className="text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{s.name}</a> : <span>{s.name}</span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Apartment prices by layout for city and district pages (catalog.ts layoutRows), with the date they were taken. */
export function LayoutPrices({ rows, title }: { rows: LayoutRow[]; title: string }) {
  const loc = dayLocale();
  const eur = (n: number) => money(n);
  return (
    <section id="layouts" aria-labelledby="layouts-h" className="mt-10 scroll-mt-28">
      <h2 id="layouts-h" className="mb-4 text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      <div className="overflow-x-auto rounded-[20px] bg-white ring-1 ring-brand-500/8">
        <table className="w-full min-w-[520px] text-start text-sm">
          <thead className="bg-sand text-xs uppercase tracking-wider text-brand-700">
            <tr>
              <th scope="col" className="px-5 py-3">{tr("Планировка", "Layout")}</th>
              <th scope="col" className="px-5 py-3">{tr("Квартир", "Flats")}</th>
              <th scope="col" className="px-5 py-3">{tr("Цена от", "Price from")}</th>
              <th scope="col" className="px-5 py-3">{tr("Обычная цена", "Typical price")}</th>
              <th scope="col" className="px-5 py-3">{tr("Средняя цена м²", "Average price per m²")}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((r) => (
              <tr key={r.layout} className="border-t border-slate-100">
                <th scope="row" className="px-5 py-3 font-bold text-ink">{r.layout}</th>
                <td className="px-5 py-3">{r.n}</td>
                <td className="px-5 py-3">{r.from ? formatPrice(r.from.price, r.from.currency) : "—"}</td>
                <td className="px-5 py-3">≈ {eur(r.median)}</td>
                <td className="px-5 py-3">{r.avgM2 ? `≈ ${eur(r.avgM2)}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-600">{tr(`Обновлено ${new Date().toLocaleDateString(loc)} по каталогу AZPO: квартиры с одной планировкой и одной ценой; обычная цена — середина ряда цен. Цены в долларах пересчитаны в евро по курсу ЕЦБ.`, `Updated ${new Date().toLocaleDateString(loc)} from the AZPO catalogue: flats with one layout and one price; the typical price is the middle of the range. Dollar prices are converted to euros at the ECB rate.`, { fa: `به‌روزشده در ${new Date().toLocaleDateString(loc)} بر اساس فهرست املاک AZPO: آپارتمان‌هایی با یک نوع واحد و یک قیمت؛ نیمی از قیمت‌ها از میانه کمتر و نیمی بیشترند. قیمت‌های دلاری با نرخ بانک مرکزی اروپا به یورو تبدیل شده‌اند.`, de: `Stand ${new Date().toLocaleDateString(loc)}, AZPO-Katalog: Wohnungen mit einem Grundriss und einem Preis; der übliche Preis ist der mittlere Wert. Dollarpreise sind zum EZB-Kurs in Euro umgerechnet.` })}</p>
    </section>
  );
}

/** Price statistics for geo hubs: rows by property type, values from the catalogue. */
export function PriceStats({ rows, title }: { rows: { label: string; n: number; from: string; avgM2: number | null }[]; title: string }) {
  if (!rows.length) return null;
  return (
    <section aria-labelledby="stats-h" className="mt-12">
      <h2 id="stats-h" className="mb-4 text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      <div className="overflow-x-auto rounded-[20px] bg-white ring-1 ring-brand-500/8">
        <table className="w-full min-w-[480px] text-start text-sm">
          <thead className="bg-sand text-xs uppercase tracking-wider text-brand-700">
            <tr>
              <th scope="col" className="px-5 py-3">{tr("Тип", "Type")}</th>
              <th scope="col" className="px-5 py-3">{tr("Объектов", "Properties")}</th>
              <th scope="col" className="px-5 py-3">{tr("Цена от", "Price from")}</th>
              <th scope="col" className="px-5 py-3">{tr("Средняя цена м²", "Average price per m²")}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-slate-100">
                <th scope="row" className="px-5 py-3 font-bold text-ink">{r.label}</th>
                <td className="px-5 py-3">{r.n}</td>
                <td className="px-5 py-3">{r.from}</td>
                <td className="px-5 py-3">{r.avgM2 ? `≈ ${money(r.avgM2)}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-600">{tr(`По данным каталога AZPO на ${new Date().toLocaleDateString(dayLocale())}. Цены в долларах пересчитаны в евро по курсу ЕЦБ; средняя цена м² — по готовым объектам с одной ценой.`, `AZPO catalogue data as of ${new Date().toLocaleDateString(dayLocale())}. Dollar prices are converted to euros at the ECB rate; the average price per m² is for ready properties with a single price.`, { fa: `بر اساس فهرست املاک AZPO در ${new Date().toLocaleDateString(dayLocale())}. قیمت‌های دلاری با نرخ بانک مرکزی اروپا به یورو تبدیل شده‌اند؛ میانگین قیمت هر متر مربع فقط برای املاک آماده‌ای محاسبه شده که یک قیمت مشخص دارند.`, de: `Daten des AZPO-Katalogs, Stand ${new Date().toLocaleDateString(dayLocale())}. Dollarpreise sind zum EZB-Kurs in Euro umgerechnet; der durchschnittliche Quadratmeterpreis gilt für fertige Immobilien mit einem einzigen Preis.` })}</p>
    </section>
  );
}

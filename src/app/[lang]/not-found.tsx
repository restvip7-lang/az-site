import Link from "next/link";
import { listingPath } from "@/lib/catalog";
import { R } from "@/lib/routes";
import { isEn, tr } from "@/lib/lang";
import { MarkShapes } from "@/components/ui";
import NotFoundExclusives from "@/components/NotFoundExclusives";
import { NotFoundGoals } from "@/components/NotFoundTrail";

/**
 * Popular categories for a lost visitor (spec: 404 with search and links, HTTP status 404).
 * The language is the one the page set before calling notFound() (the catch-all route sets it too).
 */
const popular = (): [string, string][] => [
  [tr("Квартиры в Алании", "Apartments in Alanya"), listingPath({ city: "alanya", deal: "sale", type: "apartments" })],
  [tr("Виллы в Алании", "Villas in Alanya"), listingPath({ city: "alanya", deal: "sale", type: "villas" })],
  [tr("Квартиры в Анталии", "Apartments in Antalya"), listingPath({ city: "antalya", deal: "sale", type: "apartments" })],
  [tr("Недвижимость в Стамбуле", "Property in Istanbul"), listingPath({ city: "istanbul" })],
  [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
  [tr("Под гражданство", "For citizenship"), listingPath({ deal: "sale", type: "apartments", feature: "citizenship" })],
];

export default function NotFound() {
  return (
    <div data-not-found className="px-4 pb-16 pt-10 text-center sm:pb-20 sm:pt-12">
      <NotFoundGoals />
      <MarkShapes className="mx-auto w-24 animate-fade sm:w-28" />
      <p className="eyebrow mt-6 text-brand-500">{tr("Ошибка 404", "Error 404")}</p>
      <h1 className="mt-3 text-balance text-4xl font-bold tracking-tight text-ink sm:text-5xl">{isEn() ? <>Page <span className="slant">not found</span></> : <>Страница <span className="slant">не найдена</span></>}</h1>
      <p className="mx-auto mt-4 max-w-2xl text-pretty text-slate-600">{tr("Возможно, объект уже продан или ссылка устарела. Найдите похожее в каталоге или по номеру объекта.", "The property may have been sold or the link is out of date. Find something similar in the listings or by property ID.")}</p>

      <form action={R.catalog} method="get" role="search" data-nf="search" className="mx-auto mt-6 flex max-w-md gap-2 rounded-full bg-white p-1.5 shadow-[0_10px_30px_-18px_rgb(22_52_87/0.5)] ring-1 ring-brand-500/10">
        <label htmlFor="nf-q" className="sr-only">{tr("Поиск по каталогу", "Search the listings")}</label>
        <input id="nf-q" name="q" type="search" placeholder={tr("Район, комплекс или ID объекта", "Area, complex or property ID")} className="min-w-0 flex-1 rounded-full bg-transparent px-4 text-ink outline-none placeholder:text-slate-400" />
        <button type="submit" className="btn btn-primary !px-5 !py-2.5">{tr("Найти", "Search")}</button>
      </form>

      <NotFoundExclusives exclusive={listingPath({ deal: "sale", feature: "exclusive" })} catalog={R.catalog} />

      <ul data-nf="popular" className="mx-auto mt-10 flex max-w-2xl flex-wrap justify-center gap-2 text-sm font-bold">
        {popular().map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="inline-block rounded-full bg-white px-4 py-2.5 text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 ease-out hover:text-brand-500 hover:ring-brand-500/40">{label}</Link>
          </li>
        ))}
      </ul>
      <Link href={R.home} data-nf="home" className="btn btn-ghost mt-8">{tr("На главную", "Home page")}</Link>
    </div>
  );
}

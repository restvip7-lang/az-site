import Link from "next/link";
import type { PropertyCard as Card } from "@/lib/api";
import { tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import PropertyCard from "./PropertyCard";

const steps = (): [string, string][] => [
  [tr("Договор или покупка", "Contract or purchase"), tr("Собственник подписывает договор с AZPO, или компания покупает объект сама.", "The owner signs a contract with AZPO, or the company buys the property itself.")],
  [tr("Проверка документов", "Document check"), tr("Юристы AZPO смотрят ТАПУ, долги и обременения.", "AZPO lawyers check the title deed, debts and encumbrances.")],
  [tr("Сравнение цены", "Price comparison"), tr("Собираем цены похожих квартир в этом же комплексе и ставим их рядом с нашей.", "We collect the prices of similar homes in the same complex and put them next to ours.")],
  [tr("Объект на этой странице", "On this page"), tr("Первыми о нём узнают те, кто оставил заявку ниже.", "Those who left a request below hear about it first.")],
];

/** The exclusives page while its list is empty: how a property gets here, and other properties to look at. */
export default function ExclusiveSoon({ others }: { others: Card[] }) {
  return (
    <>
      <section aria-labelledby="soon-h" className="rounded-[30px] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="soon-h" className="text-balance text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Готовим первые объекты. Как они сюда попадают", "The first properties are on the way. How they get here")}</h2>
          <a href="#request" className="btn btn-primary shrink-0 !px-5 !py-3 text-sm">{tr("Узнать первым", "Be the first to know")}</a>
        </div>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps().map(([h, d], i) => (
            <li key={h} className="flex gap-4 lg:block">
              <span aria-hidden className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold tabular-nums ${i === 3 ? "bg-brand-900 text-white" : "bg-brand-50 text-brand-500"}`}>{i + 1}</span>
              <div className="lg:mt-3">
                <h3 className="font-bold leading-snug text-ink">{h}</h3>
                <p className="mt-1 text-pretty text-[15px] leading-snug text-slate-600">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      {others.length > 0 && (
        <section aria-labelledby="others-h" className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="others-h" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Пока посмотрите новые объекты каталога", "Meanwhile, see new properties in the catalogue")}</h2>
            <Link href={R.catalog} className="text-sm font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{tr("Весь каталог", "Whole catalogue")}</Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => <li key={p.id} className="last:sm:max-lg:hidden"><PropertyCard p={p} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}

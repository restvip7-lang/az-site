"use client";
// Three exclusives on the 404 page. They are asked for in the browser: Next puts the 404 page into the code of every
// page of the site, and cards drawn on the server would make all of them heavier.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PropertyCard as Card } from "@/lib/api";
import { topExclusives } from "@/lib/exclusive";
import { useTr } from "@/lib/use-lang";

const N = 3;
const Blank = () => (
  <div className="rounded-[20px] bg-white p-2" aria-hidden>
    <div className="aspect-[16/11] rounded-[16px] bg-brand-100" />
    <div className="h-[232px]" />
  </div>
);
const PropertyCard = dynamic(() => import("./PropertyCard"), { ssr: false, loading: Blank });

async function listing(path: string): Promise<{ items: Card[]; total: number }> {
  const r = await fetch(`/api/listing/?path=${encodeURIComponent(path)}`);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

/** Fewer than three exclusives: the newest objects of the catalogue fill the row. */
async function load(exclusive: string, catalog: string) {
  const { items, total } = await listing(exclusive);
  const top = topExclusives(items, N);
  const rest = top.length < N ? (await listing(catalog)).items.filter((p) => !p.exclusive && !p.isProject && p.images.length) : [];
  return { cards: [...top, ...rest].slice(0, N), own: top.length, total };
}

export default function NotFoundExclusives({ exclusive, catalog }: { exclusive: string; catalog: string }) {
  const t = useTr();
  const [found, setFound] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  useEffect(() => {
    let on = true;
    load(exclusive, catalog).catch(() => ({ cards: [], own: 0, total: 0 })).then((f) => on && setFound(f));
    return () => {
      on = false;
    };
  }, [exclusive, catalog]);

  if (found && !found.cards.length) return null;
  const own = found?.own ?? N;
  return (
    <section aria-labelledby="nf-exclusive" className="mx-auto mt-10 max-w-6xl text-start sm:mt-12">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 sm:mb-5">
        <div>
          <h2 id="nf-exclusive" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {own === N ? t("Эксклюзивы AZPO", "AZPO exclusives") : own ? t("Эксклюзивы AZPO и новые объекты", "AZPO exclusives and new listings") : t("Новые объекты в каталоге", "New listings")}
          </h2>
          {own === N && <p className="mt-1 text-[15px] text-slate-600">{t("Эти объекты продаёт только AZPO", "Only AZPO sells these properties")}</p>}
        </div>
        <Link href={own ? exclusive : catalog} data-nf={own ? "exclusive" : "object"} className="text-[15px] font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">
          {own ? `${t("Все эксклюзивы", "All exclusives")}${found ? ` (${found.total})` : ""}` : t("Весь каталог", "All listings")}
        </Link>
      </div>
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {(found?.cards ?? Array<null>(N).fill(null)).map((p, i) => (
          <li key={p?.id ?? i} data-nf={p?.exclusive ? "exclusive" : "object"} className="w-[82%] shrink-0 snap-start last:sm:max-lg:hidden sm:w-auto">{p ? <PropertyCard p={p} /> : <Blank />}</li>
        ))}
      </ul>
    </section>
  );
}

import Image from "next/image";
import { employmentName, officeName, type Vacancy } from "@/lib/careers";
import type { CONTACTS } from "@/lib/contacts";
import { comma, curLang, tr } from "@/lib/lang";
import { FactIcon } from "./icons";

/** Where, how long and for how much: the line of facts under a vacancy's name. */
export function VacancyFacts({ v, className = "" }: { v: Vacancy; className?: string }) {
  const facts = [officeName(v.office, curLang()), employmentName(v.employment, curLang()), v.schedule, v.salary].filter(Boolean);
  return (
    <ul className={`flex flex-wrap gap-2 text-sm font-bold ${className}`}>
      {facts.map((f, i) => (
        <li key={f} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${i === 0 ? "bg-brand-500 text-white" : "bg-sand text-ink"}`}>
          {i === 0 && <FactIcon name="pin" size={16} />}{f}
        </li>
      ))}
    </ul>
  );
}

/** An office as a place of work: photo, address, hours. wide: the only card of the row, with the photo beside the text. */
export function OfficeCard({ o, wide = false }: { o: (typeof CONTACTS.offices)[number]; wide?: boolean }) {
  const time = (s: string) => s.replace(/^0/, "");
  return (
    <li className={`overflow-hidden rounded-[28px] bg-white ${wide ? "md:col-span-2 md:grid md:grid-cols-[1.35fr_1fr]" : ""}`}>
      <div className={`relative aspect-[16/9] bg-brand-100 ${wide ? "md:aspect-[2/1]" : ""}`}>
        <Image src={o.photos[0]} alt={tr(`Офис AZPO, ${o.city}`, `AZPO office, ${o.cityEn}`, { fa: `دفتر AZPO، ${tr(o.city, o.cityEn)}`, de: `AZPO-Büro, ${o.cityEn}` })} fill sizes={wide ? "(max-width: 768px) 100vw, 740px" : "(max-width: 768px) 100vw, 620px"} className="object-cover" />
      </div>
      <div className={wide ? "p-6 sm:p-8 md:self-center" : "p-6"}>
        <h3 className="text-xl font-bold tracking-tight text-ink">{tr(o.city, o.cityEn)}</h3>
        <p className="mt-2 text-pretty text-[15px] text-slate-600">{tr(o.addressRu, o.address)}</p>
        <p className="mt-2 text-[15px] font-bold tabular-nums text-ink">{o.hours.map((h) => `${tr(h.ru, h.en)} ${time(h.opens)}–${time(h.closes)}`).join(comma(curLang()))}</p>
        <a href={o.map} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-bold text-brand-500 underline underline-offset-4 hover:text-sky">{tr("На карте", "On the map")}</a>
      </div>
    </li>
  );
}

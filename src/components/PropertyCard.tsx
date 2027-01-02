import Image from "next/image";
import Link from "next/link";
import type { PropertyCard as Card } from "@/lib/api";
import Price from "./Price";
import { cityName, districtName } from "@/lib/geo";
import { roomsLabel } from "@/lib/paths";
import { comma, trIn, type More } from "@/lib/lang";
import FavButton from "./FavButton";
import { FactIcon, MessengerIcon } from "./icons";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { badgesOf } from "@/lib/badges";
import Badge from "./Badge";

/** Coloured chips that always show: citizenship in red, residence permit in green. */
export const HIGHLIGHT: Record<string, string> = {
  "Под гражданство": "bg-alert text-white",
  "Под ВНЖ": "bg-permit text-white",
};

/**
 * Catalogue teaser: photo with marks and the favourite button; area and ID, title, three fact tiles
 * (layout, area, bathrooms), the price and WhatsApp / Telegram buttons. WhatsApp opens with the ID
 * already in the message. The whole card links to the property. `list` draws it as a wide row.
 */
// Photo widths for a phone: a grid card is the screen minus the page and card padding (48px), so a
// 412px phone at 1.75x gets the 640px file, not the 828px one.
const GRID_SIZES = "(max-width: 640px) calc(100vw - 48px), (max-width: 1280px) 50vw, 380px";

export default function PropertyCard({ p, priority = false, list = false, sizes = GRID_SIZES }: { p: Card; priority?: boolean; list?: boolean; sizes?: string }) {
  const lang = p.lang ?? "ru";
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const area = p.area ? (p.areaMax && p.areaMax > p.area ? `${p.area}–${p.areaMax}` : String(p.area)) : null;
  const baths = p.bathrooms ? (p.bathroomsMax && p.bathroomsMax > p.bathrooms ? `${p.bathrooms}–${p.bathroomsMax}` : String(p.bathrooms)) : "–";
  const rooms = roomsLabel(p, lang) || "–";
  const place = `${p.districtSlug ? `${districtName(p.districtSlug, p.district, lang)}${comma(lang)}` : ""}${cityName(p.city, lang)}`;
  const wa = `${lineOf(lang).whatsapp}?text=${encodeURIComponent(t(`Здравствуйте! Интересует объект ID ${p.id}`, `Hello! I am interested in property ID ${p.id}`, { fa: `سلام! ملک با کد ID ${p.id} برایم جالب است`, de: `Guten Tag! Ich interessiere mich für die Immobilie ID ${p.id}` }))}`;
  const tile = "rounded-[12px] bg-sand px-1.5 py-2 text-center text-[11px] leading-tight text-slate-600";
  return (
    <article className="reveal group relative h-full">
      <div className={`flex h-full overflow-hidden rounded-[20px] bg-white transition-shadow duration-300 ease-out group-hover:shadow-[0_18px_40px_-24px_rgb(22_52_87/0.55)] ${list ? "flex-row" : "flex-col"}`}>
        <div className={list ? "w-[42%] shrink-0 p-2 sm:w-72 lg:w-80" : "p-2 pb-0"}>
          <Link href={p.href} tabIndex={-1} aria-hidden className={`relative block overflow-hidden rounded-[16px] bg-brand-100 ${list ? "h-full min-h-[160px]" : "aspect-[16/11]"}`}>
            {p.images[0] && (
              <Image
                src={p.images[0]}
                alt={t(`${p.name} — фото`, `${p.name}, photo`, { fa: `${p.name}، عکس`, de: `${p.name}, Foto` })}
                fill
                priority={priority}
                sizes={list ? "(max-width: 640px) 42vw, 320px" : sizes}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            )}
            <span className="absolute start-2.5 top-2.5 flex max-w-[calc(100%-3.5rem)] flex-wrap gap-1.5">
              {badgesOf(p).map((b) => <Badge key={b.key} b={b} lang={lang} accent={b.key === "hot"} />)}
            </span>
            <span className="absolute bottom-2.5 end-2.5 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
              {p.photoCount} {t("фото", p.photoCount === 1 ? "photo" : "photos")}
            </span>
          </Link>
        </div>

        <div className={`flex min-w-0 flex-1 flex-col ${list ? "p-3 sm:p-5" : "px-4 pb-4 pt-3"}`}>
          <p className="flex items-center gap-1.5 truncate text-[13px] text-slate-600">
            <FactIcon name="pin" size={14} className="shrink-0 text-brand-500" /><span className="truncate">{place}</span><span className="shrink-0 tabular-nums">· ID {p.id}</span>
          </p>
          <h3 className={`mt-1 line-clamp-2 font-bold leading-snug text-ink ${list ? "text-[15px] sm:text-lg" : "min-h-[2.75em] text-[16px]"}`}>
            <Link href={p.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.title}</Link>
          </h3>
          <ul className="mt-3 grid grid-cols-3 gap-1.5" aria-label={t("Характеристики", "Key facts")}>
            <li className={tile}><b className="block truncate text-[14px] text-ink">{rooms}</b>{t("планировка", "layout")}</li>
            <li className={tile}><b className="block truncate text-[14px] tabular-nums text-ink">{area ? `${area} ${t("м²", "m²", { fa: "متر", de: "m²" })}` : "–"}</b>{t("площадь", "area")}</li>
            <li className={tile}><b className="block text-[14px] tabular-nums text-ink">{baths}</b>{t("санузлы", "bathrooms")}</li>
          </ul>
          {p.saving ? (
            <p className="mt-3 flex items-center gap-1.5 text-[13px] font-bold leading-snug text-permit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden><path d="M12 5v14m0 0 6-6m-6 6-6-6" /></svg>
              <span>{t("На ", "")}<Price value={p.saving} currency={p.currency} />{t(" дешевле похожих", " below similar")}</span>
            </p>
          ) : null}
          <div className="mt-auto flex items-center gap-2 pt-4">
            <p className="me-auto min-w-0 text-[20px] font-bold leading-none tabular-nums text-brand-500">
              {p.priceMax ? <span className="me-1 text-[13px] font-normal text-muted-ink">{t("от", "from")}</span> : null}
              <Price value={p.price} currency={p.currency} />
            </p>
            <a href={wa} target="_blank" rel="noopener" aria-label={t(`Спросить про ID ${p.id} в WhatsApp`, `Ask about ID ${p.id} on WhatsApp`, { fa: `پرسش دربارهٔ ID ${p.id} در واتساپ`, de: `Per WhatsApp nach ID ${p.id} fragen` })} className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-white transition-[filter] hover:brightness-95"><MessengerIcon name="whatsapp" /></a>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" aria-label="Telegram" className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2aabee] text-white transition-[filter] hover:brightness-95"><MessengerIcon name="telegram" /></a>
          </div>
        </div>
      </div>
      {/* Outside the link: a button inside an <a> is not allowed. */}
      <div className="absolute end-4 top-4 z-10"><FavButton id={p.id} /></div>
    </article>
  );
}

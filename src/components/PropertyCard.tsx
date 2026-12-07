import Image from "next/image";
import Link from "next/link";
import type { PropertyCard as Card } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { roomsLabel } from "@/lib/paths";
import { trIn } from "@/lib/lang";
import FavButton from "./FavButton";
import { FactIcon } from "./icons";

/** Coloured chips that always show: citizenship in red, residence permit in green. */
export const HIGHLIGHT: Record<string, string> = {
  "Под гражданство": "bg-alert text-white",
  "Под ВНЖ": "bg-permit text-white",
};
const CHIP_TAGS: [string, string, string][] = [
  ["Под Гражданство", "Под гражданство", "Citizenship"],
  ["Под ВНЖ", "Под ВНЖ", "Residence permit"],
];

/**
 * Catalogue teaser in the layout of azpo.ru: photo with the type flag, photo count and ID chip;
 * title, location, price, bedrooms / bathrooms / m², and an outlined "Подробнее" pill.
 * `list` draws the same card as a wide row (photo on the left).
 */
export default function PropertyCard({ p, priority = false, list = false }: { p: Card; priority?: boolean; list?: boolean }) {
  const lang = p.lang ?? "ru";
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const chips = CHIP_TAGS.filter(([tag]) => p.tags.includes(tag));
  const beds = p.bedKnown === false ? (p.bedMax ? `≤${p.bedMax}` : "–") : p.bedMax > p.bedMin ? `${p.bedMin}–${p.bedMax}` : String(p.bedMin);
  const baths = p.bathrooms ? (p.bathroomsMax && p.bathroomsMax > p.bathrooms ? `${p.bathrooms}–${p.bathroomsMax}` : String(p.bathrooms)) : "–";
  const area = p.area ? (p.areaMax && p.areaMax > p.area ? `${p.area}–${p.areaMax}` : String(p.area)) : null;
  const rooms = roomsLabel(p, lang);
  return (
    <article className="group relative h-full">
      <div className={`flex h-full overflow-hidden rounded-[20px] bg-white transition-shadow duration-300 ease-out group-hover:shadow-[0_18px_40px_-24px_rgb(22_52_87/0.55)] ${list ? "flex-row" : "flex-col"}`}>
        <Link href={p.href} tabIndex={-1} aria-hidden className={`relative block shrink-0 overflow-hidden bg-brand-100 ${list ? "w-[42%] sm:w-72 lg:w-80" : "aspect-[4/3] w-full"}`}>
          {p.images[0] && (
            <Image
              src={p.images[0]}
              alt={t(`${p.name} — фото`, `${p.name}, photo`)}
              fill
              priority={priority}
              sizes={list ? "(max-width: 640px) 42vw, 320px" : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 360px"}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          )}
          {p.badge && (
            <span className="absolute left-0 top-3 flex h-[25px] items-center rounded-r-[40px] bg-[#2E5A90AA] px-2.5 text-[13px] text-white backdrop-blur-sm">{p.badge}</span>
          )}
          <span className="absolute bottom-3 right-3 rounded-full bg-[#2E5A90AA] px-2 py-0.5 text-[11px] font-bold tabular-nums text-white backdrop-blur-sm">
            {p.photoCount} {t("фото", p.photoCount === 1 ? "photo" : "photos")}
          </span>
          <span className="absolute bottom-3 left-3 flex h-[28px] items-center gap-1 rounded-full bg-[linear-gradient(90deg,rgb(255_255_255/0.85),rgb(228_228_255/0.85)_70%)] px-2.5 text-xs font-bold tabular-nums text-[#333]">
            <FactIcon name="id" size={15} className="text-brand-500" />{p.id}
          </span>
        </Link>

        <div className={`flex min-w-0 flex-1 flex-col ${list ? "p-3 sm:p-5" : "px-3.5 pb-3.5 pt-3"}`}>
          <h3 className={`line-clamp-2 font-bold leading-snug text-ink ${list ? "text-[15px] sm:text-lg" : "min-h-[2.75em] text-[15px]"}`}>
            <Link href={p.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.title}</Link>
          </h3>
          <p className="mt-2 flex items-center gap-1.5 truncate text-[13px] text-muted">
            <FactIcon name="pin" size={15} className="shrink-0" />
            {cityName(p.city, lang)}{p.districtSlug ? <span className="truncate">&nbsp;·&nbsp;{districtName(p.districtSlug, p.district, lang)}</span> : null}
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-lg font-bold tabular-nums text-brand-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-sand"><FactIcon name="price" size={16} /></span>
            {p.priceMax ? <span className="-mr-1 text-xs font-normal text-muted">{t("от", "from")}</span> : null}
            {formatPrice(p.price, p.currency, lang)}
          </p>
          <ul className="mt-2.5 flex items-center gap-2.5 text-[13px] text-ink" aria-label={t("Характеристики", "Key facts")}>
            <li className="flex items-center gap-1" title={rooms || undefined}><FactIcon name="bed" size={18} className="text-brand-500" /><span className="sr-only">{t("Спальни", "Bedrooms")}: </span>{beds}</li>
            <li aria-hidden className="h-4 w-px bg-ink/30" />
            <li className="flex items-center gap-1"><FactIcon name="bath" size={18} className="text-brand-500" /><span className="sr-only">{t("Ванные", "Bathrooms")}: </span>{baths}</li>
            {area && (
              <>
                <li aria-hidden className="h-4 w-px bg-ink/30" />
                <li className="flex items-center gap-1 tabular-nums"><FactIcon name="area" size={18} className="text-brand-500" />{t("м²", "m²")}: {area}</li>
              </>
            )}
          </ul>
          {chips.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
              {chips.map(([, c, en]) => <span key={c} className={`rounded-full px-2.5 py-0.5 ${HIGHLIGHT[c]}`}>{lang === "en" ? en : c}</span>)}
            </div>
          )}
          {/* Spacer pushes the button down; the padding keeps a gap under the chips whatever the card height. */}
          <div className={`mt-auto ${list ? "pt-4 max-sm:hidden" : "pt-4"}`}>
            <span aria-hidden className={`flex h-10 items-center justify-center rounded-full border-2 border-brand-500 text-sm text-brand-500 transition-colors duration-200 group-hover:bg-brand-500 group-hover:text-white ${list ? "w-40" : "w-full"}`}>
              {t("Подробнее", "Details")}
            </span>
          </div>
        </div>
      </div>
      {/* Outside the link: a button inside an <a> is not allowed. */}
      <div className="absolute right-3 top-3 z-10"><FavButton id={p.id} /></div>
    </article>
  );
}

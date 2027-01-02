import Image from "next/image";
import Link from "next/link";
import type { PropertyCard as Card } from "@/lib/api";
import { CONTACTS, lineOf } from "@/lib/contacts";
import Price from "./Price";
import { cityName, districtName } from "@/lib/geo";
import { comma, trIn, type More } from "@/lib/lang";
import FavButton from "./FavButton";
import { FactIcon, MessengerIcon } from "./icons";
import { badgesOf } from "@/lib/badges";
import Badge from "./Badge";

/** Layouts of a project as chips: "Студия", "1+1" … from its bedroom range. */
function layouts(p: Card, t: (ru: string, en: string) => string) {
  if (!p.bedKnown) return [];
  const out: string[] = [];
  if (p.studio || p.bedMin === 0) out.push(t("Студия", "Studio"));
  for (let b = Math.max(1, p.bedMin); b <= Math.max(p.bedMin, p.bedMax); b++) out.push(`${b}+1`);
  return out;
}

/**
 * A residential complex in the "Новостройки" listing: wider than a flat's card, with the price range,
 * all layouts and "Планировки и цены", so it reads at once as a developer's project.
 */
export default function ComplexCard({ p, priority = false }: { p: Card; priority?: boolean }) {
  const lang = p.lang ?? "ru";
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const place = `${p.districtSlug ? `${districtName(p.districtSlug, p.district, lang)}${comma(lang)}` : ""}${cityName(p.city, lang)}`;
  const area = p.area ? (p.areaMax && p.areaMax > p.area ? t(`от ${p.area} до ${p.areaMax} м²`, `${p.area}–${p.areaMax} m²`, { fa: `${p.area} تا ${p.areaMax} متر مربع`, de: `${p.area}–${p.areaMax}\u00a0m²` }) : `${p.area} ${t("м²", "m²")}`) : null;
  const wa = `${lineOf(lang).whatsapp}?text=${encodeURIComponent(t(`Здравствуйте! Пришлите планировки и цены в комплексе ID ${p.id}`, `Hello! Please send the layouts and prices for complex ID ${p.id}`, { fa: `سلام! لطفاً نقشه‌ها و قیمت‌های مجتمع ID ${p.id} را بفرستید`, de: `Guten Tag! Bitte schicken Sie mir Grundrisse und Preise für die Wohnanlage ID ${p.id}` }))}`;
  const rooms = layouts(p, t);
  return (
    <article className="reveal group relative">
      <div className="grid overflow-hidden rounded-[30px] bg-white transition-shadow duration-300 ease-out group-hover:shadow-[0_18px_40px_-24px_rgb(22_52_87/0.55)] md:grid-cols-[1.1fr_1fr]">
        <Link href={p.href} tabIndex={-1} aria-hidden className="relative block min-h-[240px] overflow-hidden bg-brand-100 md:min-h-[320px]">
          {p.images[0] && <Image src={p.images[0]} alt={t(`${p.name} — фото`, `${p.name}, photo`, { fa: `${p.name}، عکس`, de: `${p.name}, Foto` })} fill priority={priority} sizes="(max-width: 768px) calc(100vw - 32px), 640px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />}
          <span className="absolute start-4 top-4 flex max-w-[calc(100%-4.5rem)] flex-wrap gap-1.5">
            <span className="rounded-full bg-white px-3 py-1 text-[12px] font-bold text-brand-700 shadow-sm">{t("Новостройка от застройщика", "New build from the developer")}</span>
            {badgesOf(p, 2, ["new"]).map((b) => <Badge key={b.key} b={b} lang={lang} accent={b.key === "hot"} />)}
          </span>
          <span className="absolute bottom-3 end-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[12px] font-bold tabular-nums text-white backdrop-blur-sm">{p.photoCount} {t("фото", p.photoCount === 1 ? "photo" : "photos")}</span>
        </Link>
        <div className="flex flex-col p-5 sm:p-7">
          <p className="flex items-center gap-1.5 text-[13px] text-slate-600"><FactIcon name="pin" size={14} className="shrink-0 text-brand-500" />{place}<span className="tabular-nums">· ID {p.id}</span></p>
          <h3 className="mt-1 text-[20px] font-bold leading-snug text-ink">
            <Link href={p.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.title}</Link>
          </h3>
          <p className="mt-3 text-[24px] font-bold leading-tight tabular-nums text-brand-500">
            {p.price ? <>{p.priceMax ? <span className="me-1 text-[15px] font-normal text-muted-ink">{t("от", "from")}</span> : null}<Price value={p.price} currency={p.currency} />{p.priceMax ? <span className="text-[16px] font-normal text-muted-ink"> – <Price value={p.priceMax} currency={p.currency} /></span> : null}</> : t("Цена по запросу", "Price on request")}
          </p>
          {area && <p className="mt-1 text-sm text-slate-600">{t("Площадь", "Area")}: {area}</p>}
          {rooms.length > 0 && (
            <>
              <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">{t("Планировки", "Layouts")}</p>
              <ul className="flex flex-wrap gap-1.5">{rooms.map((r) => <li key={r} className="rounded-full bg-sand px-3 py-1.5 text-[13px] font-bold tabular-nums text-brand-500">{r}</li>)}</ul>
            </>
          )}
          <ul className="mt-4 space-y-1.5 text-[14px] text-slate-700">
            <li className="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-permit" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t("Цены и планировки от застройщика", "Prices and layouts from the developer")}</li>
            <li className="flex items-center gap-2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-permit" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t("Условия рассрочки уточнит эксперт", "The expert will tell you the instalment terms")}</li>
          </ul>
          <div className="relative z-10 mt-auto flex gap-2 pt-5">
            <Link href={`${p.href}#layouts`} className="btn btn-primary !py-2.5 text-sm max-sm:flex-1">{t("Планировки и цены", "Layouts and prices")}</Link>
            <a href={wa} target="_blank" rel="noopener" className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#25d366] text-sm font-bold text-white transition-[filter] hover:brightness-95 max-sm:w-11 sm:px-4"><MessengerIcon name="whatsapp" /><span className="max-sm:sr-only">WhatsApp</span></a>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" aria-label="Telegram" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2aabee] text-white transition-[filter] hover:brightness-95"><MessengerIcon name="telegram" /></a>
          </div>
        </div>
      </div>
      <div className="absolute end-4 top-4 z-10"><FavButton id={p.id} /></div>
    </article>
  );
}

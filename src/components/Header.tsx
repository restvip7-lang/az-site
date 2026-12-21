"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { FavLink } from "./FavButton";
import { CONTACTS } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { useLang } from "@/lib/use-lang";
import LangSwitch from "./LangSwitch";
import CurrencySwitch from "./CurrencySwitch";
import { MessengerIcon } from "./icons";

export interface MenuCity { href: string; label: string; count: number; districts: { href: string; label: string }[] }
export interface MenuType { href: string; label: string; count: number }
export interface MenuPick { href: string; label: string; count: number }

/** Opens the property page by its number (the "Поиск ID" box of azpo.ru), in the phone menu. */
function IdSearch({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const lang = useLang();
  const [v, setV] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const id = v.replace(/\D/g, "");
        if (!id) return;
        setV("");
        onDone?.();
        router.push(`/${lang}/property-turkey/${id}/`);
      }}
      className="relative"
    >
      <label className="sr-only" htmlFor="id-search-m">{lang === "en" ? "Find a property by ID" : "Найти объект по ID"}</label>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input
        id="id-search-m"
        inputMode="numeric"
        autoComplete="off"
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={lang === "en" ? "Property ID, e.g. 1094" : "ID объекта, например 1094"}
        className="h-12 w-full rounded-full bg-sand pl-11 pr-4 text-[15px] text-ink outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-500"
      />
    </form>
  );
}

const navLink =
  "relative flex h-full items-center whitespace-nowrap text-[14px] font-bold text-ink transition-colors hover:text-brand-500 aria-[current=page]:text-brand-500 xl:text-[15px] " +
  "after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-brand-500 after:opacity-0 after:transition-opacity hover:after:opacity-100 aria-[current=page]:after:opacity-100";
const colTitle = "mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted";
const colLink = "flex items-baseline justify-between gap-3 py-1 text-[15px] text-ink transition-colors hover:text-brand-500";

/**
 * Two rows, as on the sites of large agencies: a thin brand strip with the offices, phone and messengers
 * (desktop only), then the white menu without arrows. "Купить" opens a full-width panel with cities,
 * areas, property types and ready-made collections. On a phone: logo, favourites, WhatsApp and the menu.
 */
export default function Header({ cities, types, picks, projects }: { cities: MenuCity[]; types: MenuType[]; picks: MenuPick[]; projects: number }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const lang = useLang();
  const en = lang === "en";
  const t = (ru: string, enText: string) => (en ? enText : ru);
  const R = routes(lang);
  const NAV = [
    { href: R.complexes, label: t("Новостройки", "New builds") },
    { href: R.service("citizenship"), label: t("Гражданство", "Citizenship") },
    { href: R.transfer, label: t("Трансфер", "Transfer") },
    { href: R.about, label: t("О компании", "About us") },
    ...(en ? [] : [{ href: R.blog, label: "Блог" }]),
    { href: R.contacts, label: t("Контакты", "Contacts") },
  ];
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const active = (href: string) => path.startsWith(href);
  const first = cities[0];

  return (
    <>
      <div className="hidden bg-brand-700 text-[13px] text-white/85 lg:block">
        <div className="mx-auto flex h-9 max-w-[1600px] items-center gap-5 px-6 2xl:px-[50px]">
          <span>{t("Офисы в Алании и Анталии · с 2003 года", "Offices in Alanya and Antalya · since 2003")}</span>
          <a href={CONTACTS.phoneHref} className="ml-auto flex items-center gap-1.5 font-bold tabular-nums text-white hover:text-sky"><MessengerIcon name="phone" size={14} />{CONTACTS.phone}</a>
          <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-white"><MessengerIcon name="whatsapp" size={14} />WhatsApp</a>
          <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-white"><MessengerIcon name="telegram" size={14} />Telegram</a>
          <CurrencySwitch dark />
          <LangSwitch dark className="!text-[11px]" />
        </div>
      </div>

      <header className={`sticky top-0 z-40 border-b border-line bg-white transition-shadow duration-300 ${scrolled || open ? "shadow-[0_8px_24px_-18px_rgb(22_52_87/0.5)]" : ""}`}>
        <div className="relative mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6 lg:h-[72px] xl:gap-8 2xl:px-[50px]">
          <Logo lang={lang} />
          <nav aria-label={t("Основное меню", "Main menu")} className="hidden h-full items-center gap-5 lg:flex xl:gap-7">
            <div className="group/menu flex h-full items-center">
              <Link href={R.sale} aria-haspopup="true" aria-current={active(R.catalog) ? "page" : undefined} className={navLink}>{t("Купить", "Buy")}</Link>
              <div className="invisible absolute inset-x-0 top-full -mt-px translate-y-1 opacity-0 transition-[opacity,translate,visibility] duration-200 ease-out group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100 motion-reduce:transition-none">
                <div className="mx-auto grid max-w-[1600px] grid-cols-[repeat(4,minmax(0,1fr))_280px] gap-8 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] 2xl:px-[50px]">
                  <nav aria-label={t("Города", "Cities")}>
                    <p className={colTitle}>{t("Города", "Cities")}</p>
                    {cities.slice(0, 7).map((c) => <Link key={c.href} href={c.href} className={`${colLink} font-bold`}>{c.label}<span className="text-sm font-normal tabular-nums text-muted">{c.count}</span></Link>)}
                  </nav>
                  {first && (
                    <nav aria-label={first.label}>
                      <p className={colTitle}>{t(`Районы: ${first.label}`, `Areas of ${first.label}`)}</p>
                      {first.districts.map((d) => <Link key={d.href} href={d.href} className={colLink}>{d.label}</Link>)}
                      <Link href={first.href} className={`${colLink} font-bold text-brand-500`}>{t("Все районы →", "All areas →")}</Link>
                    </nav>
                  )}
                  <nav aria-label={t("Тип недвижимости", "Property type")}>
                    <p className={colTitle}>{t("Тип", "Type")}</p>
                    {types.map((ty) => <Link key={ty.href} href={ty.href} className={colLink}>{ty.label}<span className="text-sm tabular-nums text-muted">{ty.count}</span></Link>)}
                  </nav>
                  <nav aria-label={t("Подборки", "Collections")}>
                    <p className={colTitle}>{t("Подборки", "Collections")}</p>
                    {picks.map((p) => <Link key={p.href} href={p.href} className={colLink}>{p.label}<span className="text-sm tabular-nums text-muted">{p.count}</span></Link>)}
                    <Link href={R.sale} className={`${colLink} font-bold text-brand-500`}>{t("Весь каталог →", "Whole catalogue →")}</Link>
                  </nav>
                  <Link href={R.complexes} className="group/promo relative h-full min-h-[200px] overflow-hidden rounded-[20px]">
                    <Image src="/img/types/pop1.webp" alt="" fill sizes="280px" className="object-cover transition-transform duration-500 group-hover/promo:scale-105" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(14_32_56/0.85))]" />
                    <span className="absolute inset-x-4 bottom-4 text-white">
                      <span className="block text-xs font-bold uppercase tracking-[0.18em] text-white/80">{t(`${projects} проектов`, `${projects} projects`)}</span>
                      <span className="mt-1 block text-lg font-bold leading-tight">{t("Новостройки от застройщиков →", "New builds from developers →")}</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={navLink}>{n.label}</Link>)}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <FavLink />
            <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp" className="icon-btn !h-10 !w-10 lg:hidden"><MessengerIcon name="whatsapp" /></a>
            <Link href={`${R.home}#consult`} className="btn btn-primary hidden !py-2.5 xl:inline-flex">{t("Подобрать объект", "Find me a property")}</Link>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-brand-500 lg:hidden"
              aria-label={open ? t("Закрыть меню", "Close menu") : t("Открыть меню", "Open menu")}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h10"} />
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 flex animate-fade flex-col overflow-y-auto bg-white px-4 pb-24 pt-4 lg:hidden">
            <IdSearch onDone={() => setOpen(false)} />
            <nav aria-label={t("Мобильное меню", "Mobile menu")} className="mt-2 flex flex-col divide-y divide-line">
              {[{ href: R.sale, label: t("Купить", "Buy") }, ...NAV].map((n) => (
                <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className="flex items-center justify-between py-3.5 text-[17px] font-bold text-ink aria-[current=page]:text-brand-500">
                  {n.label}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden className="text-brand-500"><path d="m9 6 6 6-6 6" /></svg>
                </Link>
              ))}
            </nav>
            <p className={`${colTitle} mt-5`}>{t("Города", "Cities")}</p>
            <ul className="flex flex-wrap gap-2">
              {cities.map((c) => (
                <li key={c.href}><Link href={c.href} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-2 text-sm text-brand-500">{c.label}<span className="text-xs text-muted">{c.count}</span></Link></li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Тип", "Type")}</p>
            <ul className="flex flex-wrap gap-2">
              {types.map((ty) => <li key={ty.href}><Link href={ty.href} className="inline-block rounded-full bg-sand px-3.5 py-2 text-sm text-brand-500">{ty.label}</Link></li>)}
            </ul>
            <div className="mt-6 grid grid-cols-3 gap-2 text-sm font-bold">
              <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#25d366] text-white"><MessengerIcon name="whatsapp" />WhatsApp</a>
              <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#2aabee] text-white"><MessengerIcon name="telegram" />Telegram</a>
              <a href={CONTACTS.phoneHref} className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-brand-500 text-white"><MessengerIcon name="phone" />{t("Звонок", "Call")}</a>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <a href={`mailto:${CONTACTS.email}`} className="text-slate-600">{CONTACTS.email}</a>
              <div className="flex items-center gap-2"><CurrencySwitch /><LangSwitch className="ring-1 ring-line" /></div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

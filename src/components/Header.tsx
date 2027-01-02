"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { FavLink } from "./FavButton";
import { CONTACTS, OFFICE_HOURS, lineOf } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { useLang } from "@/lib/use-lang";
import { GER_LANGS } from "@/lib/i18n";
import LangSwitch from "./LangSwitch";
import CurrencySwitch from "./CurrencySwitch";
import { MessengerIcon } from "./icons";
import { comma, trIn, type More } from "@/lib/lang";
import { onlyDigits } from "@/lib/digits";

export interface MenuCity { href: string; label: string; count: number; districts: { href: string; label: string }[] }
export interface MenuType { href: string; label: string; count: number }
export interface MenuPick { href: string; label: string; count: number }
export interface MenuService { slug: string; href: string; label: string; hint: string }

/** Line icons of the services menu (24×24, stroke). */
const SERVICE_ICON: Record<string, string> = {
  "viewing-tour": "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  "online-viewing": "M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5zM15 10.5l6-3.5v10l-6-3.5",
  "due-diligence": "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3zm-3 9 2 2 4-4",
  "legal-consultation": "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  "residence-permit": "M3 6h18v12H3zM8.5 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.5 16c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 13.5h3",
  "after-sales": "M4 11 12 4l8 7v9H4zM9.5 20v-5h5v5",
  "sell-property": "M3.5 12.5 12 4h7a1 1 0 0 1 1 1v7l-8.5 8.5a1.4 1.4 0 0 1-2 0l-6-6a1.4 1.4 0 0 1 0-2zM16 8.5h.01",
  transfer: "M4 13l2-6h12l2 6v4H4zM4 13h16M6 17v2M18 17v2M7.5 15h.01M16.5 15h.01",
  about: "M4 21V6l8-3v18M12 9l8 3v9M2.5 21h19M8 9h.01M8 13h.01M8 17h.01M16 15h.01M16 18h.01",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c1.7.9 2.7 2.6 3 5",
  reviews: "M4 5h16v11h-8l-4.5 4v-4H4zM12 7.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z",
  office: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  careers: "M3.5 8h17v11.5h-17zM9 8V5h6v3M3.5 13h17M12 12v2",
  guide: "M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20",
  calc: "M5.5 3.5h13v17h-13zM8.5 7h7v3h-7zM8.7 13.5h.01M12 13.5h.01M15.3 13.5h.01M8.7 17h.01M12 17h.01M15.3 17h.01",
  taxes: "M5 4v16l2.3-1.5L9.7 20l2.3-1.5 2.3 1.5 2.4-1.5L19 20V4l-2.3 1.5L14.3 4 12 5.5 9.7 4 7.3 5.5zM9 14.5l6-5M9.2 9.7h.01M14.8 14.3h.01",
  tapu: "M4 4.5h16v11H4zM7.5 8.5h9M7.5 11.5h4M15.5 13.5a2.2 2.2 0 1 0 0 .01M14 15.5V21l1.5-1 1.5 1v-5.5",
  aidat: "M12 3.5s5.5 5.8 5.5 10a5.5 5.5 0 0 1-11 0c0-4.2 5.5-10 5.5-10zM9.5 14a2.5 2.5 0 0 0 2.5 2.5",
  mortgage: "M3.5 9.5 12 4l8.5 5.5zM5.5 9.5V18M10 9.5V18M14 9.5V18M18.5 9.5V18M3.5 20.5h17",
  areas: "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14",
  prices: "M4 20.5h16.5M6 17v-5M11 17V8M16 17v-7M4.5 7.5l5-4 5 3.5 5-4",
  germany: "M4 20.5V10l8-6.5 8 6.5v10.5zM4 13h16M8.5 13v7.5M15.5 13v7.5M8.5 13l7 7.5M15.5 13l-7 7.5",
  kazakhstan: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  contacts: "M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z",
};

export function ServiceIcon({ slug, className = "" }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={SERVICE_ICON[slug] ?? SERVICE_ICON["due-diligence"]} />
    </svg>
  );
}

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
        const id = onlyDigits(v);
        if (!id) return;
        setV("");
        onDone?.();
        router.push(`/${lang}/property-turkey/${id}/`);
      }}
      className="relative"
    >
      <label className="sr-only" htmlFor="id-search-m">{trIn(lang, "Найти объект по ID", "Find a property by ID")}</label>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-ink"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input
        id="id-search-m"
        inputMode="numeric"
        autoComplete="off"
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={trIn(lang, "ID объекта, например 1094", "Property ID, e.g. 1094")}
        className="h-12 w-full rounded-full bg-sand ps-11 pe-4 text-[15px] text-ink outline-none placeholder:text-muted-ink focus:ring-2 focus:ring-brand-500"
      />
    </form>
  );
}

type Panel = "menu" | "svc" | "gd" | "co" | "ct";
const navLink =
  "relative flex h-full items-center whitespace-nowrap text-[14px] font-bold text-ink transition-colors hover:text-brand-500 aria-[current=page]:text-brand-500 xl:text-[15px] " +
  "after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-brand-500 after:opacity-0 after:transition-opacity hover:after:opacity-100 aria-[current=page]:after:opacity-100";
const colTitle = "mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted-ink";
const panel =
  "invisible absolute inset-x-0 top-full -mt-px translate-y-1 opacity-0 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none";
const colLink = "flex items-baseline justify-between gap-3 py-1 text-[15px] text-ink transition-colors hover:text-brand-500";
const showMenu = "group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100";
const showGd = "group-focus-within/gd:visible group-focus-within/gd:translate-y-0 group-focus-within/gd:opacity-100 group-hover/gd:visible group-hover/gd:translate-y-0 group-hover/gd:opacity-100";
const showCo = "group-focus-within/co:visible group-focus-within/co:translate-y-0 group-focus-within/co:opacity-100 group-hover/co:visible group-hover/co:translate-y-0 group-hover/co:opacity-100";
const showCt = "group-focus-within/ct:visible group-focus-within/ct:translate-y-0 group-focus-within/ct:opacity-100 group-hover/ct:visible group-hover/ct:translate-y-0 group-hover/ct:opacity-100";
const showSvc = "group-focus-within/svc:visible group-focus-within/svc:translate-y-0 group-focus-within/svc:opacity-100 group-hover/svc:visible group-hover/svc:translate-y-0 group-hover/svc:opacity-100";

/** An entry of the services and company panels: icon, name and a short hint. */
function PanelTile({ slug, href, label, hint, current }: MenuService & { current: boolean }) {
  return (
    <li>
      <Link href={href} aria-current={current ? "page" : undefined} className="group/s flex h-full items-start gap-3 rounded-[16px] p-3 transition-colors hover:bg-sand">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-sand text-brand-500 transition-colors group-hover/s:bg-brand-500 group-hover/s:text-white"><ServiceIcon slug={slug} /></span>
        <span>
          <span className="block font-bold leading-snug text-ink transition-colors group-hover/s:text-brand-500">{label}</span>
          {hint && <span className="mt-0.5 block text-sm leading-snug text-muted-ink">{hint}</span>}
        </span>
      </Link>
    </li>
  );
}

/** A photo card at the end of a panel. */
function PanelPhoto({ href, src, over, title, className = "" }: { href: string; src: string; over: string; title: string; className?: string }) {
  return (
    <Link href={href} className={`group/promo relative h-full min-h-[200px] overflow-hidden rounded-[20px] ${className}`}>
      <Image src={src} alt="" fill sizes="360px" className="object-cover transition-transform duration-500 group-hover/promo:scale-105" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(14_32_56/0.85))]" />
      <span className="absolute inset-x-4 bottom-4 text-white">
        <span className="block text-sm text-white/85">{over}</span>
        <span className="mt-1 block text-lg font-bold leading-tight">{title.replace(/ ([→←])/, "\u00a0$1")}</span>
      </span>
    </Link>
  );
}

/**
 * Two rows, as on the sites of large agencies: a thin brand strip with the offices, phone and messengers
 * (desktop only), then the white menu without arrows. "Купить" opens a full-width panel with cities,
 * areas, property types and ready-made collections. On a phone: logo, favourites, WhatsApp and the menu.
 */
export default function Header({ cities, types, picks, projects, services, guide, vacancies }: { cities: MenuCity[]; types: MenuType[]; picks: MenuPick[]; projects: number; services: MenuService[]; guide: MenuService[]; vacancies: number }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // A desktop panel opens on hover and focus; after a click on its link (or Esc) it stays shut until the pointer leaves.
  const [shut, setShut] = useState<Panel | null>(null);
  const close = (g: Panel) => {
    setShut(g);
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const dropdown = (g: Panel) => ({
    onClick: (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest("a")) close(g); },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Escape") close(g); },
    onMouseLeave: () => setShut(null),
  });
  const path = usePathname();
  const lang = useLang();
  const en = lang === "en";
  const t = (ru: string, enText: string, more?: More) => trIn(lang, ru, enText, more);
  const R = routes(lang);
  const NAV = [
    { href: R.complexes, label: t("Новостройки", "New builds") },
    { href: R.service("citizenship"), label: t("Гражданство", "Citizenship") },
  ];
  const COMPANY: MenuService[] = [
    { slug: "about", href: R.about, label: t("О компании", "About us"), hint: t("Кто мы и как работаем", "Who we are and how we work") },
    { slug: "team", href: R.team, label: t("Команда", "Team"), hint: t("Специалисты и их контакты", "Our people and their contacts") },
    { slug: "reviews", href: R.reviews, label: t("Отзывы", "Reviews"), hint: t("Истории клиентов и оценки на картах", "Client stories and map ratings") },
    { slug: "careers", href: R.careers, label: t("Вакансии", "Careers"), hint: vacancies ? t(`Открыто: ${vacancies}`, `Open now: ${vacancies}`, { fa: `موقعیت‌های شغلی: ${vacancies}`, de: `Offene Stellen: ${vacancies}` }) : t("Можно прислать резюме", "Send us your CV") },
  ];
  const OFFICES = CONTACTS.offices.map((o) => ({ slug: "office", href: R.office(o.id), label: t(`Офис в ${o.cityIn}`, `${o.cityEn} office`, { fa: `دفتر ${trIn(lang, o.city, o.cityEn)}`, de: `Büro ${o.cityEn}` }), hint: t(o.hint.ru, o.hint.en) }));
  const NAV_END = en ? [] : [{ href: R.blog, label: t("Блог", "Blog") }];
  const CONTACT = { href: R.contacts, label: t("Контакты", "Contacts") };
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
  const inServices = (active(R.services) && !active(R.service("citizenship"))) || active(R.transfer);
  const first = cities[0];

  return (
    <>
      <div className="hidden bg-brand-700 text-[13px] text-white/85 lg:block">
        <div className="mx-auto flex h-9 max-w-[1600px] items-center gap-5 px-6 2xl:px-[50px]">
          <span>{t("Офисы в Алании и Анталии · с 2003 года", "Offices in Alanya and Antalya · since 2003")}</span>
          <a href={lineOf(lang).phoneHref} className="ms-auto flex items-center gap-1.5 font-bold tabular-nums text-white hover:text-sky"><MessengerIcon name="phone" size={14} /><span dir="ltr">{lineOf(lang).phone}</span></a>
          <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-white"><MessengerIcon name="whatsapp" size={14} />WhatsApp</a>
          <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="flex items-center gap-1.5 hover:text-white"><MessengerIcon name="telegram" size={14} />Telegram</a>
          <CurrencySwitch dark />
          <LangSwitch dark className="!text-[11px]" />
        </div>
      </div>

      <header className={`sticky top-0 z-40 border-b border-line bg-white transition-shadow duration-300 ${scrolled || open ? "shadow-[0_8px_24px_-18px_rgb(22_52_87/0.5)]" : ""}`}>
        <div className="relative mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 sm:px-6 lg:h-[72px] xl:gap-8 2xl:px-[50px]">
          <Logo lang={lang} />
          <nav aria-label={t("Основное меню", "Main menu")} className="hidden h-full items-center gap-5 lg:flex min-[1380px]:gap-7">
            <div className="group/menu flex h-full items-center" {...dropdown("menu")}>
              <Link href={R.sale} aria-haspopup="true" aria-current={active(R.catalog) ? "page" : undefined} className={navLink}>{t("Купить", "Buy")}</Link>
              <div className={`${panel} ${shut === "menu" ? "" : showMenu}`}>
                <div className="mx-auto grid max-w-[1600px] grid-cols-[repeat(4,minmax(0,1fr))_280px] gap-8 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] 2xl:px-[50px]">
                  <nav aria-label={t("Города", "Cities")}>
                    <p className={colTitle}>{t("Города", "Cities")}</p>
                    {cities.slice(0, 7).map((c) => <Link key={c.href} href={c.href} className={`${colLink} font-bold`}>{c.label}<span className="text-sm font-normal tabular-nums text-muted-ink">{c.count}</span></Link>)}
                  </nav>
                  {first && (
                    <nav aria-label={first.label}>
                      <p className={colTitle}>{t(`Районы: ${first.label}`, `Areas of ${first.label}`, { fa: `محله‌های ${first.label}`, de: `Stadtteile von ${first.label}` })}</p>
                      {first.districts.map((d) => <Link key={d.href} href={d.href} className={colLink}>{d.label}</Link>)}
                      <Link href={first.href} className={`${colLink} font-bold text-brand-500`}>{t("Все районы →", "All areas →")}</Link>
                    </nav>
                  )}
                  <nav aria-label={t("Тип недвижимости", "Property type")}>
                    <p className={colTitle}>{t("Тип", "Type")}</p>
                    {types.map((ty) => <Link key={ty.href} href={ty.href} className={colLink}>{ty.label}<span className="text-sm tabular-nums text-muted-ink">{ty.count}</span></Link>)}
                  </nav>
                  <nav aria-label={t("Подборки", "Collections")}>
                    <p className={colTitle}>{t("Подборки", "Collections")}</p>
                    {picks.map((p) => <Link key={p.href} href={p.href} className={colLink}>{p.label}<span className="text-sm tabular-nums text-muted-ink">{p.count}</span></Link>)}
                    <Link href={R.sale} className={`${colLink} font-bold text-brand-500`}>{t("Весь каталог →", "Whole catalogue →")}</Link>
                  </nav>
                  <Link href={R.complexes} className="group/promo relative h-full min-h-[200px] overflow-hidden rounded-[20px]">
                    <Image src="/img/types/pop1.webp" alt="" fill sizes="280px" className="object-cover transition-transform duration-500 group-hover/promo:scale-105" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(14_32_56/0.85))]" />
                    <span className="absolute inset-x-4 bottom-4 text-white">
                      <span className="block text-xs font-bold uppercase tracking-[0.18em] text-white/80">{t(`${projects} проектов`, `${projects} projects`, { fa: `${projects} پروژه`, de: `${projects} Projekte` })}</span>
                      <span className="mt-1 block text-lg font-bold leading-tight">{t("Новостройки от застройщиков →", "New builds from developers →")}</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={navLink}>{n.label}</Link>)}
            <div className="group/svc flex h-full items-center" {...dropdown("svc")}>
              <Link href={R.services} aria-haspopup="true" aria-current={inServices ? "page" : undefined} className={navLink}>{t("Услуги", "Services")}</Link>
              <div className={`${panel} ${shut === "svc" ? "" : showSvc}`}>
                <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_300px] gap-8 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] 2xl:px-[50px]">
                  <div>
                    <p className={colTitle}>{t("Услуги AZPO", "AZPO services")}</p>
                    <ul className="grid grid-cols-2 gap-1 xl:grid-cols-4">
                      {services.map((sv) => <PanelTile key={sv.href} {...sv} current={active(sv.href)} />)}
                    </ul>
                    <div className="mt-4 flex gap-6 border-t border-line px-3 pt-4 text-[15px] font-bold">
                      <Link href={R.services} className="text-brand-500 transition-colors hover:text-brand-700">{t("Все услуги →", "All services →")}</Link>
                    </div>
                  </div>
                  <Link href={R.transfer} className="group/promo relative h-full min-h-[220px] overflow-hidden rounded-[20px]">
                    <Image src="/img/transfer/vip-minivan.webp" alt="" fill sizes="300px" className="object-cover object-[50%_62%] transition-transform duration-500 group-hover/promo:scale-105" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(14_32_56/0.85))]" />
                    <span className="absolute inset-x-4 bottom-4 text-white">
                      <span className="block text-xs font-bold uppercase tracking-[0.18em] text-white/80">{t("Mercedes · лицензия", "Mercedes · licensed")}</span>
                      <span className="mt-1 block text-lg font-bold leading-tight">{t("VIP-трансфер из аэропорта →", "VIP airport transfer →")}</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            <div className="group/gd flex h-full items-center" {...dropdown("gd")}>
              <Link href={R.guide} aria-haspopup="true" aria-current={active(R.guide) || active(R.faq) ? "page" : undefined} className={navLink}>{t("Покупателю", "Guide")}</Link>
              <div className={`${panel} ${shut === "gd" ? "" : showGd}`}>
                <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_300px] gap-8 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] 2xl:px-[50px]">
                  <div>
                    <p className={colTitle}>{t("Справочник покупателя", "Buyer's guide")}</p>
                    <ul className="grid grid-cols-2 gap-1 xl:grid-cols-3">
                      {guide.map((g) => <PanelTile key={g.href} {...g} current={path === g.href} />)}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-line px-3 pt-4 text-[15px] font-bold text-brand-500 [&_a]:transition-colors [&_a:hover]:text-brand-700">
                      <Link href={R.prices}>{t("Цены по городам и районам →", "Prices by city and district →")}</Link>
                      <Link href={R.areas}>{t("Районы Анталии →", "Areas of Antalya →")}</Link>
                      {!en && <Link href={`${R.blog}area-guides/#compare`}>{t("Районы Алании →", "Areas of Alanya →")}</Link>}
                      {lang === "ru" && <Link href={R.kazakhstan}>Гражданам Казахстана →</Link>}
                      {GER_LANGS.includes(lang) && <Link href={R.germany}>{t("Покупателям из Германии", "Buyers from Germany", { de: "Käufer aus Deutschland" })} →</Link>}
                      {!en && <Link href={R.faq}>{t("Вопросы и ответы →", "Questions and answers →")}</Link>}
                    </div>
                  </div>
                  <PanelPhoto href={`${R.guidePage("costs")}#calc`} src="/img/dest/alanya.webp" over={t("Налоги, кадастр, перевод, страховка", "Taxes, land registry, translation, insurance")} title={t("Посчитать расходы на покупку →", "Count the cost of buying →")} />
                </div>
              </div>
            </div>
            <div className="group/co flex h-full items-center" {...dropdown("co")}>
              <Link href={R.about} aria-haspopup="true" aria-current={COMPANY.some((c) => active(c.href)) ? "page" : undefined} className={navLink}>{t("О компании", "About us")}</Link>
              <div className={`${panel} ${shut === "co" ? "" : showCo}`}>
                <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_300px] gap-8 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] 2xl:px-[50px]">
                  <div>
                    <p className={colTitle}>{t("Компания", "Company")}</p>
                    <ul className="grid grid-cols-2 gap-1">
                      {COMPANY.map((c) => <PanelTile key={c.href} {...c} current={active(c.href)} />)}
                    </ul>
                  </div>
                  <PanelPhoto href={R.team} src="/img/about/cover.webp" over={t("Специалисты в Алании и Анталии", "Our people in Alanya and Antalya")} title={t("Познакомьтесь с командой →", "Meet the team →")} className="!min-h-[180px]" />
                </div>
              </div>
            </div>
            {NAV_END.map((n) => <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={navLink}>{n.label}</Link>)}
            <div className="group/ct flex h-full items-center" {...dropdown("ct")}>
              <Link href={CONTACT.href} aria-haspopup="true" aria-current={active(CONTACT.href) ? "page" : undefined} className={navLink}>{CONTACT.label}</Link>
              <div className={`${panel} ${shut === "ct" ? "" : showCt}`}>
                <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_300px_300px] gap-6 rounded-b-[30px] border-t border-line bg-white px-6 py-7 shadow-[0_30px_50px_-30px_rgb(22_52_87/0.45)] xl:grid-cols-[minmax(0,1fr)_360px_360px] 2xl:px-[50px]">
                  <div>
                    <p className={colTitle}>{CONTACT.label}</p>
                    <ul className="grid max-w-md gap-1">
                      <PanelTile slug="contacts" href={CONTACT.href} label={t("Все контакты", "All contacts")} hint={t("Телефон, мессенджеры и форма", "Phone, messengers and a form")} current={path === CONTACT.href} />
                      {OFFICES.map((o) => <PanelTile key={o.href} slug={o.slug} href={o.href} label={o.label} hint={o.hint} current={active(o.href)} />)}
                    </ul>
                  </div>
                  {CONTACTS.offices.map((o, i) => <PanelPhoto key={o.id} href={OFFICES[i].href} src={o.photo} over={OFFICE_HOURS.map((h) => `${trIn(lang, h.ru, h.en)} ${h.opens}–${h.closes}`).join(comma(lang))} title={`${OFFICES[i].label} →`} className="!min-h-[220px]" />)}
                </div>
              </div>
            </div>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <FavLink />
            <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp" className="icon-btn !h-10 !w-10 lg:hidden"><MessengerIcon name="whatsapp" /></a>
            <Link href={`${R.home}#consult`} className="btn btn-primary hidden whitespace-nowrap !px-5 !py-2.5 xl:inline-flex min-[1380px]:!px-[1.6rem]">{t("Подобрать объект", "Find me a property")}</Link>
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
              {[{ href: R.sale, label: t("Купить", "Buy") }, ...NAV, { href: R.services, label: t("Услуги", "Services") }, { href: R.guide, label: t("Покупателю", "Buyer's guide") }, COMPANY[0], ...NAV_END, CONTACT].map((n) => (
                <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className="flex items-center justify-between py-3.5 text-[17px] font-bold text-ink aria-[current=page]:text-brand-500">
                  {n.label}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden className="text-brand-500"><path d="m9 6 6 6-6 6" /></svg>
                </Link>
              ))}
            </nav>
            <p className={`${colTitle} mt-5`}>{t("Услуги", "Services")}</p>
            <ul className="grid grid-cols-2 gap-2">
              {services.map((sv) => (
                <li key={sv.href}>
                  <Link href={sv.href} className="flex h-full items-center gap-2.5 rounded-[16px] bg-sand px-3 py-2.5 text-sm font-bold leading-snug text-ink">
                    <ServiceIcon slug={sv.slug} className="h-[18px] w-[18px] shrink-0 text-brand-500" />{sv.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Справочник покупателя", "Buyer's guide")}</p>
            <ul className="grid grid-cols-2 gap-2">
              {[...guide, { href: R.prices, slug: "prices", label: t("Цены по городам", "Prices by city") }, { href: R.areas, slug: "areas", label: t("Районы Анталии", "Areas of Antalya") }, ...(lang !== "ru" ? [] : [{ href: R.kazakhstan, slug: "kazakhstan", label: "Гражданам Казахстана" }]), ...(GER_LANGS.includes(lang) ? [{ href: R.germany, slug: "germany", label: t("Покупателям из Германии", "Buyers from Germany", { de: "Käufer aus Deutschland" }) }] : [])].map((sv) => (
                <li key={sv.href}>
                  <Link href={sv.href} className="flex h-full items-center gap-2.5 rounded-[16px] bg-sand px-3 py-2.5 text-sm font-bold leading-snug text-ink">
                    <ServiceIcon slug={sv.slug} className="h-[18px] w-[18px] shrink-0 text-brand-500" />{sv.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Компания", "Company")}</p>
            <ul className="grid grid-cols-2 gap-2">
              {COMPANY.slice(1).map((sv) => (
                <li key={sv.href}>
                  <Link href={sv.href} className="flex h-full items-center gap-2.5 rounded-[16px] bg-sand px-3 py-2.5 text-sm font-bold leading-snug text-ink">
                    <ServiceIcon slug={sv.slug} className="h-[18px] w-[18px] shrink-0 text-brand-500" />{sv.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Наши офисы", "Our offices")}</p>
            <ul className="grid grid-cols-2 gap-2">
              {OFFICES.map((o) => (
                <li key={o.href}>
                  <Link href={o.href} className="flex h-full items-center gap-2.5 rounded-[16px] bg-sand px-3 py-2.5 text-sm font-bold leading-snug text-ink">
                    <ServiceIcon slug={o.slug} className="h-[18px] w-[18px] shrink-0 text-brand-500" />{o.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Города", "Cities")}</p>
            <ul className="flex flex-wrap gap-2">
              {cities.map((c) => (
                <li key={c.href}><Link href={c.href} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-2 text-sm text-brand-500">{c.label}<span className="text-xs text-muted-ink">{c.count}</span></Link></li>
              ))}
            </ul>
            <p className={`${colTitle} mt-5`}>{t("Тип", "Type")}</p>
            <ul className="flex flex-wrap gap-2">
              {types.map((ty) => <li key={ty.href}><Link href={ty.href} className="inline-block rounded-full bg-sand px-3.5 py-2 text-sm text-brand-500">{ty.label}</Link></li>)}
            </ul>
            <div className="mt-6 grid grid-cols-3 gap-2 text-sm font-bold">
              <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#25d366] text-white"><MessengerIcon name="whatsapp" />WhatsApp</a>
              <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[#2aabee] text-white"><MessengerIcon name="telegram" />Telegram</a>
              <a href={lineOf(lang).phoneHref} className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-brand-500 text-white"><MessengerIcon name="phone" />{t("Звонок", "Call")}</a>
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

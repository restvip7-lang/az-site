"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { FavLink } from "./FavButton";
import { CONTACTS } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { useLang } from "@/lib/use-lang";
import LangSwitch from "./LangSwitch";
import { MessengerIcon } from "./icons";

export interface MenuCity { href: string; label: string; count: number; districts: { href: string; label: string }[] }
export interface MenuType { href: string; label: string; count: number }

const link = "flex items-center gap-1 whitespace-nowrap py-2 text-[13px] font-bold text-brand-500 transition-colors hover:text-sky aria-[current=page]:text-sky xl:text-sm";
const panel = "invisible absolute left-0 top-full z-50 translate-y-1 pt-3 opacity-0 transition-[opacity,translate,visibility] duration-200 ease-out group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100 motion-reduce:transition-none";

function Chevron() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className="transition-transform duration-200 group-hover/menu:rotate-180"><path d="m6 9 6 6 6-6" /></svg>;
}

/** "Поиск ID": the box azpo.ru has in its header; opens the property page by its number. */
function IdSearch({ onDone, wide = false }: { onDone?: () => void; wide?: boolean }) {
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
      className={wide ? "w-full" : ""}
    >
      <label className="sr-only" htmlFor={wide ? "id-search-m" : "id-search"}>{lang === "en" ? "Find a property by ID" : "Найти объект по ID"}</label>
      <input
        id={wide ? "id-search-m" : "id-search"}
        inputMode="numeric"
        autoComplete="off"
        value={v}
        onChange={(e) => setV(e.target.value)}
        placeholder={lang === "en" ? "Search ID" : "Поиск ID"}
        className={`h-9 rounded-full bg-white px-4 text-center text-sm text-brand-500 shadow-[0_0_0_3px_rgb(255_255_255/0.6)] outline-none transition-shadow placeholder:text-brand-500 focus:shadow-[0_0_0_2px_var(--color-brand-500)] ${wide ? "h-11 w-full" : "w-28"}`}
      />
    </form>
  );
}

export default function Header({ cities, types }: { cities: MenuCity[]; types: MenuType[] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const lang = useLang();
  const en = lang === "en";
  const R = routes(lang);
  const NAV = [
    { href: R.sale, label: en ? "Buy property" : "Купить недвижимость" },
    { href: R.about, label: en ? "About us" : "О нас" },
    ...(en ? [] : [{ href: R.blog, label: "Блог" }]),
    { href: R.contacts, label: en ? "Contacts" : "Контакты" },
    { href: R.service("citizenship"), label: en ? "Citizenship" : "Гражданство" },
  ];
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const active = (href: string) => path.startsWith(href);

  return (
    <header className={`sticky top-0 z-40 rounded-b-[10px] transition-[background-color,box-shadow] duration-300 ${scrolled || open ? "bg-sand/90 shadow-[0_6px_24px_-16px_rgb(22_52_87/0.45)] backdrop-blur-xl" : "bg-sand"}`}>
      <div className="mx-auto flex h-[64px] max-w-[1600px] items-center gap-4 px-4 sm:px-6 2xl:px-[50px]">
        <Logo lang={lang} />
        <nav aria-label={en ? "Main menu" : "Основное меню"} className="ml-2 hidden items-center gap-4 lg:flex xl:gap-5">
          <div className="group/menu relative">
            <Link href={R.sale} aria-haspopup="true" className={link}>{en ? "Property type" : "Тип недвижимости"} <Chevron /></Link>
            <div className={panel}>
              <ul className="w-64 rounded-[20px] bg-white p-3 shadow-[0_24px_50px_-24px_rgb(22_52_87/0.45)] ring-1 ring-brand-500/10">
                {types.map((t) => (
                  <li key={t.href}>
                    <Link href={t.href} className="flex items-center justify-between rounded-full px-3 py-2 text-sm text-ink transition-colors hover:bg-sand hover:text-brand-500">
                      {t.label}<span className="text-xs tabular-nums text-muted">{t.count}</span>
                    </Link>
                  </li>
                ))}
                <li className="mt-1 border-t border-line pt-1">
                  <Link href={R.complexes} className="flex rounded-full px-3 py-2 text-sm font-bold text-brand-500 transition-colors hover:bg-sand">{en ? "New builds from developers" : "Новостройки от застройщиков"}</Link>
                </li>
              </ul>
            </div>
          </div>
          <Link href={NAV[0].href} aria-current={active(R.catalog) ? "page" : undefined} className={link}>{NAV[0].label}</Link>
          <div className="group/menu relative">
            <Link href={R.catalog} aria-haspopup="true" className={link}>{en ? "Cities" : "Города"} <Chevron /></Link>
            <div className={`${panel} -left-40`}>
              <div className="grid w-[min(92vw,720px)] grid-cols-3 gap-x-6 gap-y-5 rounded-[20px] bg-white p-6 shadow-[0_24px_50px_-24px_rgb(22_52_87/0.45)] ring-1 ring-brand-500/10">
                {cities.map((c) => (
                  <div key={c.href}>
                    <Link href={c.href} className="flex items-baseline gap-2 font-bold text-ink transition-colors hover:text-brand-500">
                      {c.label}<span className="text-xs tabular-nums text-muted">{c.count}</span>
                    </Link>
                    {c.districts.length > 0 && (
                      <ul className="mt-1.5 space-y-1 text-sm">
                        {c.districts.map((d) => (
                          <li key={d.href}><Link href={d.href} className="text-slate-600 transition-colors hover:text-brand-500">{d.label}</Link></li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          {NAV.slice(1).map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className={link}>{n.label}</Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden xl:block"><IdSearch /></div>
          <LangSwitch />
          <FavLink />
          <a href={CONTACTS.phoneHref} aria-label={en ? `Call ${CONTACTS.phone}` : `Позвонить: ${CONTACTS.phone}`} className="icon-btn hidden md:inline-flex"><MessengerIcon name="phone" /></a>
          <a href={CONTACTS.telegram} target="_blank" rel="noopener" aria-label="Telegram" className="icon-btn"><MessengerIcon name="telegram" /></a>
          <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp" className="icon-btn"><MessengerIcon name="whatsapp" /></a>
          <button
            className="icon-btn lg:hidden"
            aria-label={open ? (en ? "Close menu" : "Закрыть меню") : en ? "Open menu" : "Открыть меню"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h12M4 17h8"} />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[64px] z-40 flex animate-fade flex-col overflow-y-auto bg-sand px-5 pb-24 pt-4 lg:hidden">
          <IdSearch wide onDone={() => setOpen(false)} />
          <nav aria-label={en ? "Mobile menu" : "Мобильное меню"} className="mt-4 flex flex-col rounded-[20px] bg-white px-5 py-2">
            {[...NAV, { href: R.complexes, label: en ? "New builds" : "Новостройки" }, { href: R.services, label: en ? "Services" : "Услуги" }].map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined} className="flex items-center justify-between border-b border-line py-3.5 text-base font-bold text-brand-500 last:border-0 aria-[current=page]:text-sky">
                {n.label}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
              </Link>
            ))}
          </nav>
          <p className="mb-2 mt-6 text-sm font-bold text-ink">{en ? "Cities" : "Города"}</p>
          <ul className="flex flex-wrap gap-2">
            {cities.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm text-brand-500">{c.label}<span className="text-xs text-muted">{c.count}</span></Link>
              </li>
            ))}
          </ul>
          <p className="mb-2 mt-6 text-sm font-bold text-ink">{en ? "Property type" : "Тип недвижимости"}</p>
          <ul className="flex flex-wrap gap-2">
            {types.map((t) => (
              <li key={t.href}><Link href={t.href} className="inline-block rounded-full bg-white px-4 py-2 text-sm text-brand-500">{t.label}</Link></li>
            ))}
          </ul>
          <div className="mt-8 grid gap-2">
            <a href={CONTACTS.phoneHref} className="text-xl font-bold tabular-nums text-brand-500">{CONTACTS.phone}</a>
            <a href={`mailto:${CONTACTS.email}`} className="text-slate-600">{CONTACTS.email}</a>
          </div>
        </div>
      )}
    </header>
  );
}

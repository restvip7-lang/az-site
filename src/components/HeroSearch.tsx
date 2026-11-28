"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

export interface HeroOptions {
  cities: { value: string; label: string }[];
  /** Districts of each city with their object counts, keyed by city slug. */
  districts: Record<string, { value: string; label: string }[]>;
  types: { value: string; label: string; residential: boolean }[];
}

const BUDGETS = [100_000, 150_000, 200_000, 300_000, 500_000, 1_000_000];
const LANDING_BUDGETS = [100_000, 150_000, 200_000];

/**
 * Hero search. Sends the visitor to the matching clean landing URL
 * (/ru/turkey/alanya/sale/apartments/2-bedrooms/), never to a ?query of the catalogue,
 * and adds GET parameters only for what has no landing page.
 */
export default function HeroSearch({ options }: { options: HeroOptions }) {
  const router = useRouter();
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const districts = city ? options.districts[city] ?? [] : [];
  const [type, setType] = useState("");
  const [rooms, setRooms] = useState("");
  const [max, setMax] = useState("");
  const [id, setId] = useState("");

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = id.replace(/\D/g, "");
    if (digits) return router.push(`/${lang}/property-turkey/${digits}/`);
    const ty = options.types.find((x) => x.value === type);
    const params = new URLSearchParams();
    let feature = "";
    if (ty?.residential && Number(rooms) >= 1 && Number(rooms) <= 4) feature = rooms === "1" ? "1-bedroom" : `${rooms}-bedrooms`;
    else if (rooms) params.set("rooms", rooms);
    if (ty?.residential && !feature && max && LANDING_BUDGETS.includes(Number(max))) feature = `price-to-${max}`;
    else if (max) params.set("price_to", max);
    const parts = [city, city && district, (type || params.size) && "sale", type, feature].filter(Boolean);
    const path = `/${lang}/turkey/${parts.map((p) => `${p}/`).join("")}`;
    router.push(params.size ? `${path}?${params}` : path);
  };

  const sel = "w-full select-chevron rounded-full bg-white/95 py-3 pl-4 pr-9 text-base font-bold text-ink outline-none ring-1 ring-white/40 transition-shadow focus:ring-2 focus:ring-sky sm:text-sm";
  return (
    <form onSubmit={go} role="search" aria-label={t("Поиск недвижимости", "Property search")} className="glass grid grid-cols-2 gap-2 rounded-[30px_10px_30px_10px] p-2.5 ring-1 ring-white/30 lg:grid-cols-[repeat(6,minmax(0,1fr))_auto]">
      <select aria-label={t("Город", "City")} value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} className={sel}>
        <option value="">{t("Любой город", "Any city")}</option>
        {options.cities.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>
      <select aria-label={t("Район", "Area")} value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!districts.length} className={`${sel} disabled:cursor-not-allowed disabled:bg-white/60 disabled:text-ink/50`}>
        <option value="">{city ? (districts.length ? t("Все районы", "All areas") : t("Районов нет", "No areas")) : t("Район", "Area")}</option>
        {districts.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
      </select>
      <select aria-label={t("Тип", "Type")} value={type} onChange={(e) => setType(e.target.value)} className={sel}>
        <option value="">{t("Любой тип", "Any type")}</option>
        {options.types.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select aria-label={t("Спальни", "Bedrooms")} value={rooms} onChange={(e) => setRooms(e.target.value)} className={sel}>
        <option value="">{t("Спальни", "Bedrooms")}</option>
        <option value="0">{t("0+1 (студия)", "0+1 (studio)")}</option>
        {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r}+1{r === 5 ? t(" и больше", " or more") : ""}</option>)}
      </select>
      <select aria-label={t("Бюджет", "Budget")} value={max} onChange={(e) => setMax(e.target.value)} className={sel}>
        <option value="">{t("Бюджет до", "Budget up to")}</option>
        {BUDGETS.map((v) => <option key={v} value={v}>{v.toLocaleString(lang === "en" ? "en-GB" : "ru-RU")} €</option>)}
      </select>
      <input aria-label={t("ID объекта", "Property ID")} inputMode="numeric" placeholder={t("ID объекта", "Property ID")} value={id} onChange={(e) => setId(e.target.value)} className={`${sel} !bg-none !pr-4 placeholder:font-bold placeholder:text-slate-500`} />
      <button className="btn btn-sky col-span-2 !py-3 text-sm lg:col-span-1 lg:px-8">
        {t("Найти", "Search")}
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
      </button>
    </form>
  );
}

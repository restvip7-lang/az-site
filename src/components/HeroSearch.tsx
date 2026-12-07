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
  /** "Преимущество" of azpo.ru: sea view, citizenship, from the developer… (landing features). */
  features: { value: string; label: string }[];
}

const LANDING_BUDGETS = [100_000, 150_000, 200_000];
const ROOMS = ["0", "1", "2", "3", "4", "5"];

/**
 * Hero search in the layout of azpo.ru (location, district, type, advantage, price, rooms).
 * Unlike azpo.ru it sends the visitor to the matching clean landing URL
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
  const [feature, setFeature] = useState("");
  const [rooms, setRooms] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    // Features have landings only under a property type; apartments are most of the catalogue.
    const ty = options.types.find((x) => x.value === (type || (feature ? "apartments" : "")));
    let feat = feature;
    if (!feat && ty?.residential && Number(rooms) >= 1 && Number(rooms) <= 4) feat = rooms === "1" ? "1-bedroom" : `${rooms}-bedrooms`;
    else if (rooms) params.set("rooms", rooms);
    const maxN = Number(max.replace(/\D/g, ""));
    const minN = Number(min.replace(/\D/g, ""));
    if (ty?.residential && !feat && maxN && !minN && LANDING_BUDGETS.includes(maxN)) feat = `price-to-${maxN}`;
    else {
      if (maxN) params.set("price_to", String(maxN));
      if (minN) params.set("price_from", String(minN));
    }
    const parts = [city, city && district, (ty || params.size) && "sale", ty?.value, ty && feat].filter(Boolean);
    const path = `/${lang}/turkey/${parts.map((p) => `${p}/`).join("")}`;
    router.push(params.size ? `${path}?${params}` : path);
  };

  const label = "mb-1.5 block text-[13px] font-bold text-white sm:text-ink";
  const sel = "field select-chevron cursor-pointer pr-9 disabled:cursor-not-allowed disabled:bg-[#e1e8f0]";
  const money = (v: string) => (v ? Number(v.replace(/\D/g, "")).toLocaleString(lang === "en" ? "en-GB" : "ru-RU") : "");

  return (
    <form
      onSubmit={go}
      role="search"
      aria-label={t("Поиск недвижимости", "Property search")}
      className="rounded-[30px] bg-white/15 p-4 ring-1 ring-white/40 backdrop-blur-xl sm:bg-white/60 sm:p-6 lg:rounded-[40px] lg:px-8"
    >
      <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className={label}>{t("Местоположение", "Location")}</span>
          <select value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} className={sel}>
            <option value="">{t("Город", "City")}</option>
            {options.cities.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t("Район", "Area")}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} disabled={!districts.length} className={sel}>
            <option value="">{city ? t("Все районы", "All areas") : t("Районы", "Areas")}</option>
            {districts.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t("Тип объекта", "Property type")}</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className={sel}>
            <option value="">{t("Тип объекта", "Property type")}</option>
            {options.types.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t("Преимущество", "Advantage")}</span>
          <select value={feature} onChange={(e) => setFeature(e.target.value)} className={sel}>
            <option value="">{t("Преимущество", "Advantage")}</option>
            {options.features.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>

        <fieldset className="sm:col-span-2">
          <legend className={label}>{t("Цена, €", "Price, €")}</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="relative block">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-muted">{t("Мин", "Min")}</span>
              <input inputMode="numeric" value={money(min)} onChange={(e) => setMin(e.target.value)} placeholder="0" aria-label={t("Цена от, €", "Price from, €")} className="field pl-12 tabular-nums" />
            </label>
            <label className="relative block">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs text-muted">{t("Макс", "Max")}</span>
              <input inputMode="numeric" value={money(max)} onChange={(e) => setMax(e.target.value)} placeholder={t("без ограничений", "no limit")} aria-label={t("Цена до, €", "Price up to, €")} className="field pl-14 tabular-nums" />
            </label>
          </div>
        </fieldset>

        <fieldset className="sm:col-span-2">
          <legend className={label}>{t("Всего комнат", "Bedrooms")}</legend>
          <div className="flex h-12 items-center justify-between gap-1 rounded-full bg-white/70 px-1">
            {ROOMS.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={rooms === r}
                onClick={() => setRooms(rooms === r ? "" : r)}
                className="h-10 flex-1 rounded-full text-[13px] font-bold text-[#484848] transition-colors hover:text-brand-500 aria-pressed:bg-brand-500 aria-pressed:text-white sm:text-sm"
              >
                {r === "5" ? t("Более", "5+") : `${r}+1`}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="mt-4 flex justify-end">
        <button className="btn btn-primary h-12 w-full !py-0 sm:w-56">{t("Поиск", "Search")}</button>
      </div>
    </form>
  );
}

"use client";
import { useState } from "react";
import { trIn, type More } from "@/lib/lang";
import { routes } from "@/lib/routes";
import { useLang } from "@/lib/use-lang";
import AlertForm from "./AlertForm";
import { money } from "@/lib/format";

interface Choice { value: string; label: string }
const BUDGETS = [75_000, 100_000, 150_000, 200_000, 300_000, 500_000, 1_000_000];

/** The subscription page: the search is put together here, without the catalogue. */
export default function AlertSetup({ cities, types }: { cities: (Choice & { districts: Choice[] })[]; types: Choice[] }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [f, setF] = useState({ city: "", district: "", type: "apartments", rooms: "", budget: "" });
  const districts = cities.find((c) => c.value === f.city)?.districts ?? [];
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => setF((v) => ({ ...v, [k]: e.target.value, ...(k === "city" && { district: "" }) }));
  const path = `${routes(lang).catalog}${[f.city, f.district, f.type && "sale", f.type].filter(Boolean).map((x) => `${x}/`).join("")}`;
  const filters = new URLSearchParams({ ...(f.budget && { price_to: f.budget }), ...(f.rooms && { rooms: f.rooms }) }).toString();
  const field = (k: keyof typeof f, label: string, any: string, list: Choice[], disabled = false) => (
    <label className="block min-w-0">
      <span className="mb-1.5 block ps-3 text-[13px] font-bold text-ink">{label}</span>
      <select value={f[k]} onChange={set(k)} disabled={disabled} className="field select-chevron !h-12 pe-9">
        <option value="">{any}</option>
        {list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <div className="grid content-start gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        {field("city", t("Город", "City"), t("Вся Турция", "All of Turkey"), cities)}
        {field("district", t("Район", "Area", { fa: "محله", de: "Stadtteil" }), f.city ? t("Все районы", "All areas") : t("Сначала город", "Choose a city first"), districts, !districts.length)}
        {field("type", t("Тип", "Type"), t("Любой тип", "Any type"), types)}
        {field("rooms", t("Спальни", "Bedrooms"), t("Любое число", "Any number"), [{ value: "0", label: t("0+1 (студия)", "0+1 (studio)") }, ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n}+1` })), { value: "5", label: t("5+1 и больше", "5+1 or more") }])}
        <div className="sm:col-span-2 md:col-span-1 lg:col-span-2">
          {field("budget", t("Бюджет", "Budget"), t("Без ограничений", "No limit"), BUDGETS.map((b) => ({ value: String(b), label: t(`до ${b.toLocaleString("ru-RU")} €`, `up to €${b.toLocaleString("en-US")}`, { fa: `تا ${money(b, "EUR", lang)}`, de: `bis ${money(b, "EUR", lang)}` }) })))}
        </div>
      </div>
      <AlertForm path={path} filters={filters} place="page" />
    </div>
  );
}

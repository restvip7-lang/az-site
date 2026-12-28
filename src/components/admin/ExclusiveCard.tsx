"use client";
import { useState } from "react";
import type { MarketRow } from "@/lib/admin/objects";
import { useT } from "@/lib/admin/i18n/client";

export interface ExclusiveValues { exclusive: "" | "contract" | "own"; until: string; why: string; complex: string; market: MarketRow[]; market_at: string; price: number }

const KINDS = [
  ["", "Обычный объект", "Есть и у других агентств."],
  ["contract", "Договор с собственником", "Продаёт только AZPO: эксклюзивный договор или доверенность."],
  ["own", "Объект AZPO", "Компания выкупила его и продаёт сама."],
] as const;
const EMPTY: MarketRow = { area: 0, floor: null, furnished: false, sea: false, price: 0 };
const num = (v: string) => Number(v.replace(/[^\d.]/g, "")) || 0;
const eur = (n: number) => `${n.toLocaleString("ru-RU")} €`;

/** The exclusive status of an object and similar listings of the market for the comparison on its page. */
export default function ExclusiveCard({ values }: { values: ExclusiveValues }) {
  const t = useT();
  const [kind, setKind] = useState(values.exclusive);
  const [rows, setRows] = useState<MarketRow[]>(values.market.length ? values.market : [EMPTY, EMPTY, EMPTY]);
  const set = (i: number, p: Partial<MarketRow>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const good = rows.filter((r) => r.price > 0 && r.area > 0);
  const gain = good.length ? Math.min(...good.map((r) => r.price)) - values.price : 0;
  const shown = good.length >= 3 && gain >= values.price * 0.03;
  const cell = "adm-input !min-h-10 !px-3 !py-2 text-sm";
  return (
    <section id="exclusive" className="adm-card space-y-5">
      <h2 className="adm-h2">{t("Эксклюзив AZPO")}</h2>
      <div className="grid gap-2 sm:grid-cols-3">
        {KINDS.map(([v, h, d]) => (
          <label key={v} className={`cursor-pointer rounded-[18px_6px_18px_6px] px-4 py-3 ring-1 ${kind === v ? "bg-brand-50 ring-2 ring-brand-500" : "bg-white ring-brand-500/15 hover:ring-brand-500/40"}`}>
            <input type="radio" name="exclusive" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
            <span className="block font-black text-ink">{t(h)}</span>
            <span className="text-sm text-slate-500">{t(d)}</span>
          </label>
        ))}
      </div>
      {kind && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="adm-label">{t("Комплекс")}</span><input name="complex" defaultValue={values.complex} className="adm-input" /></label>
            {kind === "contract" && (
              <label><span className="adm-label">{t("Договор действует до")}</span><input name="exclusive_until" type="date" defaultValue={values.until} className="adm-input" /><span className="adm-hint">{t("За 14 дней напомним. После этой даты метка снимется сама.")}</span></label>
            )}
            <label className="sm:col-span-2"><span className="adm-label">{t("Почему такая цена")}</span><textarea name="exclusive_why" rows={2} defaultValue={values.why} className="adm-input" /><span className="adm-hint">{t("Одно-два честных предложения для покупателя.")}</span></label>
          </div>
          <fieldset className="space-y-3">
            <legend className="adm-label">{t("Похожие объявления в этом комплексе")}</legend>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-slate-500"><tr>{["Цена, €", "м²", "Этаж", "Мебель", "Море", "Ссылка (видна только вам)", ""].map((h) => <th key={h} className="pb-1.5 pr-2 font-bold">{t(h)}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td className="w-32 pb-2 pr-2"><input aria-label={t("Цена, €")} value={r.price ? r.price.toLocaleString("ru-RU") : ""} onChange={(e) => set(i, { price: num(e.target.value) })} className={`${cell} tabular-nums`} /></td>
                      <td className="w-20 pb-2 pr-2"><input aria-label={t("м²")} value={r.area || ""} onChange={(e) => set(i, { area: num(e.target.value) })} className={`${cell} tabular-nums`} /></td>
                      <td className="w-20 pb-2 pr-2"><input aria-label={t("Этаж")} value={r.floor ?? ""} onChange={(e) => set(i, { floor: num(e.target.value) || null })} className={`${cell} tabular-nums`} /></td>
                      <td className="w-16 pb-2 pr-2 text-center"><input type="checkbox" aria-label={t("Мебель")} checked={r.furnished} onChange={(e) => set(i, { furnished: e.target.checked })} className="h-5 w-5 accent-brand-500" /></td>
                      <td className="w-14 pb-2 pr-2 text-center"><input type="checkbox" aria-label={t("Море")} checked={r.sea} onChange={(e) => set(i, { sea: e.target.checked })} className="h-5 w-5 accent-brand-500" /></td>
                      <td className="pb-2 pr-2"><input aria-label={t("Ссылка")} value={r.url ?? ""} onChange={(e) => set(i, { url: e.target.value })} placeholder="https://" className={cell} /></td>
                      <td className="w-8 pb-2"><button type="button" aria-label={t("Убрать строку")} onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className="h-9 w-8 text-lg text-slate-400 hover:text-ink">×</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setRows((r) => [...r, EMPTY])} className="font-bold text-brand-500 hover:underline">{t("+ Ещё объявление")}</button>
              <label className="flex items-center gap-2 text-sm text-slate-500">{t("Проверено")}<input name="market_at" type="date" defaultValue={values.market_at} className={`${cell} w-40`} /></label>
            </div>
            <p className={`rounded-[18px_6px_18px_6px] px-4 py-3 text-sm font-bold ${shown ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
              {shown ? t("Таблица будет на сайте: наша цена на {0} ниже самой доступной похожей.", [eur(gain)]) : good.length < 3 ? t("Таблицы на сайте не будет: нужно хотя бы три похожих объявления.") : t("Таблицы на сайте не будет: по цене выгоды нет. Метка «Эксклюзив» останется.")}
            </p>
            <input type="hidden" name="market" value={JSON.stringify(good)} />
          </fieldset>
        </>
      )}
    </section>
  );
}

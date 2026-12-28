"use client";
import { useEffect, useRef, useState } from "react";
import { CONTRACT_WARN, MARKET_DAYS, MARKET_MIN, gainOf, type ExclusiveKind, type MarketRow } from "@/lib/exclusive";
import { formatPrice } from "@/lib/format";
import { useT } from "@/lib/admin/i18n/client";

export interface ExclusiveValues { exclusive: ExclusiveKind; until: string; why: string; complex: string; market: MarketRow[]; market_at: string }

const KINDS = [
  ["", "Обычный объект", "Без метки."],
  ["contract", "Эксклюзив", "Продаёт только AZPO: договор с собственником или доверенность."],
  ["own", "Наш объект", "AZPO выкупила его и продаёт сама."],
] as const;

type Row = { price: string; area: string; floor: string; furnished: boolean; sea: boolean; url: string };
const EMPTY: Row = { price: "", area: "", floor: "", furnished: false, sea: false, url: "" };
const digits = (v: string) => Number(v.replace(/\D/g, "")) || 0;
const spaced = (v: string) => (digits(v) ? digits(v).toLocaleString("ru-RU") : "");
const toRow = (r: MarketRow): Row => ({ price: spaced(String(r.price)), area: String(r.area), floor: r.floor ? String(r.floor) : "", furnished: r.furnished, sea: r.sea, url: r.url ?? "" });
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });

/** The exclusive mark of an object, and similar listings of the market for the price comparison on its page. */
export default function ExclusiveCard({ values, project }: { values: ExclusiveValues; project: boolean }) {
  const t = useT();
  const box = useRef<HTMLElement>(null);
  const [kind, setKind] = useState<ExclusiveKind>(values.exclusive);
  const [rows, setRows] = useState<Row[]>(() => (values.market.length ? values.market.map(toRow) : [EMPTY, EMPTY, EMPTY]));
  const [checked, setChecked] = useState(values.market_at);
  const [own, setOwn] = useState<{ price: number; currency: "EUR" | "USD" }>({ price: 0, currency: "EUR" });

  // The price and its currency are fields of the same form, in the card above.
  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) return;
    const read = () => {
      const fd = new FormData(form);
      setOwn({ price: digits(String(fd.get("price") ?? "").split(/[.,]/)[0]), currency: fd.get("currency") === "USD" ? "USD" : "EUR" });
    };
    read();
    // After React's own handlers: a re-render before them would put the old value back into the field being typed in.
    const later = () => { setTimeout(read); };
    form.addEventListener("input", later);
    return () => form.removeEventListener("input", later);
  }, []);

  // A changed price means the market was looked at today.
  const set = (i: number, p: Partial<Row>) => {
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
    if ("price" in p) setChecked(today());
  };
  const good: MarketRow[] = rows
    .map((r) => ({ price: digits(r.price), area: digits(r.area), floor: digits(r.floor) || null, furnished: r.furnished, sea: r.sea, ...(r.url.trim() ? { url: r.url.trim() } : {}) }))
    .filter((r) => r.price > 0 && r.area > 0);
  const gain = gainOf(own.price, good);
  const sign = own.currency === "USD" ? "$" : "€";
  const cell = "adm-input !min-h-10 !px-3 !py-2 text-sm";
  return (
    <section ref={box} id="exclusive" className="adm-card scroll-mt-6 space-y-5">
      <h2 className="adm-h2">{t("Эксклюзив AZPO")}</h2>
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t("Эксклюзив AZPO")}>
        {KINDS.map(([v, h, d]) => (
          <label key={v} className={`cursor-pointer rounded-[18px_6px_18px_6px] px-4 py-3 ring-1 transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky ${kind === v ? "bg-brand-50 ring-2 ring-brand-500" : "bg-white ring-brand-500/15 hover:ring-brand-500/40"}`}>
            <input type="radio" name="exclusive" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
            <span className="block font-black text-ink">{t(h)}</span>
            <span className="text-sm text-slate-500">{t(d)}</span>
          </label>
        ))}
      </div>
      {kind && (
        <>
          <p className="adm-hint -mt-2">{t("Объект сам появится на странице эксклюзивов, в фильтре каталога и получит метку.")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="adm-label">{t("Жилой комплекс")}</span>
              <input name="complex" defaultValue={values.complex} maxLength={100} placeholder="Vesta Garden" className="adm-input" />
            </label>
            {kind === "contract" && (
              <label>
                <span className="adm-label">{t("Договор действует до")}</span>
                <input name="exclusive_until" type="date" defaultValue={values.until} className="adm-input" />
                <span className="adm-hint">{t("За {0} дней список эксклюзивов предупредит. После этой даты метка снимется сама.", [CONTRACT_WARN])}</span>
              </label>
            )}
            <label className="sm:col-span-2">
              <span className="adm-label">{t("Почему такая цена")}</span>
              <textarea name="exclusive_why" rows={2} maxLength={600} defaultValue={values.why} placeholder={t("Например: первый этаж, из окон виден двор, а не море. Поэтому квартира дешевле.")} className="adm-input" />
              <span className="adm-hint">{t("Одно-два честных предложения для покупателя. Показываются под таблицей сравнения.")}</span>
            </label>
          </div>
          {!project && (
            <fieldset className="space-y-3">
              <legend className="adm-label">{t("Сравнение цен: похожие объявления в этом же комплексе")}</legend>
              <p className="adm-hint !mt-0">{t("Та же планировка, другие продавцы. Нужно не меньше {0}. На сайте они будут без названий и ссылок: «Объявление 1», «Объявление 2».", [MARKET_MIN])}</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>{[`${t("Цена")}, ${sign}`, t("м²"), t("Этаж"), t("Мебель"), t("Море"), t("Ссылка (видите только вы)"), ""].map((h, i) => <th key={i} className="pb-1.5 pr-2 font-bold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        <td className="w-32 pb-2 pr-2"><input aria-label={t("Цена")} inputMode="numeric" value={r.price} onChange={(e) => set(i, { price: spaced(e.target.value) })} className={`${cell} tabular-nums`} /></td>
                        <td className="w-20 pb-2 pr-2"><input aria-label={t("Площадь, м²")} inputMode="numeric" value={r.area} onChange={(e) => set(i, { area: e.target.value.replace(/\D/g, "") })} className={`${cell} tabular-nums`} /></td>
                        <td className="w-20 pb-2 pr-2"><input aria-label={t("Этаж")} inputMode="numeric" value={r.floor} onChange={(e) => set(i, { floor: e.target.value.replace(/\D/g, "") })} className={`${cell} tabular-nums`} /></td>
                        <td className="w-16 pb-2 pr-2 text-center"><input type="checkbox" aria-label={t("Мебель")} checked={r.furnished} onChange={(e) => set(i, { furnished: e.target.checked })} className="h-5 w-5 accent-brand-500" /></td>
                        <td className="w-14 pb-2 pr-2 text-center"><input type="checkbox" aria-label={t("Вид на море")} checked={r.sea} onChange={(e) => set(i, { sea: e.target.checked })} className="h-5 w-5 accent-brand-500" /></td>
                        <td className="pb-2 pr-2"><input aria-label={t("Ссылка (видите только вы)")} value={r.url} onChange={(e) => set(i, { url: e.target.value })} placeholder="https://" className={cell} /></td>
                        <td className="w-8 pb-2"><button type="button" aria-label={t("Убрать строку")} onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className="h-9 w-8 text-lg text-slate-400 hover:text-ink">×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {rows.length < 12 && <button type="button" onClick={() => setRows((r) => [...r, EMPTY])} className="font-bold text-brand-500 hover:underline">{t("+ Ещё объявление")}</button>}
                <label className="flex items-center gap-2 text-sm text-slate-500">{t("Цены проверены")}<input name="market_at" type="date" value={checked} max={today()} onChange={(e) => setChecked(e.target.value)} className={`${cell} !w-40`} /></label>
              </div>
              {good.length > 0 && (
                <p aria-live="polite" className={`rounded-[18px_6px_18px_6px] px-4 py-3 text-sm font-bold ${gain ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                  {gain
                    ? t("Таблица будет на сайте: наш объект дешевле самого доступного похожего на {0}. Через {1} дней цены нужно проверить снова.", [formatPrice(gain, own.currency), MARKET_DAYS])
                    : good.length < MARKET_MIN
                      ? t("Таблицы на сайте не будет: нужно хотя бы {0} похожих объявления.", [MARKET_MIN])
                      : t("Таблицы на сайте не будет: по цене выгоды нет. Метка останется.")}
                </p>
              )}
              <input type="hidden" name="market" value={JSON.stringify(good)} />
            </fieldset>
          )}
        </>
      )}
    </section>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CONTACTS } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { track, trackLead } from "@/lib/track";
import { useLeadPost } from "@/lib/use-lead-post";
import FieldBox, { isName } from "./FieldBox";
import PhoneInput from "./PhoneInput";

const PLACES: [string, string][] = [
  ["Аэропорт Анталии (AYT)", "Antalya Airport (AYT)"],
  ["Аэропорт Газипаша-Алания (GZP)", "Gazipaşa-Alanya Airport (GZP)"],
  ["Алания", "Alanya"],
  ["Анталия", "Antalya"],
  ["Сиде / Манавгат", "Side / Manavgat"],
  ["Белек", "Belek"],
  ["Кемер", "Kemer"],
  ["Клиника (AZPO Health)", "Clinic (AZPO Health)"],
  ["Другое место", "Another place"],
];

const ROUTE_EVENT = "azpo:transfer-route";

/** A route card button: fills "from" and "to" in the form below and scrolls to it. */
export function RoutePick({ from, to, label, className }: { from: number; to: number; label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => {
      window.dispatchEvent(new CustomEvent(ROUTE_EVENT, { detail: { from, to } }));
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }}>{label}</button>
  );
}

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; text: string };

/**
 * Transfer booking: route, date and time, flight, passengers and luggage, then contacts.
 * It is sent as an ordinary site lead marked "Трансфер", so it reaches the same mail, Telegram and CRM funnel.
 */
export default function TransferForm() {
  const lang = useLang();
  const en = lang === "en";
  const t = (ru: string, enText: string) => trIn(lang, ru, enText);
  const id = useId();
  const [f, setF] = useState({ from: "0", to: "2", date: "", time: "", flight: "", pax: "2", bags: "2", child: false, back: false, backDate: "", backTime: "", name: "", phone: "", via: "WhatsApp", note: "" });
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const send = useLeadPost();
  const [state, setState] = useState<State>({ kind: "idle" });
  const started = useRef(false);
  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track("form_start", { form: "transfer" });
  };
  useEffect(() => {
    const pick = (e: Event) => {
      const { from, to } = (e as CustomEvent<{ from: number; to: number }>).detail;
      setF((v) => ({ ...v, from: String(from), to: String(to) }));
    };
    window.addEventListener(ROUTE_EVENT, pick);
    return () => window.removeEventListener(ROUTE_EVENT, pick);
  }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const place = (i: string) => PLACES[Number(i)][0];
  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    setState({ kind: "sending" });
    const message = [
      `${place(f.from)} → ${place(f.to)}`,
      `${f.date} ${f.time}`.trim(),
      f.flight && `рейс ${f.flight}`,
      `пассажиров ${f.pax}, багаж ${f.bags}`,
      f.child && "детское кресло",
      f.back && `обратно ${f.backDate} ${f.backTime}`.trim(),
      `связь: ${f.via}`,
      f.note,
    ].filter(Boolean).join("; ");
    try {
      const res = await send({ name: f.name, phone: f.phone, consent, website, context: "Трансфер", message, page: location.pathname, lang: document.documentElement.lang });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(!en && data.error ? data.error : t("Не удалось отправить заявку.", "Couldn't send your request."));
      trackLead("transfer");
      setState({ kind: "sent" });
    } catch (err) {
      track("lead_error", { form: "transfer" });
      setState({ kind: "error", text: err instanceof Error ? err.message : "" });
    }
  };

  if (state.kind === "sent") {
    return (
      <div role="status" className="rounded-[24px] bg-sand p-6 text-center">
        <p className="text-xl font-bold text-ink">{t("Заявка на трансфер отправлена", "Your transfer request is sent")}</p>
        <p className="mt-2 text-pretty text-slate-600">{t(`Диспетчер подтвердит машину и стоимость в ${f.via}.`, `The dispatcher will confirm the car and the price via ${f.via}.`)}</p>
      </div>
    );
  }

  const lbl = "mb-1.5 block text-[13px] font-bold text-ink";
  const sel = "field select-chevron cursor-pointer pr-9";
  return (
    <form onSubmit={submit} onInput={onStart} className="space-y-4" aria-label={t("Заказ трансфера", "Transfer booking")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className={lbl}>{t("Откуда", "From")}</span>
          <select className={sel} value={f.from} onChange={set("from")}>{PLACES.map(([ru, e2], i) => <option key={ru} value={i}>{en ? e2 : ru}</option>)}</select>
        </label>
        <label className="block"><span className={lbl}>{t("Куда", "To")}</span>
          <select className={sel} value={f.to} onChange={set("to")}>{PLACES.map(([ru, e2], i) => <option key={ru} value={i}>{en ? e2 : ru}</option>)}</select>
        </label>
        <label className="block"><span className={lbl}>{t("Дата", "Date")}</span>
          <input type="date" required min={today} className="field" value={f.date} onChange={set("date")} />
        </label>
        <label className="block"><span className={lbl}>{t("Время подачи или прилёта", "Pickup or arrival time")}</span>
          <input type="time" required className="field" value={f.time} onChange={set("time")} />
        </label>
        <label className="block"><span className={lbl}>{t("Номер рейса", "Flight number")} <span className="font-normal text-muted-ink">{t("если из аэропорта", "if from the airport")}</span></span>
          <input className="field uppercase" placeholder="TK 1234" value={f.flight} onChange={set("flight")} autoComplete="off" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className={lbl}>{t("Пассажиры", "Passengers")}</span>
            <select className={sel} value={f.pax} onChange={set("pax")}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <label className="block"><span className={lbl}>{t("Чемоданы", "Suitcases")}</span>
            <select className={sel} value={f.bags} onChange={set("bags")}>{[0, 1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-[var(--color-brand-500)]" checked={f.child} onChange={set("child")} />{t("Нужно детское кресло", "Child seat needed")}</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-[var(--color-brand-500)]" checked={f.back} onChange={set("back")} />{t("Нужен обратный трансфер", "Return transfer needed")}</label>
      </div>
      {f.back && (
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className={lbl}>{t("Дата обратно", "Return date")}</span><input type="date" min={f.date || today} className="field" value={f.backDate} onChange={set("backDate")} /></label>
          <label className="block"><span className={lbl}>{t("Время", "Time")}</span><input type="time" className="field" value={f.backTime} onChange={set("backTime")} /></label>
        </div>
      )}

      <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={lbl}>{t("Имя", "Name")}</label>
          <FieldBox ok={isName(f.name)}><input id={`${id}-name`} required minLength={2} autoComplete="name" className="field" value={f.name} onChange={set("name")} /></FieldBox>
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className={lbl}>{t("Телефон", "Phone")}</label>
          <PhoneInput id={`${id}-phone`} required value={f.phone} onValue={(phone) => setF((v) => ({ ...v, phone }))} lang={lang} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className={lbl}>{t("Где подтвердить", "Where to confirm")}</legend>
          <div className="flex flex-wrap gap-2">
            {["WhatsApp", "Telegram", t("Звонок", "Call")].map((v) => (
              <button key={v} type="button" aria-pressed={f.via === v} onClick={() => setF({ ...f, via: v })} className="h-10 rounded-full px-4 text-sm font-bold text-brand-500 ring-1 ring-brand-500/30 aria-pressed:bg-brand-500 aria-pressed:text-white">{v}</button>
            ))}
          </div>
        </fieldset>
        <label className="block sm:col-span-2"><span className={lbl}>{t("Комментарий", "Comment")}</span><textarea rows={2} className="field !h-auto !rounded-[20px] py-3" placeholder={t("Адрес отеля, табличка с именем, особые пожелания", "Hotel address, name sign, special requests")} value={f.note} onChange={set("note")} /></label>
      </div>
      <input tabIndex={-1} aria-hidden autoComplete="off" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
      <label htmlFor={`${id}-c`} className="flex items-start gap-2 text-[13px] text-slate-600">
        <input id={`${id}-c`} type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-brand-500)]" />
        <span>{t("Согласен на обработку персональных данных в соответствии с ", "I agree to the processing of my personal data under the ")}<Link href={routes(lang).privacy} className="font-bold text-brand-500 underline underline-offset-2">{t("политикой конфиденциальности", "privacy policy")}</Link></span>
      </label>
      {state.kind === "error" && (
        <p role="alert" className="text-sm text-alert">{state.text} <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="font-bold underline">{t("Напишите в WhatsApp", "Message us on WhatsApp")}</a></p>
      )}
      <button className="btn btn-primary h-12 w-full sm:w-64" disabled={state.kind === "sending"}>{state.kind === "sending" ? t("Отправляем…", "Sending…") : t("Заказать трансфер", "Book a transfer")}</button>
    </form>
  );
}

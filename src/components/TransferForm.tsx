"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { OFFICE_HOURS, lineOf } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { comma, trIn, type More } from "@/lib/lang";
import { ALANYA, AYT, GZP, MAX_PAX, PLACES, VIA, askText, bookingPrice, routePrice, tripLines, writeBooking, type Booking, type Via } from "@/lib/transfer-booking";
import { useLang } from "@/lib/use-lang";
import { track, trackLead } from "@/lib/track";
import { useLeadPost } from "@/lib/use-lead-post";
import FieldBox, { isName } from "./FieldBox";
import PhoneInput from "./PhoneInput";
import Price from "./Price";
import { MessengerIcon } from "./icons";
import { Check } from "./ui";

const ROUTE_EVENT = "azpo:transfer-route";

/** A button of the price table: puts its route into the form and scrolls to it. */
export function RoutePick({ from, to, label, className }: { from: number; to: number; label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => {
      window.dispatchEvent(new CustomEvent(ROUTE_EVENT, { detail: { from, to } }));
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }}>{label}</button>
  );
}

type Kind = "ayt" | "gzp" | "other";
type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; booking: Booking } | { kind: "error"; text: string };

const DAY = 86_400_000;
/** Milliseconds until the trip; the times of the form are Turkish. */
const until = (date: string, time: string) => new Date(`${date}T${time || "23:59"}:00+03:00`).getTime() - Date.now();
const turkishDay = (ms = Date.now()) => new Date(ms + 3 * 3_600_000).toISOString().slice(0, 10);

const lbl = "mb-1.5 block text-[13px] font-bold text-ink";
const pill = "flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 text-center text-sm font-bold leading-tight text-brand-500 ring-1 ring-brand-500/25 transition-colors has-[:checked]:bg-brand-500 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky";

/**
 * Transfer booking. The two airports of Alanya are one tap with the price on them; any other route is chosen from lists.
 * It is sent as an ordinary site lead, so it reaches the same mail, Telegram and CRM, and the manager confirms it.
 */
export default function TransferForm() {
  const lang = useLang();
  const t = (ru: string, enText: string, more?: More) => trIn(lang, ru, enText, more);
  const id = useId();
  const [kind, setKind] = useState<Kind>("ayt");
  const [toAirport, setToAirport] = useState(false);
  const [other, setOther] = useState({ from: String(AYT), to: "6" });
  const [f, setF] = useState({ date: "", time: "", flight: "", pax: "2", child: false, back: false, backDate: "", backTime: "", name: "", phone: "", note: "" });
  const [via, setVia] = useState<Via>("WhatsApp");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [today, setToday] = useState<string>();
  const send = useLeadPost();
  const [state, setState] = useState<State>({ kind: "idle" });
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track("form_start", { form: "transfer" });
  };
  useEffect(() => {
    setToday(turkishDay());
    const pick = (e: Event) => {
      const { from, to } = (e as CustomEvent<{ from: number; to: number }>).detail;
      const airport = to === ALANYA ? from : from === ALANYA ? to : -1;
      setKind(airport === AYT ? "ayt" : airport === GZP ? "gzp" : "other");
      setToAirport(from === ALANYA);
      setOther({ from: String(from), to: String(to) });
      setState((s) => (s.kind === "sent" ? { kind: "idle" } : s));
    };
    window.addEventListener(ROUTE_EVENT, pick);
    return () => window.removeEventListener(ROUTE_EVENT, pick);
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((v) => ({ ...v, [k]: e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const airport = kind === "gzp" ? GZP : AYT;
  const [from, to] = kind === "other" ? [Number(other.from), Number(other.to)] : toAirport ? [ALANYA, airport] : [airport, ALANYA];
  const booking: Booking = {
    from, to, date: f.date, time: f.time, pax: Number(f.pax), flight: f.flight, child: f.child, via, note: f.note,
    back: f.back ? { date: f.backDate, time: f.backTime } : null,
  };
  const price = bookingPrice(booking);
  const landing = PLACES[from].airport;
  const same = from === to;
  const soon = Boolean(f.date) && until(f.date, f.time) < DAY;
  const viaName = (v: Via) => (v === "Звонок" ? t("Звонок", "Phone call") : v);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending" || same) return;
    if (until(f.date, f.time) < 0) return setState({ kind: "error", text: t("Это время уже прошло: проверьте дату и время.", "This time has already passed: check the date and time.") });
    setState({ kind: "sending" });
    try {
      const res = await send({ name: f.name, phone: f.phone, consent, website, ...writeBooking(booking), page: location.pathname, lang: document.documentElement.lang });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(lang === "ru" && data.error ? data.error : t("Не удалось отправить бронь.", "Couldn't send your booking."));
      trackLead("transfer");
      setState({ kind: "sent", booking });
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    } catch (err) {
      track("lead_error", { form: "transfer" });
      setState({ kind: "error", text: err instanceof Error ? err.message : "" });
    }
  };

  if (state.kind === "sent") {
    const b = state.booking;
    const [route, ...rest] = tripLines(b, lang);
    const steps: [string, "done" | "now" | "next"][] = [
      [t("Бронь у менеджера", "The manager has your booking"), "done"],
      [b.via === "Звонок" ? t("Менеджер звонит и подтверждает", "The manager calls to confirm") : t(`Менеджер подтверждает в ${b.via}`, `The manager confirms on ${b.via}`, { fa: `کارشناس رزرو را در ${b.via} تأیید می‌کند`, de: `Die Bestätigung kommt per ${b.via}` }), "now"],
      [t("Водитель встречает вас", "The driver meets you"), "next"],
    ];
    return (
      <div ref={top} role="status">
        <div className="overflow-hidden rounded-[24px] bg-sand">
          <div className="p-5 sm:p-7">
            <p className="flex w-fit items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-brand-500"><span aria-hidden className="h-2 w-2 rounded-full bg-sky" />{t("Ждёт подтверждения", "Waiting for confirmation")}</p>
            <p className="mt-4 text-balance text-2xl font-bold leading-tight tracking-tight text-ink">{route}</p>
            <ul className="mt-3 grid gap-1 text-[15px] text-ink/80">{rest.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div aria-hidden className="relative h-6"><span className="absolute -start-3 top-0 h-6 w-6 rounded-full bg-white" /><span className="absolute -end-3 top-0 h-6 w-6 rounded-full bg-white" /><span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-brand-500/25" /></div>
          <ol className="grid gap-3 p-5 sm:p-7">
            {steps.map(([h, at]) => (
              <li key={h} className={`flex items-center gap-3 font-bold ${at === "next" ? "text-ink/60" : "text-ink"}`}>
                <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${at === "done" ? "bg-permit text-white" : at === "now" ? "bg-white ring-2 ring-sky" : "bg-white ring-2 ring-brand-500/15"}`}>{at === "done" ? <Check className="h-4 w-4" /> : at === "now" ? <span className="h-2.5 w-2.5 rounded-full bg-sky" /> : null}</span>
                {h}
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/75">
          {t("Менеджеры отвечают по турецкому времени: ", "The managers answer in Turkish time: ")}
          {OFFICE_HOURS.map((h) => `${trIn(lang, h.ru, h.en)} ${h.opens}–${h.closes}`).join(comma(lang))}.{" "}
          {t("Поездка скоро? Напишите нам сразу.", "Travelling soon? Message us right away.")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a href={`${lineOf(lang).whatsapp}?text=${encodeURIComponent(askText(b, lang))}`} target="_blank" rel="noopener" className="btn bg-[#25d366] text-ink hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />{t("Написать в WhatsApp", "Message on WhatsApp")}</a>
          <button type="button" className="btn text-brand-500 ring-1 ring-brand-500/25 hover:bg-brand-500 hover:text-white" onClick={() => { setF((v) => ({ ...v, date: "", time: "", flight: "", back: false, backDate: "", backTime: "" })); setState({ kind: "idle" }); }}>{t("Ещё одна бронь", "Another booking")}</button>
        </div>
      </div>
    );
  }

  const sel = "field select-chevron cursor-pointer pe-9";
  const tiles: { k: Kind; code: string; name: string; way: string; price: number }[] = [
    { k: "ayt", code: "AYT", name: t("Анталия", "Antalya"), way: t("125 км, 2 часа", "125 km, 2 hours"), price: routePrice(AYT, ALANYA)! },
    { k: "gzp", code: "GZP", name: t("Газипаша", "Gazipaşa"), way: t("40 км, 40 минут", "40 km, 40 minutes"), price: routePrice(GZP, ALANYA)! },
  ];
  return (
    <form onSubmit={submit} onInput={onStart} className="space-y-4" aria-label={t("Бронь трансфера", "Transfer booking")}>
      <fieldset>
        <legend className={lbl}>{t("Аэропорт", "Airport")}</legend>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {tiles.map((x) => (
            <label key={x.k} className="group relative cursor-pointer rounded-[22px] bg-white p-3.5 ring-1 ring-brand-500/20 transition-[background-color,box-shadow] hover:ring-brand-500/50 has-[:checked]:bg-sand has-[:checked]:ring-2 has-[:checked]:ring-brand-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky sm:p-4">
              <input type="radio" name={`${id}-route`} className="peer sr-only" checked={kind === x.k} onChange={() => setKind(x.k)} />
              <span aria-hidden className="absolute end-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-transparent ring-2 ring-brand-500/20 peer-checked:bg-brand-500 peer-checked:text-white peer-checked:ring-brand-500"><Check className="h-3.5 w-3.5" /></span>
              <span className="block text-[13px] font-bold tracking-[0.12em] text-brand-500">{x.code}</span>
              <span className="mt-0.5 block text-lg font-bold leading-tight text-ink">{x.name}</span>
              <span className="mt-1 block text-[13px] leading-snug text-ink/70">{x.way}</span>
              <span className="mt-2.5 block text-[28px] font-bold leading-none tracking-tight tabular-nums text-ink"><Price value={x.price} currency="EUR" /></span>
            </label>
          ))}
        </div>
        <label className={`${pill} mt-2 sm:mt-3`}>
          <input type="radio" name={`${id}-route`} className="sr-only" checked={kind === "other"} onChange={() => setKind("other")} />
          {t("Другой маршрут", "Another route")}
        </label>
      </fieldset>

      {kind === "other" ? (
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {(["from", "to"] as const).map((k) => (
            <label key={k} className="block"><span className={lbl}>{k === "from" ? t("Откуда", "From") : t("Куда", "To")}</span>
              <select className={sel} value={other[k]} onChange={(e) => setOther((v) => ({ ...v, [k]: e.target.value }))}>{PLACES.map((p, i) => <option key={p.ru} value={i}>{trIn(lang, p.ru, p.en)}</option>)}</select>
            </label>
          ))}
          {same && <p role="alert" className="col-span-2 text-[13px] text-alert">{t("Выберите разные места.", "Choose two different places.")}</p>}
        </div>
      ) : (
        <fieldset>
          <legend className={lbl}>{t("Направление", "Direction")}</legend>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[false, true].map((v) => (
              <label key={String(v)} className={pill}>
                <input type="radio" name={`${id}-dir`} className="sr-only" checked={toAirport === v} onChange={() => setToAirport(v)} />
                {v ? t("Из Алании в аэропорт", "Alanya to the airport") : t("Из аэропорта в Аланию", "Airport to Alanya")}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="grid grid-cols-2 gap-x-2 gap-y-4 sm:gap-x-3">
        <label className="block min-w-0"><span className={lbl}>{landing ? t("Дата прилёта", "Arrival date") : t("Дата", "Date")}</span>
          <input type="date" required min={today} className="field" value={f.date} onChange={set("date")} />
        </label>
        <label className="block min-w-0"><span className={lbl}>{landing ? t("Время прилёта", "Arrival time") : t("Когда забрать", "Pickup time")}</span>
          <input type="time" required className="field" value={f.time} onChange={set("time")} />
        </label>
        <label className="block min-w-0"><span className={lbl}>{t("Номер рейса", "Flight number")}</span>
          <input className="field uppercase" placeholder="TK 1234" maxLength={20} value={f.flight} onChange={set("flight")} autoComplete="off" />
        </label>
        <label className="block min-w-0"><span className={lbl}>{t("Пассажиры", "Passengers")}</span>
          <select className={sel} value={f.pax} onChange={set("pax")}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}</select>
        </label>
        <div className="min-w-0 max-sm:col-span-2">
          <label htmlFor={`${id}-name`} className={lbl}>{t("Имя", "Name")}</label>
          <FieldBox ok={isName(f.name)}><input id={`${id}-name`} required minLength={2} autoComplete="name" className="field" value={f.name} onChange={set("name")} /></FieldBox>
        </div>
        <div className="min-w-0 max-sm:col-span-2">
          <label htmlFor={`${id}-phone`} className={lbl}>{t("Телефон", "Phone")}</label>
          <PhoneInput id={`${id}-phone`} required value={f.phone} onValue={(phone) => setF((v) => ({ ...v, phone }))} lang={lang} />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap gap-x-6">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-[var(--color-brand-500)]" checked={f.back} onChange={set("back")} />{t("Нужна обратная дорога", "I need a return trip")}</label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]"><input type="checkbox" className="h-5 w-5 accent-[var(--color-brand-500)]" checked={f.child} onChange={set("child")} />{t("Детское кресло", "Child seat")}</label>
        </div>
        {f.back && (
          <div className="grid grid-cols-2 gap-2 pb-2 pt-1 sm:gap-3">
            <label className="block min-w-0"><span className={lbl}>{t("Дата обратно", "Return date")}</span><input type="date" min={f.date || today} className="field" value={f.backDate} onChange={set("backDate")} /></label>
            <label className="block min-w-0"><span className={lbl}>{t("Время обратно", "Return time")}</span><input type="time" className="field" value={f.backTime} onChange={set("backTime")} /></label>
          </div>
        )}
        <details className="group">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-[15px] font-bold text-brand-500 [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-sand transition-transform group-open:rotate-45">+</span>{t("Адрес и пожелания", "Address and requests")}
          </summary>
          <textarea rows={2} maxLength={500} aria-label={t("Адрес и пожелания", "Address and requests")} className="field mt-1" placeholder={t("Отель или адрес, возраст ребёнка, много багажа", "Hotel or address, the child's age, extra luggage")} value={f.note} onChange={set("note")} />
        </details>
      </div>

      <fieldset>
        <legend className={lbl}>{t("Где подтвердить бронь", "Where to confirm the booking")}</legend>
        <div className="grid grid-cols-3 gap-2">
          {VIA.map((v) => (
            <label key={v} className={`${pill} !px-2`}>
              <input type="radio" name={`${id}-via`} className="sr-only" checked={via === v} onChange={() => setVia(v)} />{viaName(v)}
            </label>
          ))}
        </div>
      </fieldset>

      <input tabIndex={-1} aria-hidden autoComplete="off" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
      <label htmlFor={`${id}-c`} className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-600">
        <input id={`${id}-c`} type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--color-brand-500)]" />
        <span>{t("Согласен на обработку персональных данных в соответствии с ", "I agree to the processing of my personal data under the ")}<Link href={routes(lang).privacy} className="font-bold text-brand-500 underline underline-offset-2">{t("политикой конфиденциальности", "privacy policy")}</Link></span>
      </label>
      {soon && (
        <p className="rounded-[18px] bg-sand p-4 text-pretty text-[15px] leading-snug text-ink">{t("До поездки меньше суток. После брони позвоните или напишите нам, чтобы менеджер точно успел: ", "The trip is in less than a day. After booking, call or message us so that the manager is sure to be in time: ")}<a href={lineOf(lang).phoneHref} className="whitespace-nowrap font-bold tabular-nums text-brand-500"><span dir="ltr">{lineOf(lang).phone}</span></a></p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="text-sm text-alert">{state.text} <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" className="font-bold underline">{t("Напишите в WhatsApp", "Message us on WhatsApp")}</a></p>
      )}
      <div className="flex flex-wrap items-center gap-3 rounded-[24px] bg-brand-700 p-4 text-white sm:p-5">
        <p aria-live="polite" className="min-w-[7rem] flex-1">
          {price ? (
            <>
              <span className="block text-[32px] font-bold leading-none tracking-tight tabular-nums"><Price value={price} currency="EUR" /></span>
              <span className="mt-1.5 block text-[13px] leading-snug text-white/80">{f.back ? t("туда и обратно, за машину", "there and back, for the car") : t(`за машину, до ${MAX_PAX} человек`, `for the car, up to ${MAX_PAX} people`, { fa: `برای کل خودرو، تا ${MAX_PAX} نفر`, de: `für das ganze Fahrzeug, bis zu ${MAX_PAX} Personen` })}</span>
            </>
          ) : (
            <span className="block text-balance text-lg font-bold leading-tight">{t("Цену назовёт менеджер до поездки", "The manager will name the price before the trip")}</span>
          )}
        </p>
        <button className="btn h-13 flex-[1.2] bg-white px-5 text-base text-brand-700 hover:bg-brand-50 disabled:opacity-70" disabled={state.kind === "sending" || same}>{state.kind === "sending" ? t("Отправляем…", "Sending…") : t("Забронировать", "Book")}</button>
      </div>
      <p className="text-pretty text-center text-[13px] leading-snug text-ink/70">{t("Сейчас платить не нужно: сначала менеджер подтвердит бронь.", "Nothing to pay now: the manager confirms the booking first.")}</p>
    </form>
  );
}

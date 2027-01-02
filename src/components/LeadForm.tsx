"use client";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { track, trackLead, type LeadFormKind } from "@/lib/track";
import { useLeadPost } from "@/lib/use-lead-post";
import FieldBox, { isName } from "./FieldBox";
import { MessengerIcon } from "./icons";
import PhoneInput from "./PhoneInput";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; text: string };

/**
 * Lead form: the request is saved on the server (/api/lead) and the managers are notified.
 * WhatsApp is offered after sending, and as the way out if saving fails, so a lead is never lost.
 */
/**
 * form: where the form stands; each place is its own goal in Metrika and Google Analytics (src/lib/goals.ts).
 * said: the same as the context in the words of the visitor, for the message in WhatsApp.
 * messengers: whose WhatsApp / Telegram the buttons open (the line of the page's language, or the owner's on his page).
 */
export default function LeadForm({ form, context, said = context, dark = false, messengers }: { form: LeadFormKind; context?: string; said?: string; dark?: boolean; messengers?: { whatsapp: string; telegram: string } }) {
  const uid = useId();
  const lang = useLang();
  const { whatsapp, telegram } = messengers ?? { whatsapp: lineOf(lang).whatsapp, telegram: CONTACTS.telegram };
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const send = useLeadPost();
  const [state, setState] = useState<State>({ kind: "idle" });
  const started = useRef(false);
  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track("form_start", { form });
  };

  // The messenger can be chosen before the form is filled in: then only what is known is said.
  const waText = [
    t("Здравствуйте!", "Hello!"),
    name.trim() && t(`Меня зовут ${name.trim()}.`, `My name is ${name.trim()}.`, { fa: `نام من ${name.trim()} است.`, de: `Mein Name ist ${name.trim()}.` }),
    phone.trim() && t(`Мой телефон ${phone.trim()}.`, `My phone is ${phone.trim()}.`, { fa: `تلفن من: ${phone.trim()}.`, de: `Meine Telefonnummer: ${phone.trim()}.` }),
    said && t(`Интересует: ${said}.`, `I'm interested in: ${said}.`, { fa: `موضوع: ${said}.`, de: `Es geht um: ${said}.` }),
  ].filter(Boolean).join(" ");
  // The server answers in Russian; English pages show their own text instead.
  const failed = t("Не удалось отправить заявку.", "Couldn't send your request.");
  const waHref = `${whatsapp}?text=${encodeURIComponent(waText)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    setState({ kind: "sending" });
    try {
      const res = await send({ name, phone, consent, website, context, page: location.pathname, lang: document.documentElement.lang });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(lang !== "ru" ? failed : data.error || failed);
      trackLead(form);
      setState({ kind: "sent" });
    } catch (err) {
      track("lead_error", { form });
      setState({ kind: "error", text: err instanceof Error && lang === "ru" ? err.message : failed });
    }
  };

  const muted = dark ? "text-white/85" : "text-slate-600";
  const link = dark ? "font-bold text-white underline underline-offset-2" : "font-bold text-brand-500 underline underline-offset-2";

  if (state.kind === "sent") {
    return (
      <div role="status" className="space-y-3">
        <p className={`text-xl font-bold ${dark ? "text-white" : "text-ink"}`}>{t(`Спасибо, ${name}! Заявка отправлена.`, `Thank you, ${name}! Your request has been sent.`, { fa: `${name}، متشکریم! درخواست شما ارسال شد.`, de: `Vielen Dank, ${name}! Ihre Anfrage ist angekommen.` })}</p>
        <p className={`text-sm ${muted}`}>{t(`Менеджер AZPO свяжется с вами по номеру ${phone} в рабочее время. Если удобнее, напишите нам сразу:`, `An AZPO manager will call you at ${phone} during office hours. Or message us right away:`, { fa: `کارشناس AZPO در ساعت کاری با شمارهٔ ‎${phone} تماس می‌گیرد. یا همین حالا به ما پیام دهید:`, de: `Ein AZPO-Experte ruft Sie während der Bürozeiten unter ${phone} an. Oder schreiben Sie uns gleich:` })}</p>
        <a href={waHref} target="_blank" rel="noopener" className={`btn w-full ${dark ? "btn-sky" : "btn-primary"}`}>{t("Написать в WhatsApp", "Message on WhatsApp")}</a>
      </div>
    );
  }

  const input = dark ? "field !border-white/40 !bg-white/10 !text-white placeholder:!text-white/70" : "field";
  return (
    <form onSubmit={submit} onInput={onStart} className="space-y-3">
      <FieldBox id={`${uid}-name`} label={t("Имя", "Name")} ok={isName(name)} dark={dark}>
        <input id={`${uid}-name`} required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
      </FieldBox>
      <PhoneInput id={`${uid}-phone`} label={t("Телефон", "Phone")} required value={phone} onValue={setPhone} lang={lang} dark={dark} className={input} />
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <label className={`flex items-start gap-2.5 text-xs leading-snug ${muted}`}>
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-500" />
        <span>{t("Согласен на обработку персональных данных в соответствии с", "I agree to the processing of my personal data under the")} <Link href={routes(lang).privacy} className={link}>{t("политикой конфиденциальности", "privacy policy")}</Link></span>
      </label>
      <div className="flex items-center gap-3 pt-1">
        <button disabled={state.kind === "sending"} className={`group flex h-12 flex-1 items-center justify-between rounded-full ps-6 pe-1.5 text-sm font-bold transition-colors disabled:opacity-60 ${dark ? "bg-white text-brand-500" : "bg-brand-500 text-white hover:bg-brand-600"}`}>
          <span className="flex-1 text-center">{state.kind === "sending" ? t("Отправляем…", "Sending…") : t("Отправить", "Send")}</span>
          <span aria-hidden className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 ${dark ? "bg-brand-500 text-white" : "bg-white text-brand-500"}`}>
            <svg className="rtl:-scale-x-100" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </button>
        <span className={`text-sm ${muted}`}>{t("или", "or")}</span>
        <a href={telegram} target="_blank" rel="noopener" aria-label="Telegram" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand-500 shadow-[0_1px_4px_rgb(0_0_0/0.2)] transition-colors hover:bg-sky hover:text-white"><MessengerIcon name="telegram" /></a>
        <a href={waHref} target="_blank" rel="noopener" aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#128c4a] shadow-[0_1px_4px_rgb(0_0_0/0.2)] transition-colors hover:bg-[#25D366] hover:text-white"><MessengerIcon name="whatsapp" /></a>
      </div>
      {state.kind === "error" && (
        <p role="alert" className={`text-sm ${dark ? "text-white" : "text-alert"}`}>
          {state.text}{" "}
          <a href={waHref} target="_blank" rel="noopener" className={link}>{t("Написать в WhatsApp", "Message on WhatsApp")}</a>
        </p>
      )}
    </form>
  );
}

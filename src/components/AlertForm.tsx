"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { FORM_MIN_MS } from "@/lib/form-token-time";
import { trIn } from "@/lib/lang";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";
import { useTicketPost } from "@/lib/use-lead-post";
import FieldBox from "./FieldBox";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; text: string };
/** A search: a catalogue page and the filters on top of it, as in the address bar. */
export interface Search { path: string; filters: string }

/** Subscription to new objects for a search: names it in words, asks for a mailbox and the two consents. */
export default function AlertForm({ path, filters, place }: Search & { place: string }) {
  const uid = useId();
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const [email, setEmail] = useState("");
  const [letters, setLetters] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [state, setState] = useState<State>({ kind: "idle" });
  const [found, setFound] = useState<{ key: string; say: string; total: number } | null>(null);
  const send = useTicketPost();
  const since = useRef(0);
  useEffect(() => { since.current = Date.now(); }, []);

  const key = `${path}?${filters}`;
  useEffect(() => {
    const ctrl = new AbortController();
    const sp = new URLSearchParams(filters);
    sp.set("path", path);
    sp.set("say", "1");
    fetch(`/api/listing/?${sp}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : null)).then((j: { say?: string; total: number } | null) => j?.say && setFound({ key, say: j.say, total: j.total })).catch(() => {});
    return () => ctrl.abort();
  }, [path, filters, key]);
  const now = found?.key === key ? found : null;

  const failed = t("Не удалось оформить подписку. Попробуйте позже или напишите нам в WhatsApp.", "Couldn't subscribe you. Please try later or write to us on WhatsApp.");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    setState({ kind: "sending" });
    try {
      // The browser may fill everything in at once: the server takes such a form for a bot's.
      const early = FORM_MIN_MS + 300 - (Date.now() - since.current);
      if (early > 0) await new Promise((r) => setTimeout(r, early));
      const res = await send((token) => fetch("/api/alerts/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, letters, consent, website, path, filters, lang, token }) }));
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(lang === "en" ? failed : j.error || failed);
      track("alert_subscribe", { place });
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", text: err instanceof Error && !(err instanceof TypeError) ? err.message : failed });
    }
  };

  if (state.kind === "sent") {
    return (
      <div role="status" className="rounded-[24px] bg-sand p-6">
        <p className="text-xl font-bold text-ink">{t("Проверьте почту", "Check your mailbox")}</p>
        <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/80">{t(`Мы отправили письмо на ${email}. Нажмите в нём «Подтвердить подписку», и новые объекты начнут приходить.`, `We have sent a letter to ${email}. Press “Confirm the subscription” in it, and new properties will start to arrive.`)}</p>
        <p className="mt-2 text-sm text-slate-600">{t("Письма нет? Загляните в папку «Спам».", "No letter? Look in the spam folder.")}</p>
      </div>
    );
  }
  const link = "font-bold text-brand-500 underline underline-offset-2";
  return (
    <form onSubmit={submit} className="space-y-3" aria-label={t("Подписка на новые объекты", "Subscription to new properties")}>
      <div className="min-h-[76px] rounded-[20px] bg-sand px-5 py-4" aria-live="polite">
        <p className="text-[13px] text-slate-600">{t("Ваш запрос", "Your search")}</p>
        <p className="mt-0.5 text-pretty font-bold leading-snug text-ink">{now?.say ?? "…"}</p>
        {now && <p className="mt-0.5 text-[13px] text-slate-600">{now.total ? t(`Сейчас подходит: ${now.total}`, `Matching now: ${now.total}`) : t("Сейчас таких объектов нет: напишем, как только появится.", "None at the moment: we will write as soon as one appears.")}</p>}
      </div>
      <FieldBox id={`${uid}-e`} label={t("Почта", "E-mail")} ok={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}>
        <input id={`${uid}-e`} type="email" required maxLength={200} autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
      </FieldBox>
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-w`}>Website</label>
        <input id={`${uid}-w`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <label className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-600">
        <input type="checkbox" required checked={letters} onChange={(e) => setLetters(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-500" />
        <span>{t("Согласен получать письма AZPO с новыми объектами. Отписаться можно в один клик.", "I agree to receive AZPO letters with new properties. I can unsubscribe in one click.")}</span>
      </label>
      <label className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-600">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-500" />
        <span>{t("Согласен на обработку персональных данных по", "I agree to the processing of my personal data under the")} <Link href={routes(lang).privacy} target="_blank" className={link}>{t("политике конфиденциальности", "privacy policy")}</Link></span>
      </label>
      <button disabled={state.kind === "sending"} className="btn btn-primary h-12 w-full !py-0 disabled:opacity-60">{state.kind === "sending" ? t("Отправляем…", "Sending…") : t("Подписаться", "Subscribe")}</button>
      {state.kind === "error" && <p role="alert" className="text-sm text-alert">{state.text}</p>}
      <p className="text-center text-[13px] text-slate-600">{t("Не чаще одного письма в день.", "One letter a day at most.")}</p>
    </form>
  );
}

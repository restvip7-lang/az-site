"use client";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { RESUME_ACCEPT, RESUME_MAX, fileSize, resumeExt } from "@/lib/careers";
import { CONTACTS } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { track } from "@/lib/track";
import { comma, trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { useTicketPost } from "@/lib/use-lead-post";
import FieldBox, { isName } from "./FieldBox";
import PhoneInput from "./PhoneInput";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; text: string };

/**
 * Application for a job: contacts, a few words, a résumé file, and the applicant's own consent (not the buyers' one).
 * vacancy: the page is about this one; vacancies: a choice of the open ones, with "no particular vacancy" first.
 */
export default function CareersForm({ vacancy, vacancies = [] }: { vacancy?: number; vacancies?: { id: number; title: string; where: string }[] }) {
  const uid = useId();
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [f, setF] = useState({ name: "", phone: "", email: "", message: "", vacancy: vacancy ? String(vacancy) : "" });
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [state, setState] = useState<State>({ kind: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const send = useTicketPost();
  const started = useRef(false);
  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track("form_start", { form: "careers" });
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  const pick = (chosen: File | undefined) => {
    if (input.current) input.current.value = ""; // the same file can be chosen again after it was removed
    if (!chosen) return;
    const wrong = !resumeExt(chosen.name)
      ? t("Нужен файл PDF, DOC, DOCX, RTF, JPG или PNG.", "The file must be PDF, DOC, DOCX, RTF, JPG or PNG.")
      : chosen.size > RESUME_MAX
        ? t(`Файл ${fileSize(chosen.size, lang)}, а можно до 10 МБ.`, `The file is ${fileSize(chosen.size, lang)}; the limit is 10 MB.`, { fa: `حجم فایل ${fileSize(chosen.size, lang)} است؛ حداکثر 10 مگابایت مجاز است.`, de: `Die Datei ist ${fileSize(chosen.size, lang)} groß, erlaubt sind höchstens 10 MB.` })
        : null;
    setFileError(wrong);
    setFile(wrong ? null : chosen);
    onStart();
  };

  const failed = t("Не удалось отправить отклик.", "Couldn't send your application.");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    if (!file && f.message.trim().length < 10) {
      setFileError(t("Приложите резюме или напишите о себе пару предложений.", "Attach your CV or write a few words about yourself."));
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await send((token) => {
        const fd = new FormData();
        for (const [k, v] of Object.entries(f)) fd.set(k, v);
        fd.set("consent", consent ? "1" : "");
        fd.set("website", website);
        fd.set("lang", lang);
        fd.set("token", token ?? "");
        if (file) fd.set("file", file);
        return fetch("/api/careers/", { method: "POST", body: fd });
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string };
      if (!res.ok || !data.ok) {
        // The server answers in Russian; English pages show their own text instead.
        const own = data.code === "file" ? t("Не удалось открыть файл.", "We couldn't open this file. Please attach another one.") : failed;
        throw new Error(lang !== "ru" ? own : data.error || failed);
      }
      track("job_application", { page: location.pathname });
      setState({ kind: "sent" });
    } catch (err) {
      track("lead_error", { form: "careers" });
      // A dropped connection has the browser's own text in it: ours is clearer.
      setState({ kind: "error", text: err instanceof Error && !(err instanceof TypeError) ? err.message : failed });
    }
  };

  if (state.kind === "sent") {
    return (
      <div role="status" className="rounded-[24px] bg-sand p-6">
        <p className="text-xl font-bold text-ink">{t(`Спасибо, ${f.name}! Отклик отправлен.`, `Thank you, ${f.name}! Your application has been sent.`, { fa: `${f.name}، متشکریم! درخواست شما ارسال شد.`, de: `Vielen Dank, ${f.name}! Ihre Bewerbung ist angekommen.` })}</p>
        <p className="mt-2 text-pretty text-slate-600">{t(`Если опыт подойдёт, мы свяжемся с вами по номеру ${f.phone}${f.email ? " или по почте" : ""}.`, `If your experience fits, we will contact you at ${f.phone}${f.email ? " or by e-mail" : ""}.`, { fa: `اگر تجربهٔ شما مناسب باشد، با شمارهٔ \u200e${f.phone}${f.email ? " یا ایمیل" : ""} تماس می‌گیریم.`, de: `Wenn Ihre Erfahrung zu uns passt, melden wir uns unter ${f.phone}${f.email ? " oder per E-Mail" : ""}.` })}</p>
      </div>
    );
  }

  const link = "font-bold text-brand-500 underline underline-offset-2";
  return (
    <form onSubmit={submit} onInput={onStart} className="space-y-3" aria-label={t("Отклик на вакансию", "Job application")}>
      {!vacancy && vacancies.length > 0 && (
        <FieldBox id={`${uid}-v`} label={t("Вакансия", "Vacancy")} ok={false}>
          <select id={`${uid}-v`} value={f.vacancy} onChange={set("vacancy")} className="field select-chevron cursor-pointer !pt-[19px]">
            <option value="">{t("Без конкретной вакансии", "No particular vacancy")}</option>
            {vacancies.map((v) => <option key={v.id} value={v.id}>{v.title}{comma(lang)}{v.where}</option>)}
          </select>
        </FieldBox>
      )}
      <FieldBox id={`${uid}-n`} label={t("Имя и фамилия", "Full name")} ok={isName(f.name)}>
        <input id={`${uid}-n`} required minLength={2} maxLength={80} autoComplete="name" value={f.name} onChange={set("name")} className="field" />
      </FieldBox>
      <PhoneInput id={`${uid}-p`} label={t("Телефон или WhatsApp", "Phone or WhatsApp")} required value={f.phone} onValue={(phone) => setF((v) => ({ ...v, phone }))} lang={lang} />
      <FieldBox id={`${uid}-e`} label={t("Почта, если удобнее писать", "E-mail, if you prefer")} ok={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)}>
        <input id={`${uid}-e`} type="email" maxLength={200} autoComplete="email" value={f.email} onChange={set("email")} className="field" />
      </FieldBox>
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-w`}>Website</label>
        <input id={`${uid}-w`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div>
        <input ref={input} id={`${uid}-f`} type="file" accept={RESUME_ACCEPT} className="peer sr-only" aria-describedby={fileError ? `${uid}-fe` : undefined} onChange={(e) => pick(e.target.files?.[0])} />
        {file ? (
          <div className="flex items-center gap-3 rounded-[24px] bg-sand py-2.5 ps-5 pe-2.5">
            <DocIcon className="shrink-0 text-brand-500" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-bold text-ink">{file.name}</span>
              <span className="block text-xs tabular-nums text-slate-600">{fileSize(file.size, lang)}</span>
            </span>
            <button type="button" onClick={() => setFile(null)} aria-label={t("Убрать файл", "Remove the file")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl leading-none text-brand-500 transition-colors hover:bg-white">×</button>
          </div>
        ) : (
          <label
            htmlFor={`${uid}-f`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
            className={`flex cursor-pointer items-center gap-3 rounded-[24px] border-2 border-dashed px-5 py-3.5 transition-colors ${over ? "border-brand-500 bg-brand-50" : "border-brand-500/30 hover:border-brand-500/70"}`}
          >
            <DocIcon className="shrink-0 text-brand-500" />
            <span>
              <span className="block text-[15px] font-bold text-brand-500">{t("Приложить резюме", "Attach your CV")}</span>
              <span className="block text-xs text-slate-600">{t("PDF, Word, RTF или фото, до 10 МБ", "PDF, Word, RTF or a photo, up to 10 MB")}</span>
            </span>
          </label>
        )}
        {fileError && <p id={`${uid}-fe`} role="alert" className="mt-1.5 px-4 text-[13px] leading-snug text-alert">{fileError}</p>}
      </div>

      <label className="block">
        <span className="sr-only">{t("О себе", "About you")}</span>
        <textarea rows={3} maxLength={3000} value={f.message} onChange={(e) => { set("message")(e); setFileError(null); }} className="field" placeholder={t("О себе: опыт, языки, ссылка на резюме", "About you: experience, languages, a link to your CV")} />
      </label>

      <label className="flex items-start gap-2.5 text-xs leading-snug text-slate-600">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-brand-500" />
        <span>{t("Даю", "I give")} <Link href={routes(lang).careersConsent} target="_blank" className={link}>{t("согласие на обработку данных соискателя", "consent to the processing of an applicant's data")}</Link></span>
      </label>
      <button disabled={state.kind === "sending"} className="btn btn-primary h-12 w-full !py-0 disabled:opacity-60">{state.kind === "sending" ? t("Отправляем…", "Sending…") : t("Отправить", "Send")}</button>
      {state.kind === "error" && (
        <p role="alert" className="text-sm text-alert">
          {state.text} <a href={`mailto:${CONTACTS.email}`} className={link}>{t("Написать на почту", "Write an e-mail")}</a>
        </p>
      )}
    </form>
  );
}

const DocIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

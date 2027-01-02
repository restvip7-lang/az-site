"use client";
import { useEffect, useState, type ReactNode } from "react";
import { KZ_CALL_HOURS, KZ_TOPICS, KZ_VIA, kzAsk, type KzTopic, type KzVia } from "@/lib/kazakhstan";
import KzOrnament from "./KzOrnament";
import LeadForm from "./LeadForm";
import { MessengerIcon } from "./icons";

export const ASK = "kz-ask";
export type Ask = { topic?: string; via?: string };

/** A button that leads to the form at the end of the page and ticks there what the visitor was reading about. */
export function AskLink({ topic, via, className, children }: Ask & { className: string; children: ReactNode }) {
  return <a href="#lead" onClick={() => window.dispatchEvent(new CustomEvent<Ask>(ASK, { detail: { topic, via } }))} className={className}>{children}</a>;
}

/** An offer to ask, at the end of a section. */
export function AskStrip({ topic, title, text, action }: { topic?: string; title: string; text: string; action: string }) {
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-[24px] bg-white p-5 ring-1 ring-brand-500/10 sm:mt-8 sm:flex-row sm:items-center sm:gap-5 sm:rounded-[32px] sm:p-6">
      <div className="flex flex-1 items-center gap-4">
        <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-500"><MessengerIcon name="phone" size={22} /></span>
        <div>
          <p className="text-pretty text-lg font-bold leading-snug text-ink">{title}</p>
          <p className="mt-1 text-pretty text-[15px] leading-snug text-ink/75">{text}</p>
        </div>
      </div>
      <AskLink topic={topic} className="btn btn-primary shrink-0">{action}</AskLink>
    </div>
  );
}

export function Chips<T extends string>({ legend, items, on, pick }: { legend: string; items: readonly T[]; on: (v: T) => boolean; pick: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold text-white/85">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((v) => (
          <button key={v} type="button" aria-pressed={on(v)} onClick={() => pick(v)} className="h-10 rounded-full px-4 text-sm font-bold tabular-nums ring-1 ring-white/50 transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:ring-white">
            {v}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const HOURS = KZ_CALL_HOURS.map(([a, b]) => `с ${a} до ${b}`);

/** The form of the page for Kazakhstan: what to talk about, a call or a messenger, and when to call. */
export default function KzLead() {
  const [topics, setTopics] = useState<KzTopic[]>([]);
  const [via, setVia] = useState<KzVia>("Звонок");
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { topic, via: how } = (e as CustomEvent<Ask>).detail;
      const [asked, by] = [KZ_TOPICS.find((t) => t === topic), KZ_VIA.find((v) => v === how)];
      if (asked) setTopics((t) => (t.includes(asked) ? t : [...t, asked]));
      if (by) setVia(by);
    };
    window.addEventListener(ASK, onAsk);
    return () => window.removeEventListener(ASK, onAsk);
  }, []);

  const call = via === "Звонок";
  return (
    <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-500 px-4 pb-8 pt-14 text-white sm:rounded-[40px] sm:px-10 sm:pb-12 sm:pt-[4.5rem]">
      <KzOrnament className="absolute inset-x-0 top-0 -scale-y-100 text-kz-gold" />
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-sky/25 blur-3xl" />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
        <div>
          <h2 id="lead-h" className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">Получите консультацию</h2>
          <p className="mt-3 max-w-xl text-pretty leading-relaxed text-white/85">Заполните форму. Менеджер AZPO перезвонит или напишет и ответит на все вопросы: перевод денег, налоги, ВНЖ, выбор квартиры.</p>
          <div className="mt-6 space-y-4">
            <Chips legend="О чём поговорить, можно выбрать несколько" items={KZ_TOPICS} on={(v) => topics.includes(v)} pick={(v) => setTopics((t) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]))} />
            <Chips legend="Как с вами связаться" items={KZ_VIA} on={(v) => via === v} pick={setVia} />
            {call && <Chips legend="Когда позвонить, время Казахстана" items={HOURS} on={(v) => hour === HOURS.indexOf(v)} pick={(v) => setHour((h) => (h === HOURS.indexOf(v) ? null : HOURS.indexOf(v)))} />}
          </div>
        </div>
        <div className="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/25 sm:p-6">
          <LeadForm form="kazakhstan" context={kzAsk(topics, via, call && hour !== null ? KZ_CALL_HOURS[hour] : undefined)} dark />
        </div>
      </div>
    </div>
  );
}

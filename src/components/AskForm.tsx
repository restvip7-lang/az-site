"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { LeadFormKind } from "@/lib/track";
import LeadForm from "./LeadForm";
import { MessengerIcon } from "./icons";

export const ASK = "country-ask";
export type Ask<T = string, V = string> = { topic?: T; via?: V };

/** A button that leads to the form at the end of the page and ticks there what the visitor was reading about. */
export function AskLink<T extends string, V extends string>({ topic, via, className, children }: Ask<T, V> & { className: string; children: ReactNode }) {
  return <a href="#lead" onClick={() => window.dispatchEvent(new CustomEvent<Ask>(ASK, { detail: { topic, via } }))} className={className}>{children}</a>;
}

/** An offer to ask, at the end of a section. */
export function AskStrip<T extends string>({ topic, title, text, action }: { topic?: T; title: string; text: string; action: string }) {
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

/** The form of a page for the citizens of one country: what to talk about, a call or a messenger, and when to call. */
export default function AskForm<T extends string, V extends string>({ form, ornament, title, text, topics, vias, hours, ask }: {
  form: LeadFormKind;
  ornament: ReactNode;
  title: string;
  text: string;
  topics: { legend: string; items: readonly T[] };
  /** The first way is a call. */
  vias: { legend: string; items: readonly V[] };
  hours: { legend: string; items: readonly string[] };
  /** The answers in words for the manager; `hour` is the chosen line of `hours`. */
  ask: (topics: readonly T[], via: V, hour?: number) => string;
}) {
  const [picked, setPicked] = useState<T[]>([]);
  const [via, setVia] = useState<V>(vias.items[0]);
  const [hour, setHour] = useState<number>();

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { topic, via: how } = (e as CustomEvent<Ask<T, V>>).detail;
      if (topic) setPicked((t) => (t.includes(topic) ? t : [...t, topic]));
      if (how) setVia(how);
    };
    window.addEventListener(ASK, onAsk);
    return () => window.removeEventListener(ASK, onAsk);
  }, []);

  const call = via === vias.items[0];
  return (
    <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-500 px-4 pb-8 pt-14 text-white sm:rounded-[40px] sm:px-10 sm:pb-12 sm:pt-[4.5rem]">
      {ornament}
      <div aria-hidden className="absolute -end-24 -top-24 -z-10 h-72 w-72 rounded-full bg-sky/25 blur-3xl" />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
        <div>
          <h2 id="lead-h" className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 max-w-xl text-pretty leading-relaxed text-white/85">{text}</p>
          <div className="mt-6 space-y-4">
            <Chips legend={topics.legend} items={topics.items} on={(v) => picked.includes(v)} pick={(v) => setPicked((t) => (t.includes(v) ? t.filter((x) => x !== v) : [...t, v]))} />
            <Chips legend={vias.legend} items={vias.items} on={(v) => via === v} pick={setVia} />
            {call && <Chips legend={hours.legend} items={hours.items} on={(v) => hour === hours.items.indexOf(v)} pick={(v) => setHour((h) => (h === hours.items.indexOf(v) ? undefined : hours.items.indexOf(v)))} />}
          </div>
        </div>
        <div className="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/25 sm:p-6">
          <LeadForm form={form} context={ask(picked, via, call ? hour : undefined)} dark />
        </div>
      </div>
    </div>
  );
}

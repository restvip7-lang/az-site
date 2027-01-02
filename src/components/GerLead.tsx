"use client";
import { useEffect, useState } from "react";
import { ASK_TALK, ASK_TOPICS, ASK_VIA, GER_CALL_HOURS, gerAsk, gerSaid, type GerTalk, type GerTopic, type GerVia } from "@/lib/germany/ask";
import { ASK, Chips, type Ask } from "./AskForm";
import Fachwerk from "./Fachwerk";
import LeadForm from "./LeadForm";

const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];

/** The form of the page for Germany: what to talk about, in which language, how and when. The manager gets it in Russian. */
export default function GerLead({ t, lang, hours }: { t: { h: string; p: string; topics: string; talk: string; via: string; when: string }; lang: "de" | "ru"; hours: string[] }) {
  const [topics, setTopics] = useState<GerTopic[]>([]);
  const [via, setVia] = useState<GerVia>("call");
  const [talk, setTalk] = useState<GerTalk | null>(null);
  const [hour, setHour] = useState<number | null>(null);

  useEffect(() => {
    const onAsk = (e: Event) => {
      const { topic, via: how } = (e as CustomEvent<Ask>).detail;
      const [asked, by] = [keys(ASK_TOPICS).find((k) => k === topic), keys(ASK_VIA).find((k) => k === how)];
      if (asked) setTopics((list) => (list.includes(asked) ? list : [...list, asked]));
      if (by) setVia(by);
    };
    window.addEventListener(ASK, onAsk);
    return () => window.removeEventListener(ASK, onAsk);
  }, []);

  /** Buttons show words, the state keeps keys. */
  const chips = <K extends string>(legend: string, of: Record<K, { de: string; ru: string }>, on: (k: K) => boolean, pick: (k: K) => void) => {
    const key = (v: string) => keys(of).find((k) => of[k][lang] === v)!;
    return <Chips legend={legend} items={keys(of).map((k) => of[k][lang])} on={(v) => on(key(v))} pick={(v) => pick(key(v))} />;
  };
  const call = via === "call";
  return (
    <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-500 px-4 pb-8 pt-14 text-white sm:rounded-[40px] sm:px-10 sm:pb-12 sm:pt-[4.5rem]">
      <Fachwerk className="absolute inset-x-0 top-0" />
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-sky/25 blur-3xl" />
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
        <div>
          <h2 id="lead-h" className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{t.h}</h2>
          <p className="mt-3 max-w-xl text-pretty leading-relaxed text-white/85">{t.p}</p>
          <div className="mt-6 space-y-4">
            {chips(t.topics, ASK_TOPICS, (k) => topics.includes(k), (k) => setTopics((list) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k])))}
            {chips(t.talk, ASK_TALK, (k) => talk === k, (k) => setTalk((x) => (x === k ? null : k)))}
            {chips(t.via, ASK_VIA, (k) => via === k, (k) => setVia(k))}
            {call && <Chips legend={t.when} items={hours} on={(v) => hour === hours.indexOf(v)} pick={(v) => setHour((h) => (h === hours.indexOf(v) ? null : hours.indexOf(v)))} />}
          </div>
        </div>
        <div className="rounded-[24px] bg-white/10 p-4 ring-1 ring-white/25 sm:p-6">
          <LeadForm form="germany" context={gerAsk({ topics, via, talk, hours: call && hour !== null ? GER_CALL_HOURS[hour] : undefined })} said={gerSaid(topics, lang)} dark />
        </div>
      </div>
    </div>
  );
}

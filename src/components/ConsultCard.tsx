"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import LeadForm from "./LeadForm";
import { ArrowDot } from "./ui";
import { useLang } from "@/lib/use-lang";
import { trIn } from "@/lib/lang";

export interface Expert { name: string; role: string; photo: string }

/**
 * "Форма консультации" from the side of the azpo.ru catalogue and property pages:
 * a tab-shaped title, a carousel of the company's property experts, and the lead form.
 * The carousel starts at a random expert and moves on by itself, so every expert is shown as often
 * as the others. It stops while the visitor points at or fills the form, and after they use the arrows.
 */
export default function ConsultCard({ experts, context, sticky = true }: { experts: Expert[]; context?: string; sticky?: boolean }) {
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const n = experts.length;
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const e = experts[i % n];
  const step = (d: number) => {
    setAuto(false);
    setI((v) => (v + d + n) % n);
  };

  useEffect(() => {
    setI(Math.floor(Math.random() * n));
    setReady(true);
  }, [n]);

  useEffect(() => {
    if (!auto || paused || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), 6000);
    return () => clearInterval(id);
  }, [auto, paused, n]);

  return (
    <aside
      aria-label={t("Форма консультации", "Consultation form")}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(ev) => !ev.currentTarget.contains(ev.relatedTarget as Node | null) && setPaused(false)}
      className={`${sticky ? "lg:sticky lg:top-[84px]" : ""} rounded-[40px] bg-white px-5 pb-6 sm:px-7`}
    >
      <p className="mx-auto -mt-px w-fit rounded-b-[24px] bg-brand-500 px-8 py-2.5 text-center font-bold text-white">{t("Форма консультации", "Consultation form")}</p>
      {e && (
        <div className={`mt-5 flex items-center gap-2 ${ready ? "" : "invisible"}`}>
          <button type="button" onClick={() => step(-1)} aria-label={t("Предыдущий специалист", "Previous specialist")} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:text-brand-500"><ArrowDot dir="left" /></button>
          <div className="flex min-w-0 flex-1 items-center gap-3" aria-live={auto ? "off" : "polite"}>
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-sand">
              <Image key={e.photo} src={e.photo} alt="" fill sizes="56px" className="animate-fade object-cover object-top" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink">{e.name}</span>
              <span className="block text-xs leading-snug text-slate-600">{e.role}</span>
            </span>
          </div>
          <button type="button" onClick={() => step(1)} aria-label={t("Следующий специалист", "Next specialist")} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink/60 transition-colors hover:text-brand-500"><ArrowDot /></button>
        </div>
      )}
      <div className="mt-5"><LeadForm context={context} /></div>
    </aside>
  );
}

"use client";
import { useState } from "react";
import { topic, trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import LeadForm from "@/components/LeadForm";

type Group = { key: string; ru: string; en: string; options: [string, string][] };

const GROUPS: Group[] = [
  { key: "city", ru: "Где", en: "Where", options: [["Алания", "Alanya"], ["Анталия", "Antalya"], ["Стамбул", "Istanbul"], ["Пока не знаю", "Not sure yet"]] },
  { key: "budget", ru: "Бюджет", en: "Budget", options: [["до 100 000 €", "up to €100,000"], ["100–200 тыс. €", "€100–200k"], ["200–400 тыс. €", "€200–400k"], ["от 400 000 €", "€400,000+"]] },
  { key: "goal", ru: "Для чего", en: "Purpose", options: [["Для жизни", "To live"], ["Для отдыха", "For holidays"], ["Сдавать в аренду", "To rent out"], ["ВНЖ или гражданство", "Residence or citizenship"]] },
  { key: "via", ru: "Куда прислать", en: "Send to", options: [["WhatsApp", "WhatsApp"], ["Telegram", "Telegram"], ["Звонок", "Phone call"]] },
];

/**
 * Personal selection: four taps, then name and phone. The answers travel with the lead as its context,
 * so the manager sees the request in the mail, Telegram and CRM without asking again.
 */
export default function SelectionForm() {
  const lang = useLang();
  const t = (ru: string, enText: string, more?: More) => trIn(lang, ru, enText, more);
  const [pick, setPick] = useState<Record<string, number>>({});

  const picked = GROUPS.filter((g) => pick[g.key] !== undefined).map((g) => ({ g, o: g.options[pick[g.key]] }));
  const ru = picked.map(({ g, o }) => `${g.ru}: ${o[0]}`);
  const context = topic(lang, ["Персональная подборка", ...ru].join("; "),
    [t("Персональная подборка", "Personal selection"), ...(lang === "fa" ? picked.map(({ g, o }) => `${t(g.ru, g.en)}: ${t(o[0], o[1])}`) : ru)].join(lang === "fa" ? "؛ " : "; "));

  return (
    <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-500 px-4 py-8 text-white sm:rounded-[40px] sm:px-10 sm:py-12">
      <div aria-hidden className="absolute -end-24 -top-24 -z-10 h-72 w-72 rounded-full bg-sky/25 blur-3xl" />
      <div className="mx-auto grid max-w-[1100px] gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <div>
          <h2 className="text-balance text-2xl font-bold leading-tight sm:text-3xl">{t("Подберём варианты под вашу задачу", "We will pick options for your goal")}</h2>
          <p className="mt-2 max-w-md text-pretty text-white/85">{t("Отметьте, что важно, и эксперт AZPO пришлёт подборку с ценами, планировками и фото в удобный мессенджер.", "Tick what matters and an AZPO expert will send a selection with prices, layouts and photos to your messenger.")}</p>
          <div className="mt-6 space-y-4">
            {GROUPS.map((g) => (
              <fieldset key={g.key}>
                <legend className="mb-2 text-[13px] font-bold text-white/85">{trIn(lang, g.ru, g.en)}</legend>
                <div className="flex flex-wrap gap-2">
                  {g.options.map(([ru, eng], i) => (
                    <button
                      key={ru}
                      type="button"
                      aria-pressed={pick[g.key] === i}
                      onClick={() => setPick((p) => { const n = { ...p }; if (n[g.key] === i) delete n[g.key]; else n[g.key] = i; return n; })}
                      className="h-10 rounded-full px-4 text-sm font-bold ring-1 ring-white/50 transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-brand-500 aria-pressed:ring-white"
                    >
                      {t(ru, eng)}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        <div className="rounded-[24px] bg-white/10 p-5 ring-1 ring-white/25 sm:p-6">
          <LeadForm form="selection" context={context} dark />
        </div>
      </div>
    </div>
  );
}

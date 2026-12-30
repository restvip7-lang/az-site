"use client";
import { useEffect, useState } from "react";
import { readChoice, saveChoice } from "@/lib/cookie-choice";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

/** On the privacy page: turns Yandex Metrika (and every other counter) off in this browser, and back on. */
export default function MetrikaSwitch() {
  const lang = useLang();
  const [off, setOff] = useState(false);
  useEffect(() => setOff(readChoice() === "necessary"), []);
  const set = (next: boolean) => {
    saveChoice(next ? "necessary" : "metrika");
    // The documented switch of Metrika: stops the counter that is already running on this page.
    (window as unknown as Record<string, unknown>)[`disableYaCounter${process.env.NEXT_PUBLIC_YM_ID}`] = next;
    setOff(next);
  };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" onClick={() => set(!off)} className="min-h-11 rounded-full px-5 py-2 text-sm font-bold text-brand-500 ring-1 ring-brand-500/30 transition-colors duration-150 hover:bg-sand">
        {off ? trIn(lang, "Включить Яндекс Метрику", "Turn Yandex Metrica on") : trIn(lang, "Отключить Яндекс Метрику", "Turn Yandex Metrica off")}
      </button>
      <p role="status" className="text-sm text-slate-600">{off && trIn(lang, "Счётчики отключены в этом браузере.", "The counters are off in this browser.")}</p>
    </div>
  );
}

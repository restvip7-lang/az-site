"use client";
import { useEffect, useState } from "react";
import { asksFirst, readChoice, saveChoice } from "@/lib/cookie-choice";
import { gaId } from "@/lib/ga";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

/** On the privacy page: on German pages opens the cookie window again; elsewhere turns Yandex Metrika (and every other counter) off in this browser, and back on. */
export default function MetrikaSwitch() {
  const lang = useLang();
  const [off, setOff] = useState(false);
  useEffect(() => setOff(readChoice() === "necessary"), []);
  const set = (next: boolean) => {
    saveChoice(next ? "necessary" : "metrika");
    // The documented switches of Metrika and Google: stop the counters that are already running on this page.
    const w = window as unknown as Record<string, unknown>;
    w[`disableYaCounter${process.env.NEXT_PUBLIC_YM_ID}`] = next;
    const ga = gaId(lang);
    if (ga) w[`ga-disable-${ga}`] = true;
    setOff(next);
  };
  if (asksFirst(lang)) {
    return <button id="cookies" type="button" onClick={() => window.dispatchEvent(new Event("consent:open"))} className="btn btn-primary mt-4 scroll-mt-40">Cookie-Auswahl ändern</button>;
  }
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" onClick={() => set(!off)} className="min-h-11 rounded-full px-5 py-2 text-sm font-bold text-brand-500 ring-1 ring-brand-500/30 transition-colors duration-150 hover:bg-sand">
        {off ? trIn(lang, "Включить Яндекс Метрику", "Turn Yandex Metrica on") : trIn(lang, "Отключить Яндекс Метрику", "Turn Yandex Metrica off")}
      </button>
      <p role="status" className="text-sm text-slate-600">{off && trIn(lang, "Счётчики отключены в этом браузере.", "The counters are off in this browser.")}</p>
    </div>
  );
}

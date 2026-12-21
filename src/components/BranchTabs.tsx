"use client";
// Offices on the About page, one at a time: tabs above the card instead of a long scroll.
// #alanya and #antalya in the address open their tab.
import { Children, useEffect, useState, type ReactNode } from "react";

type Tab = { id: string; label: string };

export default function BranchTabs({ tabs, label, children }: { tabs: Tab[]; label: string; children: ReactNode }) {
  const [active, setActive] = useState(tabs[0].id);
  const panels = Children.toArray(children);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!tabs.some((t) => t.id === id)) return;
      setActive(id);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  return (
    <div>
      <div role="tablist" aria-label={label} className="mb-5 flex flex-wrap gap-2 text-sm font-bold sm:mb-6 sm:text-base">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={on} aria-controls={t.id}
              onClick={() => setActive(t.id)}
              className={`rounded-full px-5 py-2.5 ring-1 transition-[color,background-color,box-shadow] duration-200 ease-out sm:px-7 sm:py-3 ${on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink ring-brand-500/10 hover:text-brand-500 hover:ring-brand-500/40"}`}>
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t, i) => (
        <div key={t.id} id={t.id} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={t.id !== active} className="scroll-mt-36">
          {panels[i]}
        </div>
      ))}
    </div>
  );
}

"use client";
import { useId, useState } from "react";
import { useTr } from "@/lib/use-lang";

/** The rest of a list under one button. It is in the HTML from the start, so search engines read all of it. */
export default function MoreBelow({ label, children }: { label: string; children: React.ReactNode }) {
  const t = useTr();
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div id={id} hidden={!open} className="animate-fade mt-3">{children}</div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mx-auto mt-4 flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-2 text-[15px] font-bold text-brand-500 ring-1 ring-brand-500/15 transition-colors hover:bg-brand-100">
        {open ? t("Свернуть", "Show less") : label}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className={open ? "rotate-180" : ""}><path d="m6 9 6 6 6-6" /></svg>
      </button>
    </>
  );
}

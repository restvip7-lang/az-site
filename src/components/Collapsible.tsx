"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/use-lang";

/**
 * Long text folded to a few lines with a "Показать ещё" tab, as on azpo.ru. The whole text is in the HTML
 * (search engines and screen readers get all of it); only its visible height changes.
 */
export default function Collapsible({ children, height = 220 }: { children: React.ReactNode; height?: number }) {
  const en = useLang() === "en";
  const ref = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (ref.current && ref.current.scrollHeight > height + 80) setLong(true);
  }, [height]);
  return (
    <div className="relative">
      <div ref={ref} style={long && !open ? { maxHeight: height } : undefined} className={long && !open ? "overflow-hidden [mask-image:linear-gradient(180deg,#000_60%,transparent)]" : ""}>
        {children}
      </div>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="mx-auto mt-3 flex items-center gap-2 rounded-full bg-sand px-6 py-2 text-sm font-bold text-brand-500 transition-colors hover:bg-brand-100">
          {open ? (en ? "Show less" : "Свернуть") : en ? "Show more" : "Показать ещё"}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className={open ? "rotate-180" : ""}><path d="m6 9 6 6 6-6" /></svg>
        </button>
      )}
    </div>
  );
}

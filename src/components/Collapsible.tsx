"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLang } from "@/lib/use-lang";
import { trIn } from "@/lib/lang";

/**
 * Long text folded to its beginning with one button, as on azpo.ru. The whole text is in the HTML
 * (search engines and screen readers get all of it); only its visible height changes.
 * `folded`: known to be long, so it arrives folded and the page does not jump when it loads.
 */
export default function Collapsible({ children, height = 220, folded = false, more }: { children: React.ReactNode; height?: number; folded?: boolean; more?: string }) {
  const lang = useLang();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const [long, setLong] = useState(folded);
  const [open, setOpen] = useState(false);
  const shut = long && !open;
  useEffect(() => {
    if (ref.current) setLong(ref.current.scrollHeight > height + 80);
  }, [height]);

  function toggle() {
    setOpen(!open);
    // Folding a long text from its end: stay at its beginning instead of far below it.
    if (open && root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ block: "start" });
  }
  // The browser scrolls the folded text to a word found with Ctrl+F or to a link reached with Tab: open it then.
  function reveal(e: React.UIEvent<HTMLDivElement>) {
    if (!shut || e.target !== ref.current || !ref.current.scrollTop) return;
    ref.current.scrollTop = 0;
    setOpen(true);
  }

  return (
    <div ref={root} className="relative scroll-mt-28">
      <div id={id} ref={ref} onScroll={reveal} style={shut ? { maxHeight: height } : undefined} className={shut ? "overflow-hidden [mask-image:linear-gradient(180deg,#000_calc(100%_-_110px),transparent)]" : ""}>
        {children}
      </div>
      {long && (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle} className="mx-auto mt-3 flex min-h-11 items-center gap-2 rounded-full bg-sand px-6 py-2 text-sm font-bold text-brand-500 ring-1 ring-brand-500/15 transition-colors hover:bg-brand-100">
          {open ? trIn(lang, "Свернуть", "Show less") : more ?? trIn(lang, "Показать ещё", "Show more")}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden className={open ? "rotate-180" : ""}><path d="m6 9 6 6 6-6" /></svg>
        </button>
      )}
    </div>
  );
}

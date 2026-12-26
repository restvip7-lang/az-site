"use client";
import { useEffect, useState } from "react";
import { useTr } from "@/lib/use-lang";

/** "Back to top": shows after a screen and a half of scrolling; above the WhatsApp button and the phone bottom bar. */
export default function ScrollTop() {
  const t = useTr();
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setOn(window.scrollY > window.innerHeight * 1.5));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
    };
  }, []);
  const up = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <button
      type="button"
      onClick={up}
      aria-label={t("Наверх", "Back to top")}
      tabIndex={on ? 0 : -1}
      aria-hidden={!on}
      className={`fixed bottom-[calc(88px+env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 md:h-12 md:w-12 items-center justify-center rounded-full bg-white text-brand-500 shadow-[0_10px_30px_-12px_rgb(22_52_87/0.6)] ring-1 ring-brand-500/15 transition-[opacity,translate,background-color,color] duration-200 ease-out hover:bg-brand-500 hover:text-white lg:bottom-24 lg:right-7 lg:[html[data-jivo=on]_&]:bottom-[136px] lg:[html[data-jivo=on]_&]:right-[44px] lg:[html[lang=en][data-jivo=on]_&]:bottom-[176px] ${on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import LeadForm from "./LeadForm";
import JivoChatButton from "./JivoChatButton";
import { MessengerIcon } from "./icons";

const Line = ({ d, size = 22 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
const WRITE = "M21 14.5a2 2 0 0 1-2 2H8.5L4 20.5V5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM8.5 8.5h8M8.5 12h5";
const PIN = "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";

/**
 * Phone and tablet (below lg): a floating dock with the ways to reach AZPO. «Написать» in the middle opens a short form from below,
 * the messengers and the call sit on either side, «Контакты» leads to the offices.
 * Pages with their own bar (a property) hide it: body:has([data-own-bar]) in globals.css.
 */
export default function QuickBar() {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const back = opener.current;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    sheet.current?.querySelector<HTMLElement>("input:not([tabindex='-1'])")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !sheet.current) return;
      // Keep the keyboard inside the sheet while it is open.
      const items = [...sheet.current.querySelectorAll<HTMLElement>("a[href], button, input:not([tabindex='-1'])")].filter((el) => !el.hasAttribute("disabled"));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      back?.focus({ preventScroll: true });
    };
  }, [open]);

  const side = "flex h-full flex-col items-center justify-end gap-1 pb-2.5 rounded-2xl text-[11px] font-bold leading-none text-brand-700 transition-colors active:bg-sand";
  return (
    <>
      <nav aria-label={t("Быстрая связь", "Quick contact")} className="quick-dock fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[480px] lg:hidden">
        <ul className="grid h-16 grid-cols-5 rounded-[22px] bg-white/95 px-1 shadow-[0_18px_40px_-16px_rgb(22_52_87/0.55)] ring-1 ring-brand-500/10 backdrop-blur">
          <li>
            <a href={lineOf(lang).phoneHref} className={side}><span className="text-brand-500"><MessengerIcon name="phone" size={21} /></span>{t("Звонок", "Call")}</a>
          </li>
          <li>
            <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" className={side}><span className="text-[#128c4a]"><MessengerIcon name="whatsapp" size={22} /></span>{t("WhatsApp", "WhatsApp")}</a>
          </li>
          <li className="relative">
            <button
              ref={opener}
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="quick-sheet"
              className="absolute inset-x-0 -top-5 bottom-0 flex flex-col items-center justify-between pb-2.5 text-[11px] font-bold leading-none text-brand-700"
            >
              <span
                // Once per visit, after half of a long page: a reminder that a question can be asked right here.
                data-hl="ring" data-once="write-nudge" data-after="half"
                className="[--ring:rgb(63_185_231/0.55)] flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_10px_22px_-8px_rgb(46_90_144/0.9)] ring-4 ring-white transition-transform duration-150 ease-out active:scale-95"
              >
                <Line d={WRITE} size={24} />
              </span>
              {t("Написать", "Message")}
            </button>
          </li>
          <li>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" className={side}><span className="text-[#229ed9]"><MessengerIcon name="telegram" size={21} /></span>{t("Telegram", "Telegram")}</a>
          </li>
          <li>
            <Link href={routes(lang).contacts} className={side}><span className="text-brand-500"><Line d={PIN} /></span>{t("Контакты", "Contacts")}</Link>
          </li>
        </ul>
      </nav>

      {open && createPortal(
        <>
          <div aria-hidden className="fixed inset-0 z-[60] animate-veil bg-brand-900/45 lg:hidden" onClick={() => setOpen(false)} />
          <div
            ref={sheet}
            id="quick-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-sheet-h"
            className="fixed inset-x-0 bottom-0 z-[61] mx-auto max-h-[90svh] max-w-lg animate-sheet overflow-y-auto rounded-t-[28px] bg-white px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl lg:hidden"
          >
            <div aria-hidden className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-brand-100" />
            <div className="mb-1 flex items-start justify-between gap-4">
              <h2 id="quick-sheet-h" className="text-xl font-bold text-ink">{t("Напишите нам", "Message us")}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={t("Закрыть", "Close")} title={t("Закрыть", "Close")} className="-me-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-brand-500">
                <Line d="M6 6l12 12M18 6 6 18" size={18} />
              </button>
            </div>
            <p className="mb-5 text-sm text-slate-600">{t("Оставьте имя и телефон: менеджер AZPO свяжется с вами. Или выберите мессенджер внизу.", "Leave your name and phone and an AZPO manager will get back to you. Or pick a messenger below.")}</p>
            <LeadForm form="quick" />
            <JivoChatButton
              label={t("Открыть онлайн-чат", "Open the live chat")}
              onOpen={() => setOpen(false)}
              className="mt-4 w-full items-center justify-center gap-2 rounded-full border border-brand-500/25 px-5 py-3 text-sm font-bold text-brand-500 transition-colors active:bg-sand"
            >
              <Line d={WRITE} size={18} />
              {t("Или напишите в онлайн-чат", "Or write in the live chat")}
            </JivoChatButton>
          </div>
        </>,
        document.body,
      )}
    </>
  );
}

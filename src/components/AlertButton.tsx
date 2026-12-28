"use client";
import { useEffect, useRef, useState } from "react";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import AlertForm, { type Search } from "./AlertForm";

const Bell = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0"><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9ZM10 19.5a2.2 2.2 0 0 0 4 0" /></svg>
);

/** Opens the subscription to new objects for a search. The form is made only when the window opens. */
export default function AlertButton({ path, filters = "", place, children, className }: Partial<Search> & { path: string; place: string; children?: React.ReactNode; className?: string }) {
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!open) return;
    box.current?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); }} aria-haspopup="dialog"
        className={className ?? "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1.5 text-sm font-bold text-brand-500 ring-1 ring-brand-500/20 transition-[box-shadow] duration-150 hover:ring-brand-500"}>
        <Bell />{children ?? t("Сообщить о новых", "Notify me of new ones")}
      </button>
      {open && (
        <dialog ref={box} onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && box.current?.close()} aria-label={t("Подписка на новые объекты", "Subscription to new properties")}
          className="m-auto w-[min(460px,calc(100vw-24px))] rounded-[28px] bg-white p-0 text-left text-base font-normal text-ink shadow-2xl backdrop:bg-black/45">
          <div className="p-5 sm:p-7">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-pretty text-xl font-bold leading-snug">{t("Напишем, когда появится новый объект", "We will write when a new property appears")}</h2>
              <button type="button" onClick={() => box.current?.close()} aria-label={t("Закрыть", "Close")} className="-mr-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-xl leading-none text-brand-500">×</button>
            </div>
            <AlertForm path={path} filters={filters} place={place} />
          </div>
        </dialog>
      )}
    </>
  );
}

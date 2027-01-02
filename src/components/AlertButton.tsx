"use client";
import { useState } from "react";
import { trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import AlertForm, { type Search } from "./AlertForm";
import Modal from "./Modal";

const Bell = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0"><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9ZM10 19.5a2.2 2.2 0 0 0 4 0" /></svg>
);

/** Opens the subscription to new objects for a search. The form is made only when the window opens. */
export default function AlertButton({ path, filters = "", place, children, className }: Partial<Search> & { path: string; place: string; children?: React.ReactNode; className?: string }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => { setOpen(true); }} aria-haspopup="dialog"
        className={className ?? "inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1.5 text-sm font-bold text-brand-500 ring-1 ring-brand-500/20 transition-[box-shadow] duration-150 hover:ring-brand-500"}>
        <Bell />{children ?? t("Сообщить о новых", "Notify me of new ones")}
      </button>
      {open && (
        <Modal title={t("Напишем, когда появится новый объект", "We will write when a new property appears")} label={t("Подписка на новые объекты", "Subscription to new properties")} onClose={() => setOpen(false)}>
          <AlertForm path={path} filters={filters} place={place} />
        </Modal>
      )}
    </>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

/** A window over the page, open while it is on the page. With a mouse the cursor goes straight to the first field. */
export default function Modal({ title, label = title, onClose, children }: { title: string; label?: string; onClose: () => void; children: React.ReactNode }) {
  const lang = useLang();
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    d?.showModal();
    // On a phone the keyboard would cover the window before it is read.
    if (matchMedia("(pointer: fine)").matches) d?.querySelector<HTMLElement>("form input:not([type=checkbox]):not([tabindex='-1'])")?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; };
  }, []);
  return (
    <dialog ref={box} onClose={onClose} onClick={(e) => e.target === e.currentTarget && box.current?.close()} aria-label={label}
      className="m-auto w-[min(460px,calc(100vw-24px))] rounded-[28px] bg-white p-0 text-start text-base font-normal text-ink shadow-2xl backdrop:bg-black/45">
      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-pretty text-xl font-bold leading-snug">{title}</h2>
          <button type="button" onClick={() => box.current?.close()} aria-label={trIn(lang, "Закрыть", "Close")} className="-me-1 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-xl leading-none text-brand-500">×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

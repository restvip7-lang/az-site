"use client";
import { useState } from "react";
import type { LeadFormKind } from "@/lib/track";
import LeadForm from "./LeadForm";
import Modal from "./Modal";

/** Opens the request form in a window, already saying what is asked for: `context` goes to the manager. */
export default function AskButton({ title, text, context, form = "object", className, children }: {
  title: string; text?: string; context: string; form?: LeadFormKind; className?: string; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={className}>{children}</button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          {text && <p className="-mt-1 mb-5 text-pretty text-[15px] leading-snug text-slate-600">{text}</p>}
          <LeadForm form={form} context={context} />
        </Modal>
      )}
    </>
  );
}

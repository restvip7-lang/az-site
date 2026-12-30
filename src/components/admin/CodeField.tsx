"use client";
import { useEffect, useRef } from "react";
import { usePending } from "@/components/admin/AdminUI";
import { useT } from "@/lib/admin/i18n/client";

/**
 * The 6-digit code from an authenticator app: six underlined slots, each digit lands on its own line.
 * Spaces and other characters (a pasted "123 456") are dropped as the visitor types. The sixth digit sends the form;
 * after a wrong code the field is empty again and ready for the next one.
 */
export default function CodeField({ autoFocus = false }: { autoFocus?: boolean }) {
  const t = useT();
  const pending = usePending();
  const ref = useRef<HTMLInputElement>(null);
  const sent = useRef(""); // the code being checked: it cannot be changed or sent twice meanwhile
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && !pending) {
      sent.current = "";
      if (ref.current) {
        ref.current.value = "";
        ref.current.focus();
      }
    }
    wasPending.current = pending;
  }, [pending]);
  return (
    <input
      ref={ref}
      name="code"
      required
      autoFocus={autoFocus}
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={7}
      spellCheck={false}
      title={t("6 цифр")}
      onInput={(e) => {
        const el = e.currentTarget;
        if (sent.current) {
          el.value = sent.current;
          return;
        }
        el.value = el.value.replace(/\D/g, "").slice(0, 6);
        if (el.value.length === 6) {
          sent.current = el.value;
          el.form?.requestSubmit();
        }
      }}
      className="adm-input adm-code"
    />
  );
}

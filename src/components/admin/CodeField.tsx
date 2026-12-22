"use client";
import { useT } from "@/lib/admin/i18n/client";

/**
 * The 6-digit code from an authenticator app: six underlined slots, each digit lands on its own line.
 * Spaces and other characters (a pasted "123 456") are dropped as the visitor types.
 */
export default function CodeField({ autoFocus = false }: { autoFocus?: boolean }) {
  const t = useT();
  return (
    <input
      name="code"
      required
      autoFocus={autoFocus}
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={7}
      spellCheck={false}
      title={t("6 цифр")}
      onInput={(e) => { const el = e.currentTarget; el.value = el.value.replace(/\D/g, "").slice(0, 6); }}
      className="adm-input adm-code"
    />
  );
}

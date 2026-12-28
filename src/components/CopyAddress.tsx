"use client";
import { useState } from "react";
import { useTr } from "@/lib/use-lang";

/** Copies an address in Turkish, as a taxi driver needs it. */
export default function CopyAddress({ address }: { address: string }) {
  const t = useTr();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <button type="button" onClick={copy} className="inline-flex h-9 items-center gap-2 rounded-full bg-brand-50 px-3.5 text-[13px] font-bold text-brand-500 transition-colors hover:bg-brand-100">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
      <span aria-live="polite">{copied ? t("Скопировано", "Copied") : t("Скопировать адрес для такси", "Copy the address for a taxi")}</span>
    </button>
  );
}

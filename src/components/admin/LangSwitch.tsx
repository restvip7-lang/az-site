"use client";
// RU / TR / EN: changes the admin's language at once; works without scripts too (a plain form).
import { useFormStatus } from "react-dom";
import { setLangAction } from "@/app/admin/lang-actions";
import { LANGS } from "@/lib/admin/i18n";
import { useLang, useT } from "@/lib/admin/i18n/client";

function Choice({ id, short, name, current, dark }: { id: string; short: string; name: string; current: boolean; dark?: boolean }) {
  const { pending, data } = useFormStatus();
  const busy = pending && data?.get("lang") === id;
  const base = "min-w-10 rounded-full px-2.5 py-1 text-xs font-black tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2";
  const look = dark
    ? current ? "bg-white text-brand-500 focus-visible:ring-sky" : "text-white/75 hover:bg-white/10 hover:text-white focus-visible:ring-white"
    : current ? "bg-brand-500 text-white focus-visible:ring-sky" : "text-slate-600 hover:bg-brand-50 hover:text-brand-600 focus-visible:ring-brand-500";
  return (
    <button type="submit" name="lang" value={id} lang={id} aria-pressed={current} aria-label={name} data-tip={name} disabled={pending}
      className={`${base} ${look} ${busy ? "opacity-60" : ""}`}>
      {short}
    </button>
  );
}

export default function LangSwitch({ dark }: { dark?: boolean }) {
  const t = useT();
  const lang = useLang();
  return (
    <form action={setLangAction} role="group" aria-label={t("Язык админки")}
      className={`inline-flex gap-0.5 rounded-full p-0.5 ${dark ? "ring-1 ring-white/30" : "bg-white ring-1 ring-brand-500/15"}`}>
      {LANGS.map((l) => <Choice key={l.id} id={l.id} short={l.short} name={l.name} current={l.id === lang} dark={dark} />)}
    </form>
  );
}

"use client";
// Language switcher: plain links to the same page in the other language (spec 4.4: an <a href>, not a script
// that swaps texts in place). Pages that have no English version (the blog) lead to the other language's home.
import { usePathname } from "next/navigation";
import { LANGS, type Lang } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

const LABEL: Record<Lang, { short: string; name: string }> = {
  ru: { short: "RU", name: "Русский" },
  en: { short: "EN", name: "English" },
};

/** Sections that exist in Russian only. */
const RU_ONLY = /^\/(blog|team\/[^/]+)\//;

export function langHref(path: string, to: Lang) {
  const rest = path.replace(/^\/(ru|en)(?=\/|$)/, "") || "/";
  if (to !== "ru" && RU_ONLY.test(rest)) return `/${to}/`;
  return `/${to}${rest.endsWith("/") ? rest : `${rest}/`}`;
}

export default function LangSwitch({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const lang = useLang();
  const path = usePathname() ?? "/";
  return (
    <nav aria-label={lang === "en" ? "Language" : "Язык"} className={`flex items-center rounded-full p-0.5 text-xs font-black ${dark ? "ring-1 ring-white/30" : "bg-sand ring-1 ring-brand-500/10"} ${className}`}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={langHref(path, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          title={LABEL[l].name}
          className={`rounded-full px-2.5 py-1.5 transition-colors ${l === lang ? (dark ? "bg-white text-brand-700" : "bg-brand-500 text-white") : dark ? "text-white/80 hover:text-white" : "text-brand-700 hover:text-brand-500"}`}
        >
          {LABEL[l].short}
        </a>
      ))}
    </nav>
  );
}

"use client";
// Language switcher: plain links to the same page in the other language (spec 4.4: an <a href>, not a script
// that swaps texts in place). Pages that have no English version (the blog, FAQ, new services) lead to the other language's home.
// The reader stays at the same place of the page: the scroll position goes along in sessionStorage.
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LANGS, type Lang } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

const LABEL: Record<Lang, { short: string; name: string }> = {
  ru: { short: "RU", name: "Русский" },
  en: { short: "EN", name: "English" },
};

/** Sections that exist in Russian only (the services marked ruOnly in lib/services). */
const RU_ONLY = /^\/(blog|faq|services\/(viewing-tour|online-viewing|legal-consultation|sell-property))\//;

export function langHref(path: string, to: Lang) {
  const rest = path.replace(/^\/(ru|en)(?=\/|$)/, "") || "/";
  if (to !== "ru" && RU_ONLY.test(rest)) return `/${to}/`;
  return `/${to}${rest.endsWith("/") ? rest : `${rest}/`}`;
}

/**
 * Where the reader was when switching: saved on click, restored on the page in the other language.
 * Stored as a share of the page height, since the two versions differ slightly in length.
 */
const SCROLL_KEY = "azpo_lang_scroll";

function rememberScroll(to: string) {
  try {
    const max = document.documentElement.scrollHeight - innerHeight;
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ to, share: max > 0 ? scrollY / max : 0, at: Date.now() }));
  } catch {}
}

function restoreScroll(path: string) {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return;
    sessionStorage.removeItem(SCROLL_KEY);
    const { to, share, at } = JSON.parse(raw) as { to: string; share: number; at: number };
    if (to !== path || Date.now() - at > 30_000 || !(share > 0)) return;
    const top = () => share * (document.documentElement.scrollHeight - innerHeight);
    scrollTo({ top: top(), behavior: "instant" });
    const set = scrollY;
    // Images and fonts that load later change the height: correct once more, unless the reader has scrolled.
    if (document.readyState !== "complete") addEventListener("load", () => scrollY === set && scrollTo({ top: top(), behavior: "instant" }), { once: true });
  } catch {}
}

export default function LangSwitch({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const lang = useLang();
  const path = usePathname() ?? "/";
  useEffect(() => restoreScroll(path), [path]);
  return (
    <nav aria-label={lang === "en" ? "Language" : "Язык"} className={`flex items-center rounded-full p-0.5 text-xs font-bold ${dark ? "ring-1 ring-white/30" : "bg-white"} ${className}`}>
      {LANGS.map((l) => (
        <a
          key={l}
          href={langHref(path, l)}
          onClick={() => rememberScroll(langHref(path, l))}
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

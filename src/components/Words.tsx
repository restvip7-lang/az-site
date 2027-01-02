"use client";
// The texts of client components in the languages after Russian and English. The server has them all (lib/lang.ts);
// the browser loads its part once, and only on pages of that language: until then the page stays as it came.
import { use } from "react";
import { langOfPath } from "@/lib/domains";
import { addWords, hasWords, isLang, type Lang } from "@/lib/lang";

const FILES: Partial<Record<Lang, () => Promise<{ default: unknown }>>> = {
  fa: () => import("@/lib/words/fa-client.json"),
  de: () => import("@/lib/words/de-client.json"),
};
const load = (lang: Lang) => FILES[lang]?.().then((m) => addWords(lang, m.default as Record<string, string>));
const loading: Partial<Record<Lang, Promise<void>>> = {};
const loaded = (lang: Lang) => (loading[lang] ??= load(lang));
const first = typeof window !== "undefined" ? langOfPath(location.pathname) : undefined;
if (isLang(first)) loaded(first);

export default function Words({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const wait = typeof window !== "undefined" && !hasWords(lang) ? loaded(lang) : undefined;
  if (wait) use(wait);
  return children;
}

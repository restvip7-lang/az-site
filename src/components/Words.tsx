"use client";
// The texts of client components in the languages after Russian and English. The server has them all (lib/lang.ts);
// the browser loads its part once, and only on pages of that language: until then the page stays as it came.
import { use } from "react";
import { addWords, hasWords, type Lang } from "@/lib/lang";

const load = () => import("@/lib/words/fa-client.json").then((m) => addWords("fa", m.default as Record<string, string>));
let loading: Promise<void> | undefined = typeof window !== "undefined" && location.pathname.startsWith("/fa/") ? load() : undefined;

export default function Words({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  if (typeof window !== "undefined" && !hasWords(lang)) use((loading ??= load()));
  return children;
}

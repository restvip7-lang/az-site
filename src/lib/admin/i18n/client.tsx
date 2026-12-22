"use client";
// The admin's language in the browser: given once by the admin's root layout.
import { createContext, useContext, useMemo } from "react";
import { LOCALE, translator, type Lang, type T } from "./index";

const Ctx = createContext<Lang>("ru");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
export function useT(): T {
  const lang = useContext(Ctx);
  return useMemo(() => translator(lang), [lang]);
}
export const useLocale = () => LOCALE[useContext(Ctx)];

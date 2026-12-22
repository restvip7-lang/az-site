// The admin's language on the server: the person's choice is kept in a cookie (and in their staff record).
import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { LANG_COOKIE, LOCALE, fromAcceptLanguage, isLang, translator, type Lang } from "./index";

export const adminLang = cache(async (): Promise<Lang> => {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(v)) return v;
  // Not chosen yet: the browser's language if the admin speaks it (a Turkish browser opens in Turkish).
  return fromAcceptLanguage((await headers()).get("accept-language"));
});

export const adminT = cache(async () => translator(await adminLang()));

/** Dates and numbers in the person's language, always in Istanbul time (where the office is). */
export const adminFmt = cache(async () => {
  const loc = LOCALE[await adminLang()];
  const timeZone = "Europe/Istanbul";
  return {
    when: (d: Date | string) => new Date(d).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone }),
    date: (d: Date | string | null) => (d ? new Date(d).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric", timeZone }) : "—"),
    short: (d: Date | string) => new Date(d).toLocaleString(loc, { timeZone, dateStyle: "short", timeStyle: "short" }),
    day: (d: Date | string) => new Date(d).toLocaleDateString(loc, { timeZone }),
    num: (n: number, digits = 0) => n.toLocaleString(loc, { maximumFractionDigits: digits }),
  };
});

"use client";
// Cookie banner and the analytics it controls. Yandex Metrika (cookies, Webvisor) and Google Analytics 4 start
// only after "Принять"; with "Только необходимые" they never load. Vercel Web Analytics uses no cookies and is
// always on. Also remembers where the visitor came from (src/lib/attribution.ts) and reports clicks on
// WhatsApp / Telegram / phone / e-mail / map links as goals.
import Link from "next/link";
import { useEffect, useState } from "react";
import { countersReady, linkGoals, track } from "@/lib/track";
import { rememberSource } from "@/lib/attribution";
import { trIn, type Lang } from "@/lib/lang";

const KEY = "azpo_consent";
type Choice = "all" | "necessary";

function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "necessary" ? v : null;
  } catch {
    return null;
  }
}

function loadMetrika(id: number) {
  if (typeof window.ym === "function" || document.getElementById("ym-tag")) return;
  const w = window as unknown as { ym: ((...a: unknown[]) => void) & { a?: unknown[][]; l?: number } };
  w.ym = Object.assign((...args: unknown[]) => { (w.ym.a = w.ym.a || []).push(args); }, { l: Date.now() });
  const s = document.createElement("script");
  s.id = "ym-tag";
  s.async = true;
  s.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.appendChild(s);
  w.ym(id, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
}

function loadGa(id: string) {
  if (document.getElementById("ga-tag")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  // Loaded only after "Принять", so storage for analytics and ads is allowed (Google Consent Mode v2).
  window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", id);
  const s = document.createElement("script");
  s.id = "ga-tag";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

export default function Consent({ privacyHref, lang }: { privacyHref: string; lang: Lang }) {
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined);

  useEffect(() => {
    rememberSource();
    setChoice(readChoice());
  }, []);

  useEffect(() => {
    if (!choice) return; // not read yet, or the banner is still waiting for an answer
    const ym = Number(process.env.NEXT_PUBLIC_YM_ID);
    const ga = process.env.NEXT_PUBLIC_GA_ID;
    if (choice === "all" && ym) loadMetrika(ym);
    if (choice === "all" && ga) loadGa(ga);
    countersReady();
  }, [choice]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      for (const goal of linkGoals(a.getAttribute("href") ?? "")) track(goal, { page: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  const decide = (c: Choice) => {
    try {
      localStorage.setItem(KEY, c);
    } catch {}
    setChoice(c);
  };

  if (choice !== null) return null;
  return (
    <div role="region" aria-label={t("Файлы cookie", "Cookies")} className="fixed inset-x-3 bottom-[calc(104px+env(safe-area-inset-bottom))] z-50 rounded-[18px] bg-white p-4 text-[13px] leading-snug text-ink shadow-[0_18px_50px_-20px_rgb(22_52_87/0.55)] ring-1 ring-brand-500/15 md:bottom-5 md:left-5 md:right-auto md:w-[400px]">
      <p className="text-pretty">
        {t("Используем cookie для аналитики (Яндекс Метрика, Google Analytics).", "We use cookies for analytics (Yandex Metrica, Google Analytics).")}{" "}
        <Link href={privacyHref} className="font-bold text-brand-500 underline underline-offset-2">{t("Подробнее", "Details")}</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => decide("all")} className="btn btn-primary min-h-10 flex-1 whitespace-nowrap px-4 py-2 text-[13px]">{t("Принять", "Accept")}</button>
        <button type="button" onClick={() => decide("necessary")} className="min-h-10 flex-1 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold text-brand-500 ring-1 ring-brand-500/30 transition-colors duration-150 hover:bg-sand">{t("Только необходимые", "Necessary only")}</button>
      </div>
    </div>
  );
}

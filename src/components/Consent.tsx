"use client";
// Cookie banner and the analytics it controls. Yandex Metrika starts for everybody at once, the banner only warns
// about it. Its session recording (Webvisor), Google Analytics 4 (azpo.com only) and the VK Ads pixel start only after "Принять".
// German pages are stricter: nothing at all starts before a yes, and "Ablehnen" stands next to "Akzeptieren".
// Metrika stays off for those who refused it: on the privacy page (MetrikaSwitch) or in the first version of the
// banner. Vercel Web Analytics uses no cookies and is always on (on Vercel). The Jivo chat is part of the site, not analytics: it loads a few
// seconds after the page. Also remembers where the visitor came from (src/lib/attribution.ts) and reports clicks
// on WhatsApp / Telegram / phone / e-mail / map links as goals.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { countersReady, linkGoals, track } from "@/lib/track";
import { keepSource, rememberSource } from "@/lib/attribution";
import { agreedToGoogle, asksFirst, forgetCounters, metrikaAllowed, readChoice, saveChoice, type Choice } from "@/lib/cookie-choice";
import { gaHost, gaId } from "@/lib/ga";
import { trIn, type Lang, type More } from "@/lib/lang";

// Webvisor can only be set at the start: after "Принять" it records from the next opening of the site.
function loadMetrika(id: number, webvisor: boolean) {
  if (typeof window.ym === "function" || document.getElementById("ym-tag")) return;
  const w = window as unknown as { ym: ((...a: unknown[]) => void) & { a?: unknown[][]; l?: number } };
  w.ym = Object.assign((...args: unknown[]) => { (w.ym.a = w.ym.a || []).push(args); }, { l: Date.now() });
  const s = document.createElement("script");
  s.id = "ym-tag";
  s.async = true;
  s.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.appendChild(s);
  w.ym(id, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor });
}

function loadVk(id: string) {
  if (document.getElementById("tmr-code")) return;
  const q = (window._tmr = window._tmr || []);
  q.push({ id, type: "pageView", start: Date.now() });
  const s = document.createElement("script");
  s.id = "tmr-code";
  s.async = true;
  s.src = "https://top-fwz1.mail.ru/js/code.js";
  document.head.appendChild(s);
}

function loadGtm(id: string) {
  if (document.getElementById("gtm-tag")) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.id = "gtm-tag";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

function loadJivo(id: string, open = false) {
  if (document.getElementById("jivo-tag")) return;
  // Jivo takes the bottom corner: our WhatsApp and "back to top" buttons move up, and phones open the chat from the dock.
  window.jivo_onLoadCallback = () => {
    document.documentElement.dataset.jivo = "on";
    if (open) window.jivo_api?.open();
  };
  const s = document.createElement("script");
  s.id = "jivo-tag";
  s.async = true;
  s.src = `https://code.jivosite.com/widget/${encodeURIComponent(id)}`;
  document.body.appendChild(s);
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
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined);

  const asks = asksFirst(lang);
  useEffect(() => {
    const saved = readChoice();
    rememberSource(!asks || saved === "all" || saved === "metrika");
    if (asks && saved === "necessary") forgetCounters();
    // "Принять" from before the banner named Google does not cover it: ask again.
    setChoice(saved === "all" && gaId(lang) && !agreedToGoogle() ? null : saved);
    if (!asks) return;
    const again = () => setChoice(null); // the button on the privacy page
    window.addEventListener("consent:open", again);
    return () => window.removeEventListener("consent:open", again);
  }, [lang, asks]);

  const chatWaits = asks && choice !== "all";
  useEffect(() => {
    // Russian, English and Persian pages have their own Jivo widgets (lines of the same account).
    const en = process.env.NEXT_PUBLIC_JIVO_ID_EN || process.env.NEXT_PUBLIC_JIVO_ID;
    const jivo = lang === "fa" ? process.env.NEXT_PUBLIC_JIVO_ID_FA || en : lang === "de" ? process.env.NEXT_PUBLIC_JIVO_ID_DE || en : lang === "en" ? en : process.env.NEXT_PUBLIC_JIVO_ID;
    if (!jivo) return;
    if (chatWaits) {
      // Only when the visitor opens the chat (JivoChatButton).
      if (!document.getElementById("jivo-tag")) document.documentElement.dataset.jivo = "ask";
      const open = () => loadJivo(jivo, true);
      window.addEventListener("jivo:open", open);
      return () => window.removeEventListener("jivo:open", open);
    }
    // The chat waits until the page is up, so it does not slow the first screen.
    const timer = window.setTimeout(() => loadJivo(jivo), 4000);
    return () => window.clearTimeout(timer);
  }, [lang, chatWaits]);

  // The VK pixel counts page views itself only on full loads: report moves inside the site too.
  const path = usePathname();
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const vk = process.env.NEXT_PUBLIC_VK_ID;
    if (vk && document.getElementById("tmr-code")) window._tmr?.push({ id: vk, type: "pageView", start: Date.now() });
  }, [path]);

  useEffect(() => {
    if (choice === undefined) return; // not read yet
    const ym = Number(process.env.NEXT_PUBLIC_YM_ID);
    if (ym && metrikaAllowed(choice, lang)) loadMetrika(ym, choice === "all");
    if (choice || !asks) countersReady("metrika");
    if (!choice) return; // the banner is still waiting for an answer
    const ga = gaId(lang);
    const vk = process.env.NEXT_PUBLIC_VK_ID;
    if (choice === "all" && ga && gaHost(location.hostname)) loadGa(ga);
    if (choice === "all" && vk) loadVk(vk);
    // Google Tag Manager of the English pages (Google Ads for audiences abroad), only where it is set.
    const gtm = process.env.NEXT_PUBLIC_GTM_ID_EN;
    if (choice === "all" && gtm && lang === "en") loadGtm(gtm);
    countersReady("others");
  }, [choice, lang, asks]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || a.closest("[data-no-goal]")) return; // e.g. the phones of a consulate are not our leads
      for (const goal of linkGoals(a.getAttribute("href") ?? "")) track(goal, { page: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  const decide = (c: Choice) => {
    saveChoice(c, Boolean(gaId(lang)));
    if (asks) {
      if (c !== "necessary") keepSource();
      // A changed answer: what already runs on this page stops only with a new page.
      if (["ym-tag", "ga-tag", "tmr-code"].some((id) => document.getElementById(id))) return location.reload();
      if (c === "necessary") forgetCounters();
    }
    setChoice(c);
  };

  if (choice !== null) return null;
  const ga = gaId(lang);
  const vk = Boolean(process.env.NEXT_PUBLIC_VK_ID);
  const box = "fixed inset-x-3 bottom-[calc(104px+env(safe-area-inset-bottom))] z-50 rounded-[18px] bg-white p-4 text-[13px] leading-snug text-ink shadow-[0_18px_50px_-20px_rgb(22_52_87/0.55)] ring-1 ring-brand-500/15 lg:bottom-5 md:start-5 md:end-auto md:w-[400px]";
  if (asks) {
    return (
      <div role="region" aria-label="Cookies" className={box}>
        <p className="text-pretty">
          Mit Ihrer Einwilligung zählen wir Besuche mit Yandex Metrica, zeichnen Sitzungen auf{ga || vk ? `, nutzen ${[ga && "Google Analytics", `personalisierte Werbung (${[ga && "Google", vk && "VK"].filter(Boolean).join(", ")})`].filter(Boolean).join(" und ")}` : ""} und laden Yandex-Karten und den Chat. Dabei werden Cookies gesetzt und Daten auch nach Russland{ga ? " und in die USA" : ""} übermittelt. Ihre Auswahl können Sie jederzeit in der{" "}
          <Link href={privacyHref} className="font-bold text-brand-500 underline underline-offset-2">Datenschutzerklärung</Link> ändern.
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => decide("necessary")} className="btn btn-primary min-h-10 flex-1 whitespace-nowrap px-4 py-2 text-[13px]">Ablehnen</button>
          <button type="button" onClick={() => decide("all")} className="btn btn-primary min-h-10 flex-1 whitespace-nowrap px-4 py-2 text-[13px]">Akzeptieren</button>
        </div>
        <button type="button" onClick={() => decide("metrika")} className="mt-1 min-h-10 w-full text-[13px] font-bold text-brand-500 underline-offset-2 hover:underline">Nur Besuche zählen (Yandex Metrica)</button>
      </div>
    );
  }
  return (
    <div role="region" aria-label={t("Файлы cookie", "Cookies")} className={box}>
      <p className="text-pretty">
        {t("На сайте работает Яндекс Метрика: она считает посещения и использует cookie.", "This site uses Yandex Metrica: it counts visits and sets cookies.")}{" "}
        {t(
          `Запись действий на сайте${vk ? " и учёт рекламы VK" : ""} включим, только если вы согласны.`,
          ga
            ? `We turn on session recording, Google Analytics and ad personalisation (${vk ? "Google, VK" : "Google"}) only if you agree.`
            : `We turn on session recording${vk ? " and VK Ads tracking" : ""} only if you agree.`,
          { fa: ga
            ? `ضبط بازدید، Google Analytics و شخصی‌سازی تبلیغات (${vk ? "Google، VK" : "Google"}) را فقط با رضایت شما فعال می‌کنیم.`
            : `ضبط بازدید${vk ? " و آمار تبلیغات VK" : ""} را فقط با رضایت شما فعال می‌کنیم.`, de: ga
            ? `Sitzungsaufzeichnung, Google Analytics und personalisierte Werbung (${vk ? "Google, VK" : "Google"}) schalten wir nur mit Ihrer Einwilligung ein.`
            : `Die Sitzungsaufzeichnung${vk ? " und die Messung der VK-Werbung" : ""} schalten wir nur mit Ihrer Einwilligung ein.` },
        )}{" "}
        <Link href={privacyHref} className="font-bold text-brand-500 underline underline-offset-2">{t("Подробнее", "Details")}</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => decide("all")} className="btn btn-primary min-h-10 flex-1 whitespace-nowrap px-4 py-2 text-[13px]">{t("Принять", "Accept")}</button>
        <button type="button" onClick={() => decide("metrika")} className="min-h-10 flex-1 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold text-brand-500 ring-1 ring-brand-500/30 transition-colors duration-150 hover:bg-sand">{t("Только Метрика", "Metrica only")}</button>
      </div>
    </div>
  );
}

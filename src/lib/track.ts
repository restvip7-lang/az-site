"use client";
// Goals (see src/lib/goals.ts), sent with the same id to Yandex Metrika (from the first page on), to Google
// Analytics 4 and the VK Ads pixel (after the visitor accepted cookies) and to Vercel Web Analytics (cookieless).
import { track as vercelTrack } from "@vercel/analytics";
import type { Goal, LeadFormKind } from "./goals";

export type { Goal, LeadFormKind } from "./goals";

type Params = Record<string, string | number>;

declare global {
  interface Window {
    ym?: (id: number, method: string, ...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    _tmr?: Record<string, unknown>[];
    jivo_onLoadCallback?: () => void;
    jivo_api?: { open: (options?: { start?: "chat" | "call" | "menu" }) => unknown };
  }
}

type Counter = "metrika" | "others";
type Waiting = [Goal, Params | undefined][];

// Goals reached before a counter is set up (sent as the page opens, or before the cookie choice) wait here;
// countersReady() sends them once it is loaded, or drops them if it never will be.
const pending: Record<Counter, Waiting | null> = { metrika: [], others: [] };

const SEND: Record<Counter, (goal: Goal, params?: Params) => void> = {
  metrika(goal, params) {
    try {
      const id = Number(process.env.NEXT_PUBLIC_YM_ID);
      if (id && typeof window.ym === "function") window.ym(id, "reachGoal", goal, params);
    } catch {}
  },
  others(goal, params) {
    try {
      // Google Analytics counts the start of a form by itself, under the same name.
      if (goal !== "form_start" && typeof window.gtag === "function") window.gtag("event", goal, params ?? {});
    } catch {}
    try {
      const vk = process.env.NEXT_PUBLIC_VK_ID;
      if (vk && window._tmr && document.getElementById("tmr-code")) window._tmr.push({ id: vk, type: "reachGoal", goal });
    } catch {}
  },
};

export function track(goal: Goal, params?: Params) {
  try {
    vercelTrack(goal, params);
  } catch {}
  for (const c of ["metrika", "others"] as const) {
    const waiting = pending[c];
    if (waiting) waiting.push([goal, params]);
    else SEND[c](goal, params);
  }
}

/** Called by the cookie banner once the counter is loaded, or once it is clear it will not be. */
export function countersReady(c: Counter) {
  const waiting = pending[c];
  pending[c] = null;
  waiting?.forEach(([g, p]) => SEND[c](g, p));
}

/** A lead saved on the server: the common goal and the goal of the place the form stands in. */
export function trackLead(form: LeadFormKind) {
  const page = location.pathname;
  track("lead", { form, page });
  track(`lead_${form}`, { page });
}

/** Goals for a click on a link: a contact (also counted as «contact»), a map, or none. */
export function linkGoals(href: string): Goal[] {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return ["contact", "whatsapp_click"];
  if (/^https:\/\/t\.me\//.test(href)) return ["contact", "telegram_click"];
  if (href.startsWith("tel:")) return ["contact", "phone_click"];
  if (href.startsWith("mailto:")) return ["contact", "email_click"];
  if (/^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|yandex\.[a-z]+\/maps|(www\.)?2gis\.)/.test(href)) return ["map_open"];
  return [];
}

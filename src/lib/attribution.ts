"use client";
// Remembers where the visitor came from, so a lead says which advert, search or site brought the person,
// even when they send the form days later. Kept in this browser only (localStorage), sent with the lead form.
import { readChoice } from "./cookie-choice";
import { TOUCH_KEYS, type LeadSource, type Touch } from "./lead-source";

const KEY = "azpo_src";
/** A source older than this no longer counts. */
const MAX_AGE_DAYS = 90;
const PARAMS = TOUCH_KEYS.filter((k) => k !== "ref" && k !== "landing" && k !== "at");

function load(): LeadSource {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as LeadSource;
    const old = (t?: Touch) => !t?.at || Date.now() - Date.parse(t.at) > MAX_AGE_DAYS * 864e5;
    if (old(v.first)) delete v.first;
    if (old(v.last)) delete v.last;
    return v;
  } catch {
    return {};
  }
}

/**
 * Call once per page load. A visit with campaign tags, an ad click id or a link from another site becomes the
 * latest touch (and the first, if there is none yet); a direct visit or a move inside the site changes nothing.
 */
export function rememberSource() {
  try {
    const q = new URLSearchParams(location.search);
    const touch: Touch = {};
    for (const k of PARAMS) {
      const v = q.get(k);
      if (v) touch[k] = v.slice(0, 200);
    }
    let ref = "";
    try {
      const r = document.referrer ? new URL(document.referrer) : null;
      if (r && r.hostname !== location.hostname) ref = r.hostname;
    } catch {}
    if (!Object.keys(touch).length && !ref) return;
    if (ref) touch.ref = ref;
    touch.landing = location.pathname.slice(0, 300);
    touch.at = new Date().toISOString();
    const s = load();
    s.last = touch;
    if (!s.first) s.first = touch;
    localStorage.setItem(KEY, JSON.stringify({ first: s.first, last: s.last }));
  } catch {}
}

const cookie = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1] ?? "";

/** What goes with a lead: the touches plus the Metrika and Google Analytics visitor ids, if those counters run. */
export function readSource(): LeadSource {
  const s = load();
  try {
    const ym = cookie("_ym_uid");
    if (/^\d+$/.test(ym) && readChoice() !== "necessary") s.ym_uid = ym;
    const ga = cookie("_ga").match(/^GA\d\.\d\.(\d+\.\d+)$/)?.[1];
    if (ga && readChoice() === "all") s.ga_cid = ga;
  } catch {}
  return s;
}

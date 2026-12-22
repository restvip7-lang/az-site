// Where a visitor came from (advert, search, another site), saved with every lead: the base of end-to-end
// analytics. The browser keeps the first and the latest touch (src/lib/attribution.ts); the server checks the
// shape here, so only short known fields reach the database.

export const TOUCH_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "yclid", "gclid", "gbraid", "wbraid", "fbclid", "ref", "landing", "at",
] as const;
export type TouchKey = (typeof TOUCH_KEYS)[number];
export type Touch = Partial<Record<TouchKey, string>>;

/** first: the visit that brought the person the first time; last: the latest visit that had a source. */
export interface LeadSource {
  first?: Touch;
  last?: Touch;
  /** Yandex Metrika ClientID and Google Analytics client id: to upload offline conversions (deals) later. */
  ym_uid?: string;
  ga_cid?: string;
}

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "");

function cleanTouch(v: unknown): Touch | undefined {
  if (!v || typeof v !== "object") return undefined;
  const out: Touch = {};
  for (const k of TOUCH_KEYS) {
    const s = clean((v as Record<string, unknown>)[k], k === "landing" ? 300 : 200);
    if (s) out[k] = s;
  }
  return Object.keys(out).length ? out : undefined;
}

/** What the form sent as `source`, reduced to known fields; null when there is nothing. */
export function parseSource(v: unknown): LeadSource | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const out: LeadSource = {};
  const first = cleanTouch(o.first);
  const last = cleanTouch(o.last);
  if (first) out.first = first;
  if (last) out.last = last;
  const ym = clean(o.ym_uid, 40);
  const ga = clean(o.ga_cid, 60);
  if (/^\d{5,30}$/.test(ym)) out.ym_uid = ym;
  if (/^\d{3,20}\.\d{3,20}$/.test(ga)) out.ga_cid = ga;
  return Object.keys(out).length ? out : null;
}

const host = (ref?: string) => (ref ?? "").replace(/^www\./, "");
const isPaid = (m?: string) => /^(cpc|ppc|cpm|cpa|paid|paidsearch|display|retargeting)/i.test(m ?? "");

/**
 * A short Russian name of the touch's channel, for the admin and the notification. {0} is filled in.
 * Kept to a few fixed texts so the admin can translate them.
 */
export function channel(t?: Touch): { label: string; arg?: string } {
  if (!t) return { label: "Прямой заход" };
  const src = (t.utm_source ?? "").toLowerCase();
  if (t.yclid || (/yandex|direct/.test(src) && isPaid(t.utm_medium))) return { label: "Яндекс Директ" };
  if (t.gclid || t.gbraid || t.wbraid || (/google|adwords/.test(src) && isPaid(t.utm_medium))) return { label: "Google Ads" };
  if (t.fbclid || /facebook|instagram|^fb$|^ig$|meta/.test(src)) return { label: "Facebook / Instagram" };
  if (src) return { label: "Метка: {0}", arg: [t.utm_source, t.utm_medium].filter(Boolean).join(" / ") };
  const h = host(t.ref);
  if (/(^|\.)yandex\.|(^|\.)ya\.ru$/.test(h)) return { label: "Яндекс, поиск" };
  if (/(^|\.)google\./.test(h)) return { label: "Google, поиск" };
  if (/bing\.com$|duckduckgo\.com$|mail\.ru$|rambler\.ru$/.test(h)) return { label: "Поиск: {0}", arg: h };
  if (/(^|\.)t\.me$|telegram/.test(h)) return { label: "Telegram" };
  if (/(^|\.)vk\.com$|(^|\.)ok\.ru$|youtube\.com$|instagram\.com$|facebook\.com$/.test(h)) return { label: "Соцсеть: {0}", arg: h };
  if (h) return { label: "Переход с сайта {0}", arg: h };
  return { label: "Прямой заход" };
}

/** One line for the notification text (Russian). */
export function sourceLine(s: LeadSource | null | undefined): string {
  const fill = (c: { label: string; arg?: string }) => c.label.replace("{0}", c.arg ?? "");
  const last = fill(channel(s?.last));
  const camp = s?.last?.utm_campaign ? `, кампания ${s.last.utm_campaign}` : "";
  const first = s?.first && fill(channel(s.first)) !== last ? `; первый раз: ${fill(channel(s.first))}` : "";
  return `${last}${camp}${first}`;
}

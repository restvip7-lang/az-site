// Leads in the company's Bitrix24: settings and what a lead becomes there (a contact and a deal). Shared by page and server.
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { sourceLine, type LeadSource } from "@/lib/lead-source";
import type { LeadStatus } from "@/lib/lead-status";
import type { Office } from "@/lib/offices";
import { isLang } from "@/lib/langs";

/** Business directions: each has its own funnel in Bitrix24. */
export const DIRECTIONS = [
  { id: "property", name: "Недвижимость", note: "Все формы сайта, кроме трансфера." },
  { id: "transfer", name: "Трансфер", note: "Форма заказа трансфера и заявки с её страницы." },
] as const;
export type Direction = (typeof DIRECTIONS)[number]["id"];

export interface Person {
  /** Employee's number in Bitrix24. */
  id: number;
  /** As in Bitrix24; empty when the webhook may not read the employees' list. */
  name: string;
}
/** Lead statuses that move the deal; «Новая» is the funnel's first stage. */
export const STAGED = ["in_work", "showing", "deal", "refused"] as const;
export type Staged = (typeof STAGED)[number];

export interface BitrixSettings {
  on: boolean;
  /** company.bitrix24.ru, remembered when the webhook is saved. */
  portal: string;
  /** «Источник» of the contact and the deal. */
  source: string;
  /** Funnel (категория сделок) of each direction; 0 is the general one. */
  funnels: Record<Direction, number>;
  /** Heads of sales: they get the property leads of their office and give them to the managers. */
  heads: Record<Office, Person | null>;
  /** Who gets the transfer leads; null: whoever created the webhook. */
  transfer: Person | null;
  /** The stage a deal goes to with each status of the lead; "" leaves the deal where it is. null: not chosen yet. */
  stages: Record<Direction, Record<Staged, string> | null>;
}

const id = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : null);
const person = (v: unknown): Person | null => {
  const p = (v && typeof v === "object" ? v : {}) as Partial<Person>;
  const n = id(p.id);
  return n ? { id: n, name: typeof p.name === "string" ? p.name.slice(0, 100) : "" } : null;
};

export function normaliseBitrix(raw: unknown): BitrixSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<BitrixSettings>;
  const stages = (d: Direction) => {
    const of = r.stages?.[d];
    if (!of || typeof of !== "object") return null;
    return Object.fromEntries(STAGED.map((k) => [k, typeof of[k] === "string" && /^[\w:-]{1,60}$/.test(of[k]) ? of[k] : ""])) as Record<Staged, string>;
  };
  return {
    on: r.on === true,
    portal: typeof r.portal === "string" && PORTAL.test(r.portal) ? r.portal : "",
    source: typeof r.source === "string" && /^[\w-]{1,50}$/.test(r.source) ? r.source : "WEB",
    funnels: { property: id(r.funnels?.property) ?? 0, transfer: id(r.funnels?.transfer) ?? 0 },
    heads: { alanya: person(r.heads?.alanya), antalya: person(r.heads?.antalya) },
    transfer: person(r.transfer),
    stages: { property: stages("property"), transfer: stages("transfer") },
  };
}

const PORTAL = /^[a-z0-9][a-z0-9-]*\.bitrix24\.[a-z]{2,3}(?:\.[a-z]{2})?$/;

/** The incoming webhook's address as copied from Bitrix24, without a method name after it; null when it is something else. */
export function parseWebhook(raw: string): { portal: string; user: string; code: string } | null {
  const m = raw.trim().match(/^https:\/\/([^/?#@:]+)\/rest\/(?:api\/)?(\d{1,10})\/([A-Za-z0-9]{8,64})(?:\/[\w.]*)?$/);
  const portal = m?.[1].toLowerCase();
  return m && portal && PORTAL.test(portal) ? { portal, user: m[2], code: m[3] } : null;
}

export interface CrmLead {
  /** The lead's number on the site; a word for the test deal. */
  id: number | string;
  name: string;
  phone: string;
  message?: string | null;
  context?: string | null;
  page?: string | null;
  lang?: string | null;
  source?: LeadSource | null;
  /** The office whose head of sales gets a property lead. */
  office?: Office | null;
}

export function directionOf(lead: Pick<CrmLead, "context" | "page">): Direction {
  return /^Трансфер(?::|$)/.test(lead.context ?? "") || /\/transfer(?:\/|$)/.test(lead.page ?? "") ? "transfer" : "property";
}

/** The ways the same number may be written in Bitrix24, where a phone is compared as it was typed. */
export function phoneVariants(phone: string): string[] {
  const digits = phone.replace(/\D/g, "");
  const p = parsePhoneNumberFromString(phone.includes("+") ? phone : `+${digits}`);
  if (!p?.isPossible()) return [...new Set([phone, digits])];
  const own = p.countryCallingCode === "7" ? "8" : "0"; // the domestic prefix: 8 905…, 0 539…
  return [...new Set([p.number, digits, `${own}${p.nationalNumber}`, p.formatInternational(), p.formatNational(), phone])];
}

// Square brackets are markup in Bitrix24: a visitor's text must not bring links or formatting of its own.
const plain = (v: string) => v.replace(/\[/g, "(").replace(/\]/g, ")");
const cut = (v: string, max: number) => (v.length > max ? `${v.slice(0, max - 1)}…` : v);

function utm(source?: LeadSource | null) {
  const t = source?.last ?? source?.first;
  const tags = { source: t?.utm_source, medium: t?.utm_medium, campaign: t?.utm_campaign, content: t?.utm_content, term: t?.utm_term };
  const set = Object.fromEntries(Object.entries(tags).filter(([, v]) => v));
  return Object.keys(set).length ? { utm: set } : {};
}

/** Who gets the lead in Bitrix24; null: nobody is chosen, the deal stays with whoever created the webhook. */
export const responsibleFor = (lead: Pick<CrmLead, "context" | "page" | "office">, s: BitrixSettings): Person | null =>
  directionOf(lead) === "transfer" ? s.transfer : lead.office ? s.heads[lead.office] : null;

const common = (lead: CrmLead, s: BitrixSettings) => {
  const to = responsibleFor(lead, s);
  return { sourceId: s.source, sourceDescription: sourceLine(lead.source), ...(to ? { assignedById: to.id } : {}), ...utm(lead.source) };
};

export function contactFields(lead: CrmLead, s: BitrixSettings) {
  const phone = parsePhoneNumberFromString(lead.phone.includes("+") ? lead.phone : `+${lead.phone.replace(/\D/g, "")}`);
  return {
    name: cut(lead.name, 50),
    phone: [{ valueTypeId: "MOBILE", value: phone?.isPossible() ? phone.number : lead.phone }],
    ...common(lead, s),
  };
}

/** Marks the site's deals, so a repeated attempt finds the deal it has already made. */
export const ORIGINATOR = "azpo.ru";

export function dealFields(lead: CrmLead, contact: number, s: BitrixSettings, site: string) {
  const lang = lead.page?.match(/^\/(ru|en|fa|de)(?:\/|$)/)?.[1] ?? lead.lang?.slice(0, 2);
  return {
    title: cut(`Заявка с сайта №${lead.id}${lead.context ? `: ${plain(lead.context)}` : ""}`, 255),
    categoryId: s.funnels[directionOf(lead)],
    contactsId: [contact],
    originatorId: ORIGINATOR,
    originId: String(lead.id),
    comments: [
      lead.context && `[b]Интересует:[/b] ${plain(lead.context)}`,
      lead.message && `[b]Сообщение:[/b] ${plain(lead.message)}`,
      lead.page?.startsWith("/") && `[b]Страница:[/b] ${site}${encodeURI(plain(lead.page))}`,
      isLang(lang) && `[b]Язык сайта:[/b] ${{ ru: "русский", en: "английский", fa: "фарси", de: "немецкий" }[lang]}`,
    ].filter(Boolean).join("\n"),
    ...common(lead, s),
  };
}

const MINUTE = 60_000;
const WAITS = [5, 15, 60, 180, 360, 720].map((m) => m * MINUTE);
/** About a week of attempts; after that the lead waits for the button on «Заявки». */
export const MAX_TRIES = 18;
/** How long to wait after the n-th failed attempt. */
export const retryIn = (tries: number) => WAITS[Math.min(Math.max(tries, 1), WAITS.length) - 1];

export interface Stage { id: string; name: string; semantics: string }

/** Stages for the statuses, guessed from the funnel's own names; the owner can choose others. */
export function guessStages(stages: Stage[]): Record<Staged, string> {
  const open = stages.filter((x) => x.semantics === "process");
  const showing = open.slice(1).find((x) => /показ|просмотр|встреч|замер|viewing|showing|meeting/i.test(x.name));
  const work = open[1] && open[1] !== showing ? open[1] : undefined;
  return {
    in_work: work?.id ?? "",
    showing: showing?.id ?? "",
    deal: stages.find((x) => x.semantics === "success")?.id ?? "",
    refused: stages.find((x) => x.semantics === "failure")?.id ?? "",
  };
}

/** The lead's status after its deal was moved in Bitrix24; null when the stage says nothing new. */
export function statusOfStage(stage: string, stages: Stage[], map: Record<Staged, string>, now: LeadStatus): LeadStatus | null {
  const at = stages.findIndex((x) => x.id === stage);
  if (at < 0 || now === "spam") return null;
  const { semantics } = stages[at];
  let next: LeadStatus | null;
  if (semantics === "success") next = "deal";
  else if (semantics !== "process") next = "refused";
  else if (now === "done") next = null; // closed on the site by hand; only the end of the deal changes that
  else {
    const showing = stages.findIndex((x) => x.id === map.showing);
    // On the first stage a lead is new, unless the funnel has no stage for «В работе» to tell them apart.
    if (at === 0) next = map.in_work ? "new" : now === "deal" || now === "refused" ? "in_work" : null;
    else next = showing > 0 && at >= showing ? "showing" : map.showing || now !== "showing" ? "in_work" : null;
  }
  return next === now ? null : next;
}

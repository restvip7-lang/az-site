// Requests from the site's forms ("заявки"). Saved in the database first, then the manager is notified
// (Telegram or e-mail, as set on «Настройки → Уведомления»). The form offers WhatsApp only afterwards.
import "server-only";
import { createHash } from "node:crypto";
import { db, hasDb } from "@/lib/db";
import { notify } from "@/lib/notify/send";
import { parseSource, sourceLine, type LeadSource } from "@/lib/lead-source";
import { bitrixSettings, notifySettings } from "@/lib/admin/settings";
import { directionOf, responsibleFor } from "@/lib/bitrix/types";
import type { CrmState } from "@/lib/bitrix/queue";
import { leadCard, whoGets } from "@/lib/lead-card";
import type { LeadStatus } from "@/lib/lead-status";
import { objectOfLead, officeOfCity, officeOfLead, type Office } from "@/lib/offices";

/** source: where the visitor came from (advert, search, site), see src/lib/lead-source.ts. */
export interface LeadInput { name: string; phone: string; message?: string; context?: string; page?: string; lang?: string; source?: LeadSource | null }
export interface LeadRow extends LeadInput {
  id: number; created_at: Date; status: LeadStatus; notified: boolean; flag: string | null;
  /** The office that gets the lead, who took it, who changed the status last. */
  office: Office | null; taken_by: string | null; status_by: string | null; status_at: Date | null;
  /** The lead in Bitrix24: the deal, and its responsible person there. */
  crm_state: CrmState | null; crm_deal: string | null; crm_error: string | null; crm_person: number | null; crm_name: string | null;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Checks and tidies what the form sent. Returns the lead or an error text for the visitor. */
export function parseLead(body: Record<string, unknown>): { lead: LeadInput } | { error: string } {
  const name = clip(body.name, 80);
  const phone = clip(body.phone, 40);
  const digits = phone.replace(/\D/g, "");
  if (name.length < 2) return { error: "Укажите имя." };
  if (digits.length < 7 || digits.length > 15 || !/^[+\d\s()-]+$/.test(phone)) return { error: "Проверьте номер телефона: нужны цифры, можно с +." };
  if (body.consent !== true) return { error: "Нужно согласие на обработку персональных данных." };
  return {
    lead: {
      name,
      phone,
      message: clip(body.message, 1000) || undefined,
      context: clip(body.context, 200) || undefined,
      page: clip(body.page, 300) || undefined,
      lang: clip(body.lang, 5) || undefined,
      source: parseSource(body.source),
    },
  };
}

/** One-way hash of the visitor's IP with a daily salt: enough to limit spam, useless for tracking a person. */
export function ipHash(ip: string, day = new Date().toISOString().slice(0, 10)) {
  return createHash("sha256").update(`${day}|${ip}|azpo-leads`).digest("hex").slice(0, 32);
}

const PER_IP_PER_HOUR = 5;
/** More leads than this in 10 minutes from the whole site is a flood: the rest wait under «Спам». */
const FLOOD_PER_10_MIN = 30;

// Web addresses, but not e-mail addresses: a client may well leave one.
const LINK = /(?:https?:\/\/|www\.)\S+|(?<![@\w.\/-])[a-z0-9-]+\.(?:com|ru|net|org|info|biz|xyz|top|site|online|shop|io)\b/gi;
const CODE = /<\s*\/?\s*[a-z]+[^>]*>|\[url|\[link/i;
const ADS = /(casino|viagra|porn|backlinks?|seo[- ]?(?:services|продвижение)|казино|ставки на спорт|продвижение сайт|раскрутк[аи] сайт)/iu;

/** Why a lead looks like a bot's or an advert, or null. Such a lead is kept under «Спам», never thrown away. */
export function spamReason(lead: LeadInput): string | null {
  const all = [lead.name, lead.message ?? "", lead.context ?? ""].join(" ");
  if (CODE.test(all)) return "Код или разметка в тексте заявки";
  if ((lead.name.match(LINK) ?? []).length > 0) return "Ссылка в имени";
  if ((lead.message?.match(LINK) ?? []).length > 1) return "Несколько ссылок в сообщении";
  if (ADS.test(all)) return "Похоже на рекламную рассылку";
  return null;
}

/**
 * The office for a property lead: by the city of its page, subject or object. The rest (other cities, the contacts page,
 * the blog) go to the two heads in turn. Transfers have their own responsible person.
 */
export async function chooseOffice(lead: Pick<LeadInput, "page" | "context">): Promise<{ office: Office | null; byTurn: boolean }> {
  if (directionOf(lead) === "transfer") return { office: null, byTurn: false };
  const sql = await db();
  let office = officeOfLead(lead);
  const object = office ? null : objectOfLead(lead);
  if (object) office = officeOfCity((await sql<{ city: string }[]>`select city from objects where id = ${object}`)[0]?.city);
  if (office) return { office, byTurn: false };
  const [last] = await sql<{ office: Office }[]>`select office from leads where by_turn order by id desc limit 1`;
  return { office: last?.office === "alanya" ? "antalya" : "alanya", byTurn: true };
}

/** Gives an office to a lead saved without one: an old lead, or one taken out of «Спам». */
export async function giveOffice(id: number): Promise<Office | null> {
  const sql = await db();
  const [lead] = await sql<Pick<LeadRow, "page" | "context" | "office">[]>`select page, context, office from leads where id = ${id}`;
  if (!lead || lead.office) return lead?.office ?? null;
  const { office, byTurn } = await chooseOffice(lead);
  if (office) await sql`update leads set office = ${office}, by_turn = ${byTurn} where id = ${id}`;
  return office;
}

export type SaveResult = { id: number; spam: boolean; duplicate?: boolean } | { error: string; status: number };

/**
 * Saves a lead. nonce is the form ticket's one-time number; fast means the form was sent quicker than a person can.
 * A second request with the same ticket, or the same phone about the same thing within 15 minutes, is not saved twice.
 */
export async function saveLead(lead: LeadInput, ip: string, guard: { nonce?: string; fast?: boolean } = {}): Promise<SaveResult> {
  if (!hasDb()) return { error: "Заявки временно не принимаются. Напишите нам в WhatsApp.", status: 503 };
  const sql = await db();
  const hash = ipHash(ip);
  const digits = lead.phone.replace(/\D/g, "");
  const [same] = await sql<{ id: number; status: string }[]>`
    select id, status from leads
    where (${guard.nonce ?? null}::text is not null and nonce = ${guard.nonce ?? null})
       or (created_at > now() - interval '15 minutes' and regexp_replace(phone, '\\D', '', 'g') = ${digits} and coalesce(context, '') = ${lead.context ?? ""})
    order by id desc limit 1`;
  if (same) return { id: same.id, spam: same.status === "spam", duplicate: true };
  const [{ n }] = await sql`select count(*)::int as n from leads where ip_hash = ${hash} and created_at > now() - interval '1 hour'`;
  if (n >= PER_IP_PER_HOUR) return { error: "Слишком много заявок подряд. Напишите нам в WhatsApp или позвоните.", status: 429 };
  const [{ recent }] = await sql`select count(*)::int as recent from leads where status <> 'spam' and created_at > now() - interval '10 minutes'`;
  const flag = guard.fast
    ? "Отправлена быстрее, чем человек успевает заполнить форму"
    : spamReason(lead) ?? (recent >= FLOOD_PER_10_MIN ? "Слишком много заявок за 10 минут" : null);
  // Marked for Bitrix24 in the same step: a restart right after this line does not lose the lead for it.
  const crm = !flag && (await bitrixSettings()).on;
  const { office, byTurn } = flag ? { office: null, byTurn: false } : await chooseOffice(lead);
  const [row] = await sql<{ id: number }[]>`
    insert into leads (name, phone, message, context, page, lang, ip_hash, status, flag, nonce, source, office, by_turn, crm_state, crm_next)
    values (${lead.name}, ${lead.phone}, ${lead.message ?? null}, ${lead.context ?? null}, ${lead.page ?? null}, ${lead.lang ?? null}, ${hash},
      ${flag ? "spam" : "new"}, ${flag}, ${guard.nonce ?? null}, ${lead.source ? sql.json(lead.source as never) : null},
      ${office}, ${byTurn}, ${crm ? "wait" : null}, ${crm ? sql`now()` : null})
    on conflict (nonce) where nonce is not null do nothing
    returning id`;
  if (!row) return { id: 0, spam: false, duplicate: true };
  return { id: row.id, spam: Boolean(flag) };
}

/** The first line of the message: the managers see at once which language to answer in. */
export function leadSubject(id: number, lead: Pick<LeadInput, "lang" | "page">): string {
  const lang = lead.page?.match(/^\/(ru|en)(?:\/|$)/)?.[1] ?? lead.lang?.slice(0, 2);
  return `Новая заявка №${id} с ${lang === "en" ? "английского " : lang === "ru" ? "русского " : ""}сайта`;
}

const COLUMNS = ["id", "created_at", "name", "phone", "message", "context", "page", "lang", "status", "notified", "flag", "source", "office", "taken_by", "status_by", "status_at", "crm_state", "crm_deal", "crm_error", "crm_person", "crm_name"];

export async function getLead(id: number): Promise<LeadRow | null> {
  const sql = await db();
  return (await sql<LeadRow[]>`select ${sql(COLUMNS)} from leads where id = ${id}`)[0] ?? null;
}

/** Tells the managers about the lead (the page «Настройки → Уведомления» says who). Never throws: the lead is already saved. */
export async function notifyLead(id: number, adminUrl: string) {
  try {
    const lead = await getLead(id);
    if (!lead) return false;
    const s = await bitrixSettings();
    const text = [
      `Имя: ${lead.name}`,
      `Телефон: ${lead.phone}`,
      lead.context && `Интересует: ${lead.context}`,
      lead.message && `Сообщение: ${lead.message}`,
      lead.page && `Страница: ${lead.page}`,
      `Источник: ${sourceLine(lead.source)}`,
      `Ответственный: ${whoGets(lead, responsibleFor(lead, s))}`,
      `\nВсе заявки: ${adminUrl}`,
    ].filter(Boolean).join("\n");
    const { sent, cards } = await notify("lead", leadSubject(id, lead), text, leadCard(lead, { settings: s, adminUrl, buttons: (await notifySettings()).buttons }));
    const sql = await db();
    // Changed while the card was on its way (Bitrix24 took the lead, someone was quick): the card is redrawn.
    if (sent) await sql`update leads set notified = true, cards = ${sql.json(cards as never)}, cards_stale = (status <> 'new' or crm_deal is not null) where id = ${id}`;
    return sent > 0;
  } catch (err) {
    console.error("Lead not notified", id, err);
    return false;
  }
}

/** Leads of one status, or all but spam; the newest first. */
export async function listLeads(status: LeadStatus | null = null, limit = 200): Promise<LeadRow[]> {
  const sql = await db();
  return sql<LeadRow[]>`
    select ${sql(COLUMNS)} from leads where ${status ? sql`status = ${status}` : sql`status <> 'spam'`}
    order by created_at desc limit ${limit}`;
}

/** How many leads each status has, for the tabs. */
export async function leadCounts(): Promise<Record<LeadStatus, number>> {
  const sql = await db();
  const rows = await sql<{ status: LeadStatus; n: number }[]>`select status, count(*)::int as n from leads group by status`;
  const out = { new: 0, in_work: 0, showing: 0, deal: 0, refused: 0, done: 0, spam: 0 };
  for (const r of rows) out[r.status] = r.n;
  return out;
}

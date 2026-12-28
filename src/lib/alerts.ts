// Subscriptions to new objects. A visitor names a search and an address, confirms it from the letter, and then gets
// a letter when an object for that search appears: once a day at most, with a link that stops it at once.
import "server-only";
import { randomBytes } from "node:crypto";
import { getAllProperties } from "@/lib/api";
import { geoIndex } from "@/lib/catalog";
import { db, hasDb } from "@/lib/db";
import { ipHash } from "@/lib/leads";
import { sendMail } from "@/lib/notify/send";
import { isEmail } from "@/lib/notify/types";
import { confirmLetter, newsLetter, utm } from "./alert-letters";
import { findFor, readWhat, sayWhat, whatPath, type AlertWhat } from "./alert-query";
import { absUrl } from "./domains";
import { withLang, type Lang } from "./lang";
import { routes } from "./routes";

/** The wording of the consent a subscriber ticks; a new wording gets a new date. */
export const ALERTS_CONSENT = "2026-12-28";
/** A stopped subscription is kept this long as the proof of the consent, then deleted. */
export const ALERTS_KEEP_MONTHS = 12;
const UNCONFIRMED_DAYS = 7;
/** After so many failures in a row the address is left alone. */
export const MAX_FAILS = 5;

export interface AlertRow {
  id: number; key: string; channel: "email"; address: string; lang: Lang; what: AlertWhat;
  created_at: Date; asked: number; asked_at: Date; confirmed_at: Date | null; stopped_at: Date | null; since: Date | null; sent_at: Date | null; letters: number; fails: number;
}

/* The link in every letter: the number of the subscription and its own random key, so nobody can guess another one. The key
   is kept with the subscription and not made from a secret of the server: a new secret must not break the links in old letters. */
export const alertToken = (r: { id: number; key: string }) => `${r.id}.${r.key}`;
export function readAlertToken(t: unknown): { id: number; key: string } | null {
  const m = typeof t === "string" ? t.match(/^(\d{1,12})\.([\w-]{22})$/) : null;
  return m && { id: Number(m[1]), key: m[2] };
}
const manageUrl = (r: AlertRow) => `${absUrl(routes(r.lang).alerts)}?t=${alertToken(r)}`;

const PER_IP_PER_HOUR = 5;
/** Searches of one address, and letters asking it to confirm in a day: somebody else's mailbox must not be flooded. */
const PER_ADDRESS = 10;
const ASKS_PER_DAY = 3;

export interface AlertInput { address: string; lang: Lang; what: AlertWhat }

export async function parseAlert(body: Record<string, unknown>): Promise<{ alert: AlertInput } | { error: string }> {
  const address = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(address)) return { error: "Проверьте адрес почты." };
  if (body.consent !== true || body.letters !== true) return { error: "Нужно согласие на письма и на обработку персональных данных." };
  const what = readWhat(String(body.path ?? ""), new URLSearchParams(String(body.filters ?? "")), geoIndex(await getAllProperties()));
  if (!what) return { error: "Не удалось понять запрос. Обновите страницу." };
  return { alert: { address, lang: body.lang === "en" ? "en" : "ru", what } };
}

/** Saves a subscription and sends the letter that asks to confirm it. The answer is the same whether the address was known or not. */
export async function subscribe({ address, lang, what }: AlertInput, ip: string, nonce: string): Promise<{ ok: true } | { error: string; status: number }> {
  if (!hasDb()) return { error: "Подписка временно не работает.", status: 503 };
  const sql = await db();
  const hash = ipHash(ip);
  if ((await sql`select 1 from alerts where nonce = ${nonce}`).length) return { ok: true };
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from alerts where ip_hash = ${hash} and asked_at > now() - interval '1 hour'`;
  if (n >= PER_IP_PER_HOUR) return { error: "Слишком много подписок подряд. Попробуйте через час.", status: 429 };
  const mine = await sql<AlertRow[]>`select * from alerts where channel = 'email' and address = ${address} order by id`;
  if (mine.filter((r) => Date.now() - r.asked_at.getTime() < 86_400_000).reduce((s, r) => s + r.asked, 0) >= ASKS_PER_DAY * 2) return { ok: true };
  const same = mine.find((r) => JSON.stringify(readable(r.what)) === JSON.stringify(readable(what)));
  let row: AlertRow;
  if (same) {
    const today = Date.now() - same.asked_at.getTime() < 86_400_000;
    if (today && same.asked >= ASKS_PER_DAY) return { ok: true };
    // Asked again after unsubscribing: a new consent, so it has to be confirmed again.
    [row] = await sql<AlertRow[]>`
      update alerts set lang = ${lang}, asked = ${today ? same.asked + 1 : 1}, asked_at = now(), nonce = ${nonce}, ip_hash = ${hash}, consent = ${ALERTS_CONSENT},
        confirmed_at = case when stopped_at is null then confirmed_at end, stopped_at = null
      where id = ${same.id} returning *`;
  } else {
    if (mine.filter((r) => !r.stopped_at).length >= PER_ADDRESS) return { error: "На этот адрес уже оформлено много подписок. Отмените лишние по ссылке из любого письма.", status: 422 };
    [row] = await sql<AlertRow[]>`
      insert into alerts (key, address, lang, what, consent, ip_hash, nonce) values (${randomBytes(16).toString("base64url")}, ${address}, ${lang}, ${sql.json(what as never)}, ${ALERTS_CONSENT}, ${hash}, ${nonce}) returning *`;
  }
  const letter = withLang(lang, () => confirmLetter(sayWhat(what), manageUrl(row), !!row.confirmed_at));
  const sent = await sendMail({ to: address, ...letter });
  if (sent.ok) return { ok: true };
  console.error("Subscription letter not sent", sent.error);
  if (!same) await sql`delete from alerts where id = ${row.id}`;
  return { error: "Не удалось отправить письмо. Попробуйте позже или напишите нам в WhatsApp.", status: 502 };
}

/** jsonb gives the keys back in its own order. */
const readable = (w: AlertWhat) => [w.q.city, w.q.district, w.q.type, w.q.complexes, w.q.feature, w.f.price_from, w.f.price_to, w.f.rooms, w.f.tags].map((v) => v ?? null);

/** All subscriptions of the address a link belongs to, the one of the link first. */
export async function alertsOf(token: unknown): Promise<AlertRow[]> {
  const mine = readAlertToken(token);
  if (!mine || !hasDb()) return [];
  const sql = await db();
  return sql<AlertRow[]>`
    select a.* from alerts a join alerts own on own.id = ${mine.id} and own.key = ${mine.key} and own.channel = a.channel and own.address = a.address
    order by a.id = ${mine.id} desc, a.id desc`;
}

export type AlertAction = "confirm" | "stop" | "stop_all";
export const isAlertAction = (v: unknown): v is AlertAction => v === "confirm" || v === "stop" || v === "stop_all";

/** What a subscriber does from a letter. The token may be of any subscription of the same address. */
export async function changeAlert(token: unknown, action: AlertAction): Promise<boolean> {
  const mine = readAlertToken(token);
  if (!mine || !hasDb()) return false;
  const { id, key } = mine;
  const sql = await db();
  if (!(await sql`select 1 from alerts where id = ${id} and key = ${key}`).length) return false;
  if (action === "confirm") {
    // An active one stays as it is: objects waiting for their letter are not lost.
    await sql`update alerts set confirmed_at = now(), stopped_at = null, since = now(), fails = 0 where id = ${id} and (confirmed_at is null or stopped_at is not null)`;
  } else if (action === "stop") {
    await sql`update alerts set stopped_at = coalesce(stopped_at, now()) where id = ${id}`;
  } else {
    await sql`update alerts a set stopped_at = coalesce(a.stopped_at, now()) from alerts own where own.id = ${id} and a.address = own.address and a.channel = own.channel`;
  }
  return true;
}

const HOURS = [9, 21] as const; // letters go in the daytime of Turkey and Russia
const BATCH = 30;
/** Staff add objects one after another and correct them: a letter waits until the newest one is this old. */
const SETTLE_MS = 2 * 3600_000;
const istanbul = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(d).reduce((o, x) => ({ ...o, [x.type]: x.value }), {} as Record<string, string>);

/** Sends what is due. Called by the server's cron every few minutes. */
export async function sendAlerts(now = new Date()): Promise<{ sent: number; failed: number }> {
  const done = { sent: 0, failed: 0 };
  if (!hasDb()) return done;
  const sql = await db();
  await sql`update objects set first_shown = ${now} where published and first_shown is null`;
  await sql`delete from alerts where (confirmed_at is null and asked_at < now() - make_interval(days => ${UNCONFIRMED_DAYS})) or stopped_at < now() - make_interval(months => ${ALERTS_KEEP_MONTHS})`;
  const t = istanbul(now);
  if (Number(t.hour) < HOURS[0] || Number(t.hour) >= HOURS[1]) return done;
  const day = `${t.year}-${t.month}-${t.day}`;
  const rows = await sql<AlertRow[]>`
    select * from alerts where channel = 'email' and confirmed_at is not null and stopped_at is null and fails < ${MAX_FAILS}
      and (sent_at is null or (sent_at at time zone 'Europe/Istanbul')::date < ${day}::date)
      and (tried_at is null or tried_at < ${now}::timestamptz - interval '1 hour')
      and exists (select 1 from objects where published and sold_at is null and first_shown > alerts.since)
    order by sent_at nulls first, id`;
  if (!rows.length) return done;
  const shown = new Map((await sql<{ id: number; first_shown: Date }[]>`
    select id, first_shown from objects where published and sold_at is null and first_shown > ${rows.reduce((m, r) => (r.since! < m ? r.since! : m), now)}`).map((r) => [r.id, r.first_shown.getTime()]));
  const all = (await getAllProperties()).filter((p) => shown.has(p.id));
  for (const r of rows) {
    if (done.sent + done.failed >= BATCH) break;
    const items = findFor(all, r.what).filter((p) => shown.get(p.id)! > r.since!.getTime());
    if (!items.length) continue;
    const newest = Math.max(...items.map((p) => shown.get(p.id)!));
    if (now.getTime() - newest < SETTLE_MS) continue;
    // Taken before sending: a second run at the same time does not send it again.
    const [mine] = await sql`update alerts set tried_at = ${now} where id = ${r.id} and stopped_at is null and (tried_at is null or tried_at < ${now}::timestamptz - interval '1 hour') returning id`;
    if (!mine) continue;
    const manage = manageUrl(r);
    const letter = withLang(r.lang, () => newsLetter(items, sayWhat(r.what), utm(whatPath(r.what, r.lang)), manage));
    const sent = await sendMail({ to: r.address, unsubscribe: manage, ...letter });
    if (sent.ok) {
      done.sent++;
      await sql`update alerts set sent_at = ${now}, since = ${new Date(newest)}, letters = letters + 1, fails = 0 where id = ${r.id}`;
    } else {
      done.failed++;
      console.error("New objects not sent", r.id, sent.error);
      await sql`update alerts set fails = fails + 1 where id = ${r.id}`;
    }
  }
  return done;
}

/** For the admin: the latest subscriptions with their searches in words. */
export async function listAlerts(limit = 300): Promise<(AlertRow & { says: string })[]> {
  if (!hasDb()) return [];
  const sql = await db();
  const rows = await sql<AlertRow[]>`select * from alerts order by created_at desc limit ${limit}`;
  return rows.map((r) => ({ ...r, says: sayWhat(r.what) }));
}
export async function deleteAlert(id: number) {
  const sql = await db();
  const [r] = await sql<{ address: string }[]>`delete from alerts where id = ${id} returning address`;
  return r?.address ?? null;
}

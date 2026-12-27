// Leads on their way to Bitrix24. A lead is saved with crm_state 'wait' and sent right after the visitor's answer;
// while Bitrix24 does not take it, it stays in the database and is tried again (the cron /api/cron/leads/ and every
// next lead). States: null — not meant for Bitrix24, wait, sent (crm_deal is the deal), error — gave up.
import "server-only";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { bitrixSettings, claimBitrixAlert } from "@/lib/admin/settings";
import { notify } from "@/lib/notify/send";
import { CRM, changeStatus } from "@/lib/lead-flow";
import type { LeadStatus } from "@/lib/lead-status";
import { giveOffice } from "@/lib/leads";
import { allStages, dealsNow, moveDeal, namesOf, pushLead } from "./client";
import { MAX_TRIES, directionOf, guessStages, retryIn, statusOfStage, type CrmLead, type Staged } from "./types";

export type CrmState = "wait" | "sent" | "error";

/** Attempts after which the managers are told: about 20 minutes without Bitrix24. */
const ALERT_AFTER = 3;

/**
 * Sends the leads whose time has come, one by one. Each is claimed first, so two runs at once do not send it twice;
 * a claim lost with a stopped server frees itself after 5 minutes. Never throws.
 */
export async function flushLeads(limit = 20): Promise<{ sent: number; failed: number }> {
  const out = { sent: 0, failed: 0 };
  try {
    const s = await bitrixSettings();
    if (!s.on) return out;
    const sql = await db();
    while (out.sent + out.failed < limit) {
      const [lead] = await sql<(CrmLead & { id: number; crm_tries: number })[]>`
        update leads set crm_tries = crm_tries + 1, crm_next = now() + interval '5 minutes'
        where id = (
          select id from leads where crm_state = 'wait' and crm_next <= now() and status <> 'spam' order by id limit 1 for update skip locked
        )
        returning id, name, phone, message, context, page, lang, source, office, crm_tries`;
      if (!lead) break;
      lead.office ??= await giveOffice(lead.id);
      const r = await pushLead(lead, s, SITE_URL);
      if (r.ok) {
        await sql`update leads set crm_state = 'sent', crm_deal = ${r.deal}, crm_error = null, crm_next = null, cards_stale = true where id = ${lead.id}`;
        out.sent++;
        continue;
      }
      const last = lead.crm_tries >= MAX_TRIES;
      const next = last ? null : new Date(Date.now() + retryIn(lead.crm_tries));
      await sql`update leads set crm_state = ${last ? "error" : "wait"}, crm_error = ${r.error}, crm_next = ${next} where id = ${lead.id}`;
      out.failed++;
      if (lead.crm_tries >= ALERT_AFTER && (await claimBitrixAlert())) {
        await notify("lead", "Заявки не попадают в Битрикс24", [
          r.error,
          "",
          "Сами заявки не потеряны: они приходят сюда и сохраняются в админке. Сайт продолжает попытки и отправит их, когда Битрикс24 ответит.",
          `${SITE_URL}/admin/leads/`,
        ].join("\n"));
      }
    }
  } catch (err) {
    console.error("Leads to Bitrix24", err);
  }
  return out;
}

type Moving = { id: number; status: LeadStatus; crm_deal: string; context: string | null; page: string | null };

/** Moves the deals of the leads whose status was changed on the site or in Telegram. What fails is tried again for a week. */
export async function pushMoves(): Promise<number> {
  let moved = 0;
  try {
    const s = await bitrixSettings();
    if (!s.on) return 0;
    const sql = await db();
    const rows = await sql<(Moving & { status_at: Date })[]>`
      select id, status, status_at, crm_deal, context, page from leads
      where crm_move and crm_state = 'sent' and status_at > now() - interval '7 days' order by status_at limit 20`;
    if (!rows.length) return 0;
    const stages = await allStages(s.funnels);
    if (!stages.ok) return 0;
    for (const r of rows) {
      const d = directionOf(r);
      const map = s.stages[d] ?? guessStages(stages.result[d]);
      const stage = r.status === "new" ? stages.result[d][0]?.id
        : r.status === "spam" ? map.refused
        : r.status === "showing" ? map.showing || map.in_work // no stage of its own: at least not a new one
        : map[r.status as Staged];
      const sent = stage ? await moveDeal(Number(r.crm_deal), stage) : null;
      if (sent && !sent.ok) {
        await sql`update leads set crm_error = ${sent.error} where id = ${r.id}`;
        continue;
      }
      // Changed again in the meantime: that newer status still has to go.
      await sql`update leads set crm_move = false, crm_error = null where id = ${r.id} and status = ${r.status}`;
      moved++;
    }
  } catch (err) {
    console.error("Deals to Bitrix24", err);
  }
  return moved;
}

/** Reads the deals back: a stage moved in Bitrix24 changes the lead's status, and the manager given there shows on its card. */
export async function pullDeals(): Promise<number> {
  let changed = 0;
  try {
    const s = await bitrixSettings();
    if (!s.on) return 0;
    const sql = await db();
    const leads = await sql<(Moving & { crm_person: number | null; crm_name: string | null })[]>`
      select id, status, crm_deal, context, page, crm_person, crm_name from leads
      where crm_state = 'sent' and not crm_move and status <> 'spam' and created_at > now() - interval '1 year'
        and (status not in ('deal', 'refused', 'done') or coalesce(status_at, created_at) > now() - interval '30 days')
      order by id desc limit 500`;
    if (!leads.length) return 0;
    const [deals, stages] = await Promise.all([dealsNow(leads.map((l) => Number(l.crm_deal))), allStages(s.funnels)]);
    if (!deals.ok || !stages.ok) return 0;
    const now = new Map(deals.result.map((d) => [Number(d.id), d]));
    const given = leads.filter((l) => {
      const who = now.get(Number(l.crm_deal))?.assignedById;
      return who && (Number(who) !== l.crm_person || !l.crm_name);
    });
    const names = await namesOf([...new Set(given.map((l) => Number(now.get(Number(l.crm_deal))!.assignedById)))]);
    for (const l of given) {
      const who = Number(now.get(Number(l.crm_deal))!.assignedById);
      const name = names.get(who) ?? null;
      if (who === l.crm_person && !name) continue;
      await sql`update leads set crm_person = ${who}, crm_name = ${name}, cards_stale = true where id = ${l.id}`;
      changed++;
    }
    for (const l of leads) {
      const deal = now.get(Number(l.crm_deal));
      const d = directionOf(l);
      const next = deal && statusOfStage(deal.stageId, stages.result[d], s.stages[d] ?? guessStages(stages.result[d]), l.status);
      if (next && (await changeStatus(l.id, next, CRM))) changed++;
    }
  } catch (err) {
    console.error("Deals from Bitrix24", err);
  }
  return changed;
}

/** Everything that waits goes at once: the webhook or the funnels have just been set right. */
export async function retryNow() {
  const sql = await db();
  await sql`update leads set crm_state = 'wait', crm_next = now(), crm_tries = 0 where crm_state in ('wait', 'error')`;
  return flushLeads();
}

/** How many leads Bitrix24 has not taken, and why the latest one failed. */
export async function crmBacklog(): Promise<{ waiting: number; error: string | null }> {
  const sql = await db();
  const [row] = await sql<{ waiting: number; error: string | null }[]>`
    select count(*)::int as waiting, (array_agg(crm_error order by id desc) filter (where crm_error is not null))[1] as error
    from leads where crm_state in ('wait', 'error') and status <> 'spam'`;
  return row;
}

/** Puts a saved lead in the queue by hand: an old one, one taken out of «Спам», or one that failed. */
export async function queueLead(id: number): Promise<boolean> {
  const sql = await db();
  const rows = await sql`
    update leads set crm_state = 'wait', crm_next = now(), crm_tries = 0, crm_error = null
    where id = ${id} and crm_state is distinct from 'sent' and status <> 'spam' returning id`;
  return rows.length > 0;
}

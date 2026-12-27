// A lead moving on: its status changed in the admin, by a button in Telegram or in Bitrix24, and the other two follow.
import "server-only";
import { db } from "@/lib/db";
import { getSecret } from "@/lib/admin/secrets";
import { bitrixSettings, notifySettings } from "@/lib/admin/settings";
import { SITE_URL } from "@/lib/site";
import { getLead, type LeadRow } from "@/lib/leads";
import { leadCard } from "@/lib/lead-card";
import type { LeadStatus } from "@/lib/lead-status";
import { editCard, type SentCard } from "@/lib/notify/telegram";

export const CRM = "Битрикс24";

/**
 * Changes the status and remembers who did it; the first to take the lead into work stays on it until it is new again.
 * Returns false when the lead is gone or already has this status (two people pressed at once).
 * by CRM: the deal was moved there, so there is nothing to send back; a change of ours still on its way wins.
 */
export async function changeStatus(id: number, status: LeadStatus, by: string): Promise<boolean> {
  const sql = await db();
  const crm = by === CRM;
  const rows = await sql`
    update leads set status = ${status}, status_by = ${by}, status_at = now(), crm_move = ${!crm}, cards_stale = true,
      taken_by = case when ${status} = 'new' then null when ${status} = 'in_work' and ${!crm} then coalesce(taken_by, ${by}) else taken_by end
    where id = ${id} and status <> ${status} ${crm ? sql`and not crm_move` : sql``} returning id`;
  return rows.length > 0;
}

/** Redraws the cards of leads that changed. What Telegram did not take stays marked, and the cron tries again. */
export async function redrawCards(limit = 20): Promise<number> {
  let done = 0;
  try {
    const sql = await db();
    const rows = await sql<{ id: number; cards: SentCard[] }[]>`
      update leads set cards_stale = false where id in (
        select id from leads where cards_stale and jsonb_array_length(cards) > 0 order by status_at desc nulls last limit ${limit} for update skip locked
      ) returning id, cards`;
    if (!rows.length) return 0;
    const token = await getSecret("telegram_token");
    if (!token) return 0;
    const o = { settings: await bitrixSettings(), adminUrl: `${SITE_URL}/admin/leads/`, buttons: (await notifySettings()).buttons };
    for (const { id, cards } of rows) {
      const lead = (await getLead(id)) as LeadRow;
      const sent = await Promise.all(cards.map((c) => editCard(token, c, leadCard(lead, o))));
      if (sent.every((r) => r.ok)) done++;
      else await sql`update leads set cards_stale = true where id = ${id}`;
    }
  } catch (err) {
    console.error("Lead cards", err);
  }
  return done;
}

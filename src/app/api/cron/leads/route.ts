// Keeps the leads, Bitrix24 and the cards in Telegram in step: tries again what did not go, reads the deals back.
// Also deletes old applications for a job, reads the places of new objects from their map links and writes to those
// who subscribed to new objects. The server's cron calls it every few minutes. It needs CRON_SECRET when that is set.
import { NextResponse, type NextRequest } from "next/server";
import { flushLeads, pullDeals, pushMoves } from "@/lib/bitrix/queue";
import { redrawCards } from "@/lib/lead-flow";
import { dropOldApplications } from "@/lib/applications";
import { fillMapPoints } from "@/lib/admin/map-points";
import { lookOnce } from "@/lib/alert-bot";
import { sendAlerts } from "@/lib/alerts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const leads = await flushLeads();
  const moved = await pushMoves();
  const changed = await pullDeals();
  const cards = await redrawCards();
  await dropOldApplications(); // résumés are kept for a year, as the applicants were told
  const maps = await fillMapPoints().catch(() => null);
  await lookOnce().catch((err) => console.error("clients' bot", err));
  const alerts = await sendAlerts().catch((err) => { console.error("alerts", err); return null; });
  return NextResponse.json({ ...leads, moved, changed, cards, maps, alerts }, { headers: { "Cache-Control": "no-store" } });
}

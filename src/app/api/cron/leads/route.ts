// Keeps the leads, Bitrix24 and the cards in Telegram in step: tries again what did not go, reads the deals back.
// The server's cron calls it every few minutes. Like the news address, it needs CRON_SECRET when that is set.
import { NextResponse, type NextRequest } from "next/server";
import { flushLeads, pullDeals, pushMoves } from "@/lib/bitrix/queue";
import { redrawCards } from "@/lib/lead-flow";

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
  return NextResponse.json({ ...leads, moved, changed, cards }, { headers: { "Cache-Control": "no-store" } });
}

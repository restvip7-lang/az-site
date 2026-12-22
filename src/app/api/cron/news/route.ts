// The daily run of the AI news: Vercel Cron calls it at 07:00 UTC (10:00 in Turkey and Moscow); on a server of
// our own, the system cron calls the same address. It runs at most once per day whoever calls it, so the address
// needs no secret; when CRON_SECRET is set (Vercel sends it), other callers are refused.
import { NextResponse, type NextRequest } from "next/server";
import { runNews } from "@/lib/news/run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const r = await runNews("cron", req.nextUrl.origin);
    return NextResponse.json(r, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("news cron", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}

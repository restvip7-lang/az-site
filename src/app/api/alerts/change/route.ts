// Confirms or stops a subscription by the link of a letter, and tells the form whether the bot has been started. Only by POST: mail filters open every link they see.
import { NextResponse, type NextRequest } from "next/server";
import { listen } from "@/lib/alert-bot";
import { alertStarted, changeAlert, isAlertAction } from "@/lib/alerts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { t?: unknown; action?: unknown } | null;
  if (body?.action === "status") {
    const on = await alertStarted(body.t).catch(() => null);
    if (on === false) listen(30_000); // the person is still looking at the form
    return json({ on });
  }
  if (!body || !isAlertAction(body.action)) return json({ error: "bad request" }, 400);
  try {
    return (await changeAlert(body.t, body.action)) ? json({ ok: true }) : json({ error: "not found" }, 404);
  } catch (err) {
    console.error("Subscription not changed", err);
    return json({ error: "failed" }, 500);
  }
}

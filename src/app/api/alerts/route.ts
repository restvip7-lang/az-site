// Takes a subscription to new objects. The same protection from bots as the lead form (see api/lead).
import { NextResponse, type NextRequest } from "next/server";
import { serverKey } from "@/lib/admin/secrets";
import { clientBot, listen, startUrl } from "@/lib/alert-bot";
import { alertToken, parseAlert, subscribe } from "@/lib/alerts";
import { FORM_MIN_MS, readFormToken } from "@/lib/form-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The bot answers «Старт» at once for this long; later the cron does it. */
const WAIT_MS = 3 * 60_000;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Запрос не с сайта." }, 403);
  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 4000) return json({ error: "Неверный формат." }, 413);
    body = JSON.parse(text);
    if (typeof body !== "object" || body === null) throw new Error();
  } catch {
    return json({ error: "Неверный формат." }, 400);
  }
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });
  const ticket = readFormToken(serverKey("form-token"), body.token);
  if ("problem" in ticket) return json({ error: "Страница устарела: обновите её и попробуйте ещё раз.", code: ticket.problem }, 403);
  // Faster than a person: a normal answer, and no letter.
  if (ticket.age < FORM_MIN_MS) return json({ ok: true });
  try {
    const parsed = await parseAlert(body);
    if ("error" in parsed) return json({ error: parsed.error }, 422);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    const bot = parsed.alert.channel === "telegram" ? await clientBot() : null;
    if (parsed.alert.channel === "telegram" && !bot) return json({ error: "Telegram сейчас не работает. Подпишитесь на почту." }, 503);
    const r = await subscribe(parsed.alert, ip, ticket.nonce);
    if ("error" in r) return json({ error: r.error }, r.status);
    if (!bot || !r.row) return json({ ok: true });
    listen(WAIT_MS);
    return json({ ok: true, bot, url: startUrl(bot, r.row), t: alertToken(r.row) });
  } catch (err) {
    console.error("Subscription not saved", err);
    return json({ error: "Не удалось оформить подписку. Попробуйте позже." }, 500);
  }
}

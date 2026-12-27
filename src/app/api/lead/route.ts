// Receives the site's lead forms. Saves the lead, then notifies the managers. Protection from bots, in layers:
// same-origin JSON only; a hidden "website" field (bots that fill it get a normal answer, nothing is saved);
// a signed ticket from the form (none: refused; sent faster than a person can: kept under «Спам»; used once);
// 5 leads an hour per visitor; adverts and links in the name go under «Спам» without a notification.
import { NextResponse, after, type NextRequest } from "next/server";
import { ruUrl, splitDomains } from "@/lib/domains";
import { notifyLead, parseLead, saveLead } from "@/lib/leads";
import { FORM_MIN_MS, readFormToken } from "@/lib/form-token";
import { serverKey } from "@/lib/admin/secrets";
import { flushLeads } from "@/lib/bitrix/queue";
import { redrawCards } from "@/lib/lead-flow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Запрос не с сайта." }, 403);
  if (!req.headers.get("content-type")?.includes("application/json")) return json({ error: "Неверный формат." }, 415);

  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 8000) return json({ error: "Слишком длинное сообщение." }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: "Неверный формат." }, 400);
  }
  if (typeof body !== "object" || body === null) return json({ error: "Неверный формат." }, 400);
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });

  const ticket = readFormToken(serverKey("form-token"), body.token);
  // The form fetches a new ticket and sends again by itself on "stale".
  if ("problem" in ticket) return json({ error: "Страница устарела: обновите её и отправьте заявку ещё раз.", code: ticket.problem }, 403);

  const parsed = parseLead(body);
  if ("error" in parsed) return json({ error: parsed.error }, 422);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const saved = await saveLead(parsed.lead, ip, { nonce: ticket.nonce, fast: ticket.age < FORM_MIN_MS });
    if ("error" in saved) return json({ error: saved.error }, saved.status);
    // Sent after the answer: the visitor does not wait for Telegram, the mail server and Bitrix24.
    if (!saved.spam && !saved.duplicate) {
      after(async () => {
        await Promise.all([notifyLead(saved.id, `${splitDomains() ? ruUrl() : origin}/admin/leads/`), flushLeads()]);
        await redrawCards();
      });
    }
    return json({ ok: true });
  } catch (err) {
    console.error("Lead not saved", err);
    return json({ error: "Не удалось отправить заявку. Напишите нам в WhatsApp или позвоните." }, 500);
  }
}

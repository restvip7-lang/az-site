// Telegram calls this when someone presses a button on a lead's card (or adds the bot to a chat). Only Telegram knows
// the secret in the header, and a press counts only in a chat that gets the leads: its members already see them.
import { timingSafeEqual } from "node:crypto";
import { NextResponse, after, type NextRequest } from "next/server";
import { audit } from "@/lib/admin/auth";
import { getSecret } from "@/lib/admin/secrets";
import { notifySettings, rememberChat } from "@/lib/admin/settings";
import { pushMoves } from "@/lib/bitrix/queue";
import { pressed } from "@/lib/lead-card";
import { changeStatus, redrawCards } from "@/lib/lead-flow";
import { statusLabel } from "@/lib/lead-status";
import { getLead } from "@/lib/leads";
import { recipientsFor } from "@/lib/notify/send";
import { chatOf, hookSecret, type Update } from "@/lib/notify/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
type Press = { id: string; data?: string; from: { id: number; first_name?: string; last_name?: string; username?: string }; message?: { chat?: { id: number } } };

export async function POST(req: NextRequest) {
  const token = await getSecret("telegram_token");
  if (!token || !same(req.headers.get("x-telegram-bot-api-secret-token") ?? "", hookSecret(token))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const update = (await req.json().catch(() => ({}))) as Update;

  const press = update.callback_query as Press | undefined;
  if (!press) {
    const chat = chatOf(update);
    if (chat) await rememberChat(chat);
    return NextResponse.json({});
  }
  // The answer to Telegram is the short note the person sees over the chat.
  const say = (text: string) => NextResponse.json({ method: "answerCallbackQuery", callback_query_id: press.id, text });
  const what = pressed(press.data);
  const chat = String(press.message?.chat?.id ?? "");
  const ours = recipientsFor(await notifySettings(), "lead").some((r) => r.channel === "telegram" && r.address === chat);
  if (!what || !ours) return say("Эта кнопка больше не работает.");

  const by = [press.from.first_name, press.from.last_name].filter(Boolean).join(" ").trim().slice(0, 60) || (press.from.username ? `@${press.from.username}` : `Telegram ${press.from.id}`);
  const changed = await changeStatus(what.id, what.status, by);
  after(async () => {
    if (changed) await audit(null, "lead_status", `#${what.id} ${what.status}`, `Telegram: ${by}`);
    await redrawCards();
    if (changed) await pushMoves();
  });
  if (changed) return say(`Заявка №${what.id}: ${statusLabel(what.status)}`);
  const lead = await getLead(what.id);
  if (!lead) return say("Заявка не найдена.");
  return say(what.status === "in_work" && lead.taken_by && lead.taken_by !== by ? `Заявку уже взял в работу другой сотрудник: ${lead.taken_by}` : `Уже отмечено: ${statusLabel(lead.status)}`);
}

// The object form's AI buttons: write the name and description from the facts, improve the manager's text,
// or make the other languages from the filled one. Staff who may change objects; at most 40 requests an hour each.
import { NextResponse, type NextRequest } from "next/server";
import { canChange, currentStaff } from "@/lib/admin/auth";
import { db } from "@/lib/db";
import { aiSettings } from "@/lib/admin/settings";
import { aiText } from "@/lib/ai/run";
import {
  OBJECT_LANGS, OBJECT_SCHEMA, isObjectAiMode, isObjectLang, objectFacts, objectPrompt, objectSystem, readObjectTexts, type ObjectTexts,
} from "@/lib/ai/object-text";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const PER_HOUR = 40;
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Чужой источник запроса" }, 403);
  const me = await currentStaff();
  if (!me) return json({ error: "Войдите в админку заново." }, 401);
  if (!canChange(me, "objects")) return json({ error: "У вас нет прав менять объекты." }, 403);

  let body: { mode?: unknown; source?: unknown; fields?: unknown; labels?: { city?: unknown; district?: unknown }; texts?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 60_000) return json({ error: "Слишком длинный текст." }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ error: "Неверный запрос." }, 400);
  }
  const { mode, source } = body;
  if (!isObjectAiMode(mode) || !isObjectLang(source)) return json({ error: "Неверный запрос." }, 400);
  const fields = body.fields && typeof body.fields === "object" ? (body.fields as Record<string, string | string[]>) : {};
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const t = (body.texts ?? {}) as Record<string, { title?: unknown; description?: unknown } | undefined>;
  const texts = Object.fromEntries(OBJECT_LANGS.map((l) => [l, { title: str(t[l]?.title), description: str(t[l]?.description) }])) as ObjectTexts;
  if (mode !== "write" && !texts[source].description.trim()) return json({ error: "Сначала напишите описание: его ИИ и улучшит или переведёт." }, 422);

  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from ai_log where staff_id = ${me.id} and task = 'object_text' and at > now() - interval '1 hour'`;
  if (n >= PER_HOUR) return json({ error: `Не больше ${PER_HOUR} запросов к ИИ в час. Попробуйте позже.` }, 429);

  const facts = objectFacts(fields, { city: str(body.labels?.city), district: str(body.labels?.district) });
  const settings = await aiSettings();
  const res = await aiText({
    task: "object_text",
    staffId: me.id,
    system: objectSystem(settings.rules),
    prompt: objectPrompt(mode, facts, texts, source),
    schema: OBJECT_SCHEMA,
  });
  if (!res.ok) return json({ error: res.error }, 502);
  const out = readObjectTexts(res.json);
  if (!out) return json({ error: "ИИ ответил не полностью. Нажмите ещё раз." }, 502);
  return json({ texts: out, model: res.model, seconds: Math.round(res.ms / 100) / 10 });
}

// Receives applications for a job: a form with a résumé file. The same protection from bots as the lead form
// (src/app/api/lead/route.ts): same origin, a hidden field, a signed ticket used once, a limit per visitor.
import { NextResponse, after, type NextRequest } from "next/server";
import { ruUrl, splitDomains } from "@/lib/domains";
import { FORM_MIN_MS, readFormToken } from "@/lib/form-token";
import { serverKey } from "@/lib/admin/secrets";
import { notifyApplication, parseApplication, parseResume, saveApplication } from "@/lib/applications";
import { RESUME_MAX } from "@/lib/careers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Запрос не с сайта." }, 403);
  if (!req.headers.get("content-type")?.includes("multipart/form-data")) return json({ error: "Неверный формат." }, 415);
  // Refused before it is read into memory; the text fields around the file take little.
  const length = Number(req.headers.get("content-length"));
  if (!length || length > RESUME_MAX + 100_000) return json({ error: "Файл больше 10 МБ.", code: "size" }, 413);

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return json({ error: "Неверный формат." }, 400);
  }
  if (String(fd.get("website") ?? "").trim()) return json({ ok: true });

  const ticket = readFormToken(serverKey("form-token"), fd.get("token"));
  if ("problem" in ticket) return json({ error: "Страница устарела: обновите её и отправьте отклик ещё раз.", code: ticket.problem }, 403);

  const file = fd.get("file");
  const given = file instanceof File && file.size > 0 ? file : null;
  const parsed = parseApplication(fd, given !== null);
  if ("error" in parsed) return json({ error: parsed.error }, 422);
  const read = given ? parseResume(given.name, Buffer.from(await given.arrayBuffer())) : null;
  if (read && "error" in read) return json({ error: read.error, code: "file" }, 422);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const saved = await saveApplication(parsed.application, read?.resume ?? null, ip, { nonce: ticket.nonce, fast: ticket.age < FORM_MIN_MS });
    if ("error" in saved) return json({ error: saved.error }, saved.status);
    if (!saved.spam && !saved.duplicate) after(() => notifyApplication(saved.id, `${splitDomains() ? ruUrl() : origin}/admin/careers/applications/#a${saved.id}`));
    return json({ ok: true });
  } catch (err) {
    console.error("Application not saved", err);
    return json({ error: "Не удалось отправить отклик. Напишите нам на почту." }, 500);
  }
}

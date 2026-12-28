// A résumé for staff: always saved as a file, never opened inside the admin.
import { NextResponse, type NextRequest } from "next/server";
import { audit, canSee, currentStaff } from "@/lib/admin/auth";
import { adminT } from "@/lib/admin/i18n/server";
import { resumeFile } from "@/lib/applications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const t = await adminT();
  const text = (message: string, status: number) => new NextResponse(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  const me = await currentStaff();
  if (!me) return text(t("Войдите заново"), 401);
  if (!canSee(me, "careers")) return text(t("Нет доступа к этому разделу."), 403);
  const id = Number(req.nextUrl.searchParams.get("id"));
  const file = Number.isInteger(id) && id > 0 ? await resumeFile(id) : null;
  if (!file) return text(t("Файла нет: возможно, отклик удалили."), 404);
  await audit(me, "application_file", `#${id}`);
  const ext = file.name.split(".").pop();
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.data.length),
      "Content-Disposition": `attachment; filename="resume-${id}.${ext}"; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

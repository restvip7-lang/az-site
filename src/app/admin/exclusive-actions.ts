"use server";
// AZPO exclusives picked on /admin/objects/exclusive/: one press puts an object on the page of the exclusives.
import { redirect } from "next/navigation";
import { audit, canChange, requireStaff } from "@/lib/admin/auth";
import { refreshCatalogue } from "@/lib/admin/catalogue";
import { db } from "@/lib/db";
import { isKind } from "@/lib/exclusive";

export async function setExclusiveAction(fd: FormData) {
  const me = await requireStaff();
  const id = Number(fd.get("id"));
  const kind = String(fd.get("kind") ?? "");
  const q = String(fd.get("q") ?? "").slice(0, 100);
  if (canChange(me, "objects") && Number.isInteger(id) && isKind(kind)) {
    const sql = await db();
    // A contract date that has passed belongs to the previous contract: a new mark starts without it.
    const [row] = await sql<{ title: string }[]>`
      update objects set exclusive = ${kind}, updated_at = now(),
        exclusive_until = case when ${kind} = 'contract' and exclusive_until >= current_date then exclusive_until end
      where id = ${id} returning title`;
    if (row) {
      await audit(me, "object_exclusive", `${kind === "own" ? "★ AZPO" : kind ? "★" : "−"} #${id} ${row.title}`);
      await refreshCatalogue();
    }
  }
  redirect(`/admin/objects/exclusive/${q ? `?q=${encodeURIComponent(q)}` : ""}`);
}

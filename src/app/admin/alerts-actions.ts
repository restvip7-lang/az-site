"use server";
// «Подписки»: subscriptions of visitors to new objects.
import { revalidatePath } from "next/cache";
import { audit, canChange, requireStaff } from "@/lib/admin/auth";
import { deleteAlert } from "@/lib/alerts";

/** For good: the way to answer someone who asks to delete their data. */
export async function deleteAlertAction(fd: FormData) {
  const me = await requireStaff();
  const id = Number(fd.get("id"));
  if (!canChange(me, "leads") || !Number.isInteger(id) || !(await deleteAlert(id))) return;
  await audit(me, "alert_delete", `#${id}`); // no address here: the journal outlives the subscription
  revalidatePath("/admin/leads/alerts/");
}

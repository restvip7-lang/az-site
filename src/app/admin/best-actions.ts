"use server";
// «Лучшие предложения недели» on the home page: object numbers picked by staff who may change objects.
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { VIEW_ONLY, audit, canChange, requireStaff } from "@/lib/admin/auth";
import { homeBest, saveHomeBest } from "@/lib/admin/settings";
import { getAllProperties } from "@/lib/api";
import { BEST_MAX } from "@/lib/home-best";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";

async function may() {
  const me = await requireStaff();
  return canChange(me, "objects") ? me : null;
}

async function save(me: { id: number; email: string }, ids: number[], what: string) {
  await saveHomeBest(ids, me.id);
  await audit(me, "home_best", what);
  revalidateTag("home-best");
}

export async function addBestAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may();
  if (!me) return { error: VIEW_ONLY };
  const id = Number(String(fd.get("id") ?? "").replace(/\D/g, ""));
  if (!id) return { error: t("Введите номер объекта.") };
  const ids = await homeBest();
  if (ids.includes(id)) return { error: t("Этот объект уже в списке.") };
  if (ids.length >= BEST_MAX) return { error: t("В списке уже {0} объектов: уберите один, чтобы добавить другой.", [BEST_MAX]) };
  const p = (await getAllProperties()).find((x) => x.id === id);
  if (!p) return { error: t("Объекта с номером {0} нет на сайте: он не опубликован, продан или номер с ошибкой.", [id]) };
  await save(me, [...ids, id], `+${id}`);
  return { ok: t("Добавлен: {0}. Главная обновится в течение минуты.", [p.title]) };
}

export async function removeBestAction(fd: FormData) {
  const me = await may();
  if (!me) redirect("/admin/objects/best/");
  const id = Number(fd.get("id"));
  const ids = await homeBest();
  if (ids.includes(id)) await save(me, ids.filter((x) => x !== id), `−${id}`);
  redirect("/admin/objects/best/");
}

export async function moveBestAction(fd: FormData) {
  const me = await may();
  if (!me) redirect("/admin/objects/best/");
  const id = Number(fd.get("id"));
  const ids = await homeBest();
  const i = ids.indexOf(id);
  const j = fd.get("dir") === "up" ? i - 1 : i + 1;
  if (i >= 0 && j >= 0 && j < ids.length) {
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await save(me, ids, `${id} ${fd.get("dir") === "up" ? "↑" : "↓"}`);
  }
  redirect("/admin/objects/best/");
}

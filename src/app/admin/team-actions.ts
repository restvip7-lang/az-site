"use server";
// «Команда на сайте»: people on the team page, the about page, the home page and in the consultation form.
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { VIEW_ONLY, audit, canChange, requireStaff } from "@/lib/admin/auth";
import { getTeamMember } from "@/lib/admin/team";
import { storage } from "@/lib/admin/storage";
import { LANG_NAMES } from "@/lib/content";
import { isOffice } from "@/lib/offices";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const on = (fd: FormData, k: string) => fd.get(k) === "on";
/** Uploaded photos are https; the starting list keeps its own files under /img/about/team/. */
const isPhoto = (u: string) => /^(https:\/\/|http:\/\/localhost[:/])/.test(u) || /^\/img\/about\/team\/[\w-]+\.webp$/.test(u);
const uploaded = (u: string) => /^https?:\/\//.test(u);

async function may() {
  const me = await requireStaff();
  return canChange(me, "team") ? me : null;
}

/** A phone as people write it: "+90 539 594 31 49". Null when empty, false when it is not a phone. */
function phone(raw: string): string | null | false {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15 || /[^\d\s()+-]/.test(raw)) return false;
  return raw.startsWith("+") ? raw.replace(/\s+/g, " ") : `+${raw.replace(/\s+/g, " ")}`;
}

async function dropPhoto(url: string) {
  if (!uploaded(url)) return;
  try {
    await storage().remove([url]);
  } catch (err) {
    console.error("Unused photo was not removed", err);
  }
}

export async function saveTeamAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may();
  if (!me) return { error: VIEW_ONLY };
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name");
  const photo = str(fd, "photo");
  const tel = phone(str(fd, "phone"));
  const office = str(fd, "office");
  const row = {
    name,
    name_en: str(fd, "name_en"),
    role: str(fd, "role"),
    role_en: str(fd, "role_en"),
    photo: isPhoto(photo) ? photo : "",
    langs: fd.getAll("langs").map(String).filter((l) => l in LANG_NAMES),
    phone: tel || null,
    on_site: on(fd, "on_site"),
    on_home: on(fd, "on_home"),
    in_form: on(fd, "in_form"),
    office: isOffice(office) || office === "both" ? office : "",
  };
  if (!name) return { error: t("Укажите имя.") };
  if (!row.role) return { error: t("Укажите должность.") };
  if (tel === false) return { error: t("WhatsApp: номер с кодом страны, например +90 539 594 31 49.") };
  if (row.on_site && !row.photo) return { error: t("Добавьте фото или снимите галочку «Показывать на сайте».") };
  let savedId = id;
  try {
    const sql = await db();
    if (id) {
      const before = await getTeamMember(id);
      if (!before) return { error: t("Этого человека уже нет в списке: возможно, его удалили.") };
      await sql`update team set ${sql(row)}, updated_at = now() where id = ${id}`;
      if (before.photo && before.photo !== row.photo) await dropPhoto(before.photo);
    } else {
      const [{ next }] = await sql<{ next: number }[]>`select coalesce(max(sort), 0) + 1 as next from team`;
      const [r] = await sql<{ id: number }[]>`insert into team ${sql({ ...row, sort: next })} returning id`;
      savedId = r.id;
    }
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error(err);
    return { error: t("Не удалось сохранить: ошибка базы данных. Попробуйте ещё раз.") };
  }
  await audit(me, id ? "team_update" : "team_create", `#${savedId} ${name}`);
  revalidateTag("team");
  redirect("/admin/team/?saved=1");
}

export async function deleteTeamAction(fd: FormData) {
  const me = await may();
  if (!me) redirect("/admin/team/");
  const id = Number(fd.get("id"));
  const before = Number.isInteger(id) ? await getTeamMember(id) : null;
  if (before) {
    const sql = await db();
    await sql`delete from team where id = ${id}`;
    await dropPhoto(before.photo);
    await audit(me, "team_delete", `#${id} ${before.name}`);
    revalidateTag("team");
  }
  redirect("/admin/team/");
}

/** Moves a person one place up or down the list (the order of every block on the site). */
export async function moveTeamAction(fd: FormData) {
  const me = await may();
  if (!me) redirect("/admin/team/");
  const id = Number(fd.get("id"));
  const up = fd.get("dir") === "up";
  const sql = await db();
  const rows = await sql<{ id: number; name: string }[]>`select id, name from team order by sort, id`;
  const i = rows.findIndex((r) => r.id === id);
  const j = up ? i - 1 : i + 1;
  if (i >= 0 && j >= 0 && j < rows.length) {
    const order = rows.map((r) => r.id);
    [order[i], order[j]] = [order[j], order[i]];
    await sql.begin(async (tx) => {
      for (const [k, rid] of order.entries()) await tx`update team set sort = ${k + 1} where id = ${rid}`;
    });
    await audit(me, "team_order", rows[i].name);
    revalidateTag("team");
  }
  redirect("/admin/team/");
}

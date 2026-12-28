"use server";
// «Вакансии»: the vacancies of the careers page and the applications to them.
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { VIEW_ONLY, audit, canChange, requireStaff } from "@/lib/admin/auth";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";
import { getApplication } from "@/lib/applications";
import { VACANCY_TEXTS, isApplicationStatus, isEmployment, isVacancyOffice, isVacancyStatus, type VacancyStatus } from "@/lib/careers";
import { slugify } from "@/lib/news/parse";
import { getVacancyRow } from "@/lib/vacancies";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").replace(/\r\n/g, "\n").trim();
const LONG = new Set(["intro", "duties", "wanted", "terms"]);
/** Addresses under /careers/ taken by other pages. */
const TAKEN = ["consent"];

async function may() {
  const me = await requireStaff();
  return canChange(me, "careers") ? me : null;
}

export async function saveVacancyAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await may();
  if (!me) return { error: VIEW_ONLY };
  const id = Number(fd.get("id")) || null;
  const [status, office, employment] = [str(fd, "status"), str(fd, "office"), str(fd, "employment")];
  if (!isVacancyStatus(status) || !isVacancyOffice(office) || !isEmployment(employment)) return { error: t("Выберите статус, офис и занятость.") };
  const texts = Object.fromEntries(
    VACANCY_TEXTS.flatMap((k) => [k, `${k}_en`].map((name) => [name, str(fd, name).slice(0, LONG.has(k) ? 4000 : 160)])),
  ) as Record<(typeof VACANCY_TEXTS)[number] | `${(typeof VACANCY_TEXTS)[number]}_en`, string>;
  if (!texts.title) return { error: t("Напишите название вакансии.") };
  if (!texts.title_en && VACANCY_TEXTS.some((k) => texts[`${k}_en`])) return { error: t("Напишите название на английском: без него английская версия не появится.") };
  if (status === "open" && !texts.duties && !texts.intro) return { error: t("Напишите, чем предстоит заниматься: без этого вакансию рано показывать на сайте.") };
  const row = { ...texts, status, office, employment };
  let savedId = id;
  try {
    const sql = await db();
    if (id) {
      if (!(await getVacancyRow(id))) return { error: t("Этой вакансии уже нет: возможно, её удалили.") };
      await sql`update vacancies set ${sql(row)}, published_at = ${status === "open" ? sql`coalesce(published_at, now())` : sql`published_at`}, updated_at = now() where id = ${id}`;
    } else {
      const base = slugify(texts.title) || "vacancy";
      const used = new Set([...TAKEN, ...(await sql<{ slug: string }[]>`select slug from vacancies`).map((r) => r.slug)]);
      let slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      const [r] = await sql<{ id: number }[]>`insert into vacancies ${sql({ ...row, slug, published_at: status === "open" ? new Date() : null })} returning id`;
      savedId = r.id;
    }
  } catch (err) {
    console.error(err);
    return { error: t("Не удалось сохранить: ошибка базы данных. Попробуйте ещё раз.") };
  }
  await audit(me, id ? "vacancy_update" : "vacancy_create", `#${savedId} ${texts.title}`);
  revalidateTag("vacancies");
  redirect("/admin/careers/?saved=1");
}

/** One button in the list: publish, close, open again. A vacancy opened again gets a new date for the search engines. */
export async function setVacancyStatusAction(fd: FormData) {
  const me = await may();
  const id = Number(fd.get("id"));
  const status = str(fd, "status");
  const row = me && Number.isInteger(id) && isVacancyStatus(status) ? await getVacancyRow(id) : null;
  if (!me || !row) redirect("/admin/careers/");
  const to = status as VacancyStatus;
  if (to === "open" && !row.duties && !row.intro) redirect(`/admin/careers/${id}/?empty=1`);
  const sql = await db();
  await sql`update vacancies set status = ${to}, published_at = ${to === "open" ? sql`now()` : sql`published_at`}, updated_at = now() where id = ${id}`;
  await audit(me, "vacancy_status", `#${id} ${row.title}: ${to}`);
  revalidateTag("vacancies");
  redirect("/admin/careers/?saved=1");
}

/** The applications to it stay, with its name. */
export async function deleteVacancyAction(fd: FormData) {
  const me = await may();
  const id = Number(fd.get("id"));
  const row = me && Number.isInteger(id) ? await getVacancyRow(id) : null;
  if (me && row) {
    const sql = await db();
    await sql`delete from vacancies where id = ${id}`;
    await audit(me, "vacancy_delete", `#${id} ${row.title}`);
    revalidateTag("vacancies");
  }
  redirect("/admin/careers/");
}

export async function setApplicationStatusAction(fd: FormData) {
  const me = await may();
  const id = Number(fd.get("id"));
  const status = str(fd, "status");
  if (!me || !Number.isInteger(id) || !isApplicationStatus(status)) return;
  const sql = await db();
  await sql`update applications set status = ${status} where id = ${id}`;
  await audit(me, "application_status", `#${id} ${status}`);
  revalidatePath("/admin/careers/applications/");
}

/** For good, with the file: the way to answer someone who withdraws their consent. */
export async function deleteApplicationAction(fd: FormData) {
  const me = await may();
  const id = Number(fd.get("id"));
  if (!me || !Number.isInteger(id) || !(await getApplication(id))) return;
  const sql = await db();
  await sql`delete from applications where id = ${id}`;
  await audit(me, "application_delete", `#${id}`); // no name here: the journal outlives the application
  revalidatePath("/admin/careers/applications/");
}

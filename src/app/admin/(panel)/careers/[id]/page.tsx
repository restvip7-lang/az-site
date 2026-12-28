import { notFound } from "next/navigation";
import { canChange, requireArea } from "@/lib/admin/auth";
import { ConfirmButton } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import ReadOnly from "@/components/admin/ReadOnly";
import VacancyForm from "@/components/admin/VacancyForm";
import { routes } from "@/lib/routes";
import { getVacancyRow } from "@/lib/vacancies";
import { deleteVacancyAction, saveVacancyAction } from "../../../careers-actions";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Вакансии") };
}

export default async function EditVacancy({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ empty?: string }> }) {
  const t = await adminT();
  const me = await requireArea("careers");
  const id = Number((await params).id);
  const v = Number.isInteger(id) ? await getVacancyRow(id) : null;
  if (!v) notFound();
  const { slug, posted, ...values } = v;
  return (
    <>
      <PageHead title={v.title} back={{ href: "/admin/careers/", label: t("Вакансии") }} />
      {(await searchParams).empty && <p role="alert" className="mb-6 rounded-[18px_6px_18px_6px] bg-amber-50 px-5 py-4 text-sm font-bold text-amber-900">{t("Напишите, чем предстоит заниматься: без этого вакансию рано показывать на сайте.")}</p>}
      {posted && v.status !== "draft" && <p className="mb-4 text-sm font-bold"><a href={routes("ru").vacancy(slug)} target="_blank" rel="noopener" className="text-brand-500 hover:underline">{t("Открыть на сайте ↗")}</a></p>}
      <ReadOnly when={!canChange(me, "careers")}>
        <VacancyForm action={saveVacancyAction} values={values} />
        <form action={deleteVacancyAction} className="mt-10 border-t border-brand-500/10 pt-6">
          <input type="hidden" name="id" value={v.id} />
          <ConfirmButton message={t("Удалить вакансию «{0}»? Это нельзя отменить. Отклики на неё останутся. Чтобы только убрать её с сайта, выберите «Закрыта».", [v.title])}>{t("Удалить вакансию")}</ConfirmButton>
        </form>
      </ReadOnly>
    </>
  );
}

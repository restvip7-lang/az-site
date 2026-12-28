import { requireArea } from "@/lib/admin/auth";
import PageHead from "@/components/admin/PageHead";
import VacancyForm from "@/components/admin/VacancyForm";
import { saveVacancyAction } from "../../../careers-actions";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Добавить вакансию") };
}

export default async function NewVacancy() {
  const t = await adminT();
  await requireArea("careers", true);
  return (
    <>
      <PageHead title={t("Добавить вакансию")} back={{ href: "/admin/careers/", label: t("Вакансии") }} />
      <VacancyForm
        action={saveVacancyAction}
        values={{
          status: "draft", office: "alanya", employment: "full",
          title: "", schedule: "", salary: "", intro: "", duties: "", wanted: "", terms: "",
          title_en: "", schedule_en: "", salary_en: "", intro_en: "", duties_en: "", wanted_en: "", terms_en: "",
        }}
      />
    </>
  );
}

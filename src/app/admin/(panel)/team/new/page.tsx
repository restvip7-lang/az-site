import { requireArea } from "@/lib/admin/auth";
import PageHead from "@/components/admin/PageHead";
import TeamForm from "@/components/admin/TeamForm";
import { saveTeamAction } from "../../../team-actions";
import { adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Добавить человека") };
}

export default async function NewMember() {
  const t = await adminT();
  await requireArea("team", true);
  return (
    <>
      <PageHead title={t("Добавить человека")} back={{ href: "/admin/team/", label: t("Команда на сайте") }} />
      <TeamForm
        action={saveTeamAction}
        lang={await adminLang()}
        values={{ name: "", name_en: "", role: "", role_en: "", photo: "", langs: [], phone: "", on_site: true, on_home: false, in_form: false, office: "" }}
      />
    </>
  );
}

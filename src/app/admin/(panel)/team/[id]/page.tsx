import { notFound } from "next/navigation";
import { canChange, requireArea } from "@/lib/admin/auth";
import ReadOnly from "@/components/admin/ReadOnly";
import PageHead from "@/components/admin/PageHead";
import TeamForm from "@/components/admin/TeamForm";
import { ConfirmButton } from "@/components/admin/AdminUI";
import { getTeamMember } from "@/lib/admin/team";
import { deleteTeamAction, saveTeamAction } from "../../../team-actions";
import { adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Команда на сайте") };
}

export default async function EditMember({ params }: { params: Promise<{ id: string }> }) {
  const t = await adminT();
  const me = await requireArea("team");
  const id = Number((await params).id);
  const r = Number.isInteger(id) ? await getTeamMember(id) : null;
  if (!r) notFound();
  return (
    <>
      <PageHead title={r.name} sub={r.leader ? t("Руководитель: его карточка ведёт на его страницу на сайте.") : undefined} back={{ href: "/admin/team/", label: t("Команда на сайте") }} />
      <ReadOnly when={!canChange(me, "team")}>
        <TeamForm
          key={r.photo + r.name}
          action={saveTeamAction}
          lang={await adminLang()}
          values={{ id: r.id, name: r.name, name_en: r.name_en, role: r.role, role_en: r.role_en, photo: r.photo, langs: r.langs, phone: r.phone ?? "", on_site: r.on_site, on_home: r.on_home, in_form: r.in_form, office: r.office }}
        />
        <form action={deleteTeamAction} className="mt-10 border-t border-brand-500/10 pt-6">
          <input type="hidden" name="id" value={r.id} />
          <ConfirmButton message={t("Убрать «{0}» из команды на сайте? Это нельзя отменить. Чтобы только скрыть, снимите галочку «Показывать на сайте».", [r.name])}>{t("Удалить из команды")}</ConfirmButton>
        </form>
      </ReadOnly>
    </>
  );
}

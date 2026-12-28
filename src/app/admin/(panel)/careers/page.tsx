import Link from "next/link";
import { canChange, requireArea } from "@/lib/admin/auth";
import PageHead from "@/components/admin/PageHead";
import ReadOnly from "@/components/admin/ReadOnly";
import { applicationCounts } from "@/lib/applications";
import { EMPLOYMENT, VACANCY_OFFICES, VACANCY_STATUSES, type VacancyStatus } from "@/lib/careers";
import { routes } from "@/lib/routes";
import { listVacancies } from "@/lib/vacancies";
import { setVacancyStatusAction } from "../../careers-actions";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Вакансии") };
}
export const dynamic = "force-dynamic";

const LOOK: Record<VacancyStatus, string> = { open: "bg-emerald-50 text-emerald-800", draft: "bg-amber-50 text-amber-900", closed: "bg-slate-100 text-slate-600" };
/** The one step that usually comes next. */
const NEXT: Record<VacancyStatus, { to: VacancyStatus; label: string }> = {
  draft: { to: "open", label: "Опубликовать" },
  open: { to: "closed", label: "Закрыть" },
  closed: { to: "open", label: "Открыть снова" },
};

export default async function Vacancies({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const t = await adminT();
  const me = await requireArea("careers");
  const editable = canChange(me, "careers");
  const rows = await listVacancies();
  const counts = await applicationCounts();
  return (
    <>
      <PageHead
        title={t("Вакансии")}
        sub={t("Страница «Вакансии» на сайте. Пока открытых нет, там только форма, чтобы прислать резюме на будущее.")}
        action={editable ? { href: "/admin/careers/new/", label: t("Добавить вакансию") } : undefined}
      />
      {(await searchParams).saved && <p className="mb-6 rounded-[18px_6px_18px_6px] bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-800">{t("Сохранено. Сайт обновится в течение минуты.")}</p>}
      <p className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-brand-500">
        <a href={routes("ru").careers} target="_blank" rel="noopener" className="hover:underline">{t("Открыть на сайте ↗")}</a>
        <Link href="/admin/careers/applications/" className="hover:underline">{t("Новых откликов: {0}", [counts.status.new])}</Link>
      </p>
      {rows.length === 0 ? (
        <p className="adm-card text-slate-600">{t("Вакансий пока нет.")}</p>
      ) : (
        <ReadOnly when={!editable}>
          <div className="adm-card overflow-x-auto p-2 sm:p-3">
            <table className="adm-table min-w-[720px]">
              <thead><tr><th>{t("Вакансия")}</th><th>{t("Офис")}</th><th>{t("Языки")}</th><th>{t("Отклики")}</th><th>{t("Статус")}</th><th><span className="sr-only">{t("Действия")}</span></th></tr></thead>
              <tbody>
                {rows.map((v) => (
                  <tr key={v.id} className={v.status === "closed" ? "opacity-60" : undefined}>
                    <td>
                      <Link href={`/admin/careers/${v.id}/`} className="font-bold text-ink hover:text-brand-500">{v.title}</Link>
                      <span className="block text-slate-600">{t(EMPLOYMENT.find((e) => e.value === v.employment)!.ru)}</span>
                    </td>
                    <td>{t(VACANCY_OFFICES.find((o) => o.value === v.office)!.ru)}</td>
                    <td className="text-slate-600">{v.title_en ? "RU, EN" : "RU"}</td>
                    <td className="tabular-nums">{counts.vacancy.get(v.id) ? <Link href={`/admin/careers/applications/?vacancy=${v.id}`} className="font-bold text-brand-500 hover:underline">{counts.vacancy.get(v.id)}</Link> : "0"}</td>
                    <td><span className={`adm-badge ${LOOK[v.status]}`}>{t(VACANCY_STATUSES.find((s) => s.value === v.status)!.label)}</span></td>
                    <td className="text-right">
                      {editable && (
                        <form action={setVacancyStatusAction}>
                          <input type="hidden" name="id" value={v.id} />
                          <input type="hidden" name="status" value={NEXT[v.status].to} />
                          <button type="submit" className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">{t(NEXT[v.status].label)}</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ReadOnly>
      )}
    </>
  );
}

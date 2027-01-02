import Link from "next/link";
import { canChange, requireArea } from "@/lib/admin/auth";
import ReadOnly from "@/components/admin/ReadOnly";
import PageHead from "@/components/admin/PageHead";
import { listTeam } from "@/lib/admin/team";
import { langList } from "@/lib/content";
import { toMember } from "@/lib/team";
import { moveTeamAction } from "../../team-actions";
import { adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Команда на сайте") };
}

export default async function Team({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const t = await adminT();
  const en = (await adminLang()) !== "ru";
  const me = await requireArea("team");
  const editable = canChange(me, "team");
  const rows = await listTeam();
  return (
    <>
      <PageHead
        title={t("Команда на сайте")}
        sub={t("Люди на страницах «Команда» и «О компании», на главной и в форме консультации. Порядок здесь — порядок на сайте.")}
        action={editable ? { href: "/admin/team/new/", label: t("Добавить человека") } : undefined}
      />
      {(await searchParams).saved && <p className="mb-6 rounded-[18px_6px_18px_6px] bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-800">{t("Сохранено. Сайт обновится в течение минуты.")}</p>}
      <ReadOnly when={!editable}>
      <div className="adm-card overflow-x-auto p-2 sm:p-3">
        <table className="adm-table min-w-[760px]">
          <thead>
            <tr>
              <th className="w-[88px]"><span className="sr-only">{t("Порядок")}</span></th>
              <th>{t("Имя и должность")}</th>
              <th>{t("Языки")}</th>
              <th>{t("Офис")}</th>
              <th>WhatsApp</th>
              <th>{t("Где показан")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const m = toMember(r);
              return (
                <tr key={r.id} className={r.on_site ? undefined : "opacity-60"}>
                  <td>
                    {/* One form per arrow: a form action does not get the pressed button's name and value. */}
                    <div className="flex gap-1">
                      <form action={moveTeamAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dir" value="up" />
                        <button type="submit" disabled={i === 0} className="adm-icon bg-sand" aria-label={t("Выше")} data-tip={t("Поднять выше на сайте")}>↑</button>
                      </form>
                      <form action={moveTeamAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="dir" value="down" />
                        <button type="submit" disabled={i === rows.length - 1} className="adm-icon bg-sand" aria-label={t("Ниже")} data-tip={t("Опустить ниже на сайте")}>↓</button>
                      </form>
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/team/${r.id}/`} className="flex items-center gap-3 hover:text-brand-500">
                      {r.photo
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={r.photo} alt="" className="h-11 w-11 shrink-0 rounded-full bg-sand object-cover object-top" />
                        : <span className="h-11 w-11 shrink-0 rounded-full bg-sand" />}
                      <span>
                        <span className="block font-bold text-ink">{r.name}</span>
                        <span className="block text-slate-600">{r.role}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="text-slate-600">{langList(m, en ? "en" : "ru") || "—"}</td>
                  <td className="whitespace-nowrap text-slate-600">{r.office ? t({ alanya: "Алания", antalya: "Анталия", both: "Оба офиса" }[r.office]) : "—"}</td>
                  <td className="whitespace-nowrap tabular-nums">{r.phone ?? "—"}</td>
                  <td>
                    <span className="flex flex-wrap gap-1">
                      {r.on_site
                        ? <span className="adm-badge bg-emerald-50 text-emerald-800">{t("На сайте")}</span>
                        : <span className="adm-badge bg-slate-100 text-slate-600" data-tip={t("Не виден на сайте")}>{t("Скрыт")}</span>}
                      {r.on_site && r.on_home && <span className="adm-badge bg-brand-50 text-brand-600">{t("Главная")}</span>}
                      {r.on_site && r.in_form && <span className="adm-badge bg-brand-50 text-brand-600">{t("Форма консультации")}</span>}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </ReadOnly>
    </>
  );
}

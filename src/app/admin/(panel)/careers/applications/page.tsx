import Link from "next/link";
import { canChange, requireArea } from "@/lib/admin/auth";
import { ConfirmButton } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import Tabs from "@/components/admin/Tabs";
import { applicationCounts, listApplications } from "@/lib/applications";
import { APPLICATION_STATUSES, KEEP_MONTHS, fileSize, isApplicationStatus } from "@/lib/careers";
import { notifySettings } from "@/lib/admin/settings";
import { recipientsFor } from "@/lib/notify/send";
import { getVacancyRow } from "@/lib/vacancies";
import { deleteApplicationAction, setApplicationStatusAction } from "../../../careers-actions";
import { adminFmt, adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Отклики") };
}
export const dynamic = "force-dynamic";

export default async function Applications({ searchParams }: { searchParams: Promise<{ status?: string; vacancy?: string }> }) {
  const t = await adminT();
  const { when } = await adminFmt();
  const me = await requireArea("careers");
  const edit = canChange(me, "careers");
  const units = (await adminLang()) === "ru" ? "ru" : "en";
  const sp = await searchParams;
  const status = isApplicationStatus(sp.status) ? sp.status : null;
  const vacancy = Number(sp.vacancy) > 0 ? await getVacancyRow(Number(sp.vacancy)) : null;
  const rows = (await listApplications(status)).filter((r) => !vacancy || r.vacancy_id === vacancy.id);
  const counts = (await applicationCounts()).status;
  const to = recipientsFor(await notifySettings(), "job");
  const tabs = [
    { href: "/admin/careers/applications/", label: t("Все, кроме спама"), count: APPLICATION_STATUSES.reduce((n, x) => n + (x.value === "spam" ? 0 : counts[x.value]), 0), active: !status && !vacancy },
    ...APPLICATION_STATUSES.map((s) => ({ href: `/admin/careers/applications/?status=${s.value}`, label: t(s.label), count: counts[s.value], active: status === s.value })),
  ];
  return (
    <>
      <PageHead
        title={t("Отклики на вакансии")}
        sub={t("Резюме с сайта. Хранятся {0} месяцев, как написано в согласии соискателя, потом удаляются сами. Время стамбульское.", [KEEP_MONTHS])}
        back={vacancy ? { href: "/admin/careers/applications/", label: t("Все отклики") } : undefined}
      />
      <p className={`mb-6 rounded-[18px_6px_18px_6px] px-5 py-4 text-sm font-bold ${to.length ? "bg-white text-ink" : "bg-amber-50 text-amber-900"}`}>
        {to.length
          ? t("О новых откликах сообщаем: {0}.", [to.map((r) => (r.channel === "email" ? r.address : "Telegram")).join(", ")])
          : t("О новых откликах пока никто не узнаёт: добавьте получателей.")}{" "}
        {me.role === "owner" && <Link href="/admin/settings/notify/" className="text-brand-500 underline underline-offset-2">{t("Изменить")}</Link>}
      </p>
      {vacancy ? <p className="mb-4 font-bold text-ink">{vacancy.title}</p> : <Tabs items={tabs} label={t("Отклики по статусу")} />}
      {rows.length === 0 ? (
        <p className="adm-card text-slate-600">{status || vacancy ? t("Здесь пусто.") : t("Откликов пока нет.")}</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => {
            const digits = r.phone.replace(/\D/g, "");
            return (
              <li key={r.id} id={`a${r.id}`} className="adm-card grid scroll-mt-6 gap-4 target:ring-2 target:ring-sky lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">№{r.id} · {when(r.created_at)}{r.lang === "en" ? " · EN" : ""}</p>
                  <h2 className="mt-1 text-lg font-black text-ink">{r.name}</h2>
                  <p className="text-sm font-bold text-slate-600">{r.vacancy || t("Без конкретной вакансии")}</p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="tabular-nums text-brand-500 hover:underline">{r.phone}</a>
                    <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener" className="text-brand-500 hover:underline">WhatsApp</a>
                    {r.email && <a href={`mailto:${r.email}`} className="break-all text-brand-500 hover:underline">{r.email}</a>}
                  </p>
                  {r.message && <p className="mt-3 max-w-3xl whitespace-pre-line break-words text-sm text-slate-700">{r.message}</p>}
                  {r.status === "spam" && r.flag && <p className="mt-2 text-xs text-amber-800">{t(r.flag)}</p>}
                </div>
                <div className="space-y-3">
                  {r.file_name ? (
                    <a href={`/admin/api/resume/?id=${r.id}`} download className="adm-btn adm-btn-primary w-full" data-tip={r.file_name}>{t("Скачать резюме")} · {fileSize(r.file_size ?? 0, units)}</a>
                  ) : (
                    <p className="text-sm text-slate-500">{t("Без файла")}</p>
                  )}
                  {edit ? (
                    <>
                      <form action={setApplicationStatusAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <select key={r.status} name="status" defaultValue={r.status} aria-label={t("Статус отклика {0}", [r.id])} className="adm-input py-1.5 text-sm">
                          {APPLICATION_STATUSES.map((s) => <option key={s.value} value={s.value}>{t(s.label)}</option>)}
                        </select>
                        <button type="submit" className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">OK</button>
                      </form>
                      <form action={deleteApplicationAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton className="text-xs font-bold text-red-700 hover:underline" message={t("Удалить отклик {0} вместе с файлом? Это нельзя отменить.", [r.id])}>{t("Удалить")}</ConfirmButton>
                      </form>
                    </>
                  ) : (
                    <p className="text-sm font-bold">{t(APPLICATION_STATUSES.find((s) => s.value === r.status)!.label)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

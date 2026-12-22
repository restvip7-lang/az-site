import { canChange, requireArea } from "@/lib/admin/auth";
import { LEAD_STATUSES, isLeadStatus, leadCounts, listLeads } from "@/lib/leads";
import PageHead from "@/components/admin/PageHead";
import Tabs from "@/components/admin/Tabs";
import { setLeadStatusAction } from "../../actions";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Заявки") };
}
export const dynamic = "force-dynamic";


export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const t = await adminT();
  const { when } = await adminFmt();
  const me = await requireArea("leads");
  const sp = await searchParams;
  const status = isLeadStatus(sp.status) ? sp.status : null;
  const rows = await listLeads(status);
  const counts = await leadCounts();
  const edit = canChange(me, "leads");
  const tabs = [
    { href: "/admin/leads/", label: t("Все, кроме спама"), count: counts.new + counts.in_work + counts.done, active: !status },
    ...LEAD_STATUSES.map((s) => ({ href: `/admin/leads/?status=${s.value}`, label: t(s.label), count: counts[s.value], active: status === s.value })),
  ];
  return (
    <>
      <PageHead title={t("Заявки с сайта")} sub={t("Каждая отправленная форма сохраняется здесь, даже если посетитель потом не написал в WhatsApp. Время — стамбульское. Последние 200.")} />
      {!process.env.TELEGRAM_BOT_TOKEN && (
        <p className="mb-6 rounded-[18px_6px_18px_6px] bg-amber-50 px-5 py-4 text-sm font-bold text-amber-900">{t("Уведомления о новых заявках не настроены: добавьте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в настройки сервера, и заявки будут приходить в чат менеджеров.")}</p>
      )}
      <Tabs items={tabs} label={t("Заявки по статусу")} />
      {status === "spam" && (
        <p className="mb-4 max-w-3xl text-sm text-slate-600">{t("Сюда сайт сам кладёт подозрительные заявки: отправленные быстрее, чем человек успевает заполнить форму, со ссылками в имени, с рекламой. Уведомления о них не приходят. Если здесь оказался настоящий клиент, смените статус на «Новая».")}</p>
      )}
      {rows.length === 0 ? (
        <p className="adm-card text-slate-600">{status ? t("Здесь пусто.") : t("Заявок пока нет.")}</p>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[760px]">
            <thead><tr><th>№</th><th>{t("Когда")}</th><th>{t("Имя и телефон")}</th><th>{t("Интересует")}</th><th>{t("Статус")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="tabular-nums text-slate-500">{r.id}</td>
                  <td className="whitespace-nowrap text-slate-500">{when(r.created_at)}</td>
                  <td>
                    <p className="font-bold text-ink">{r.name}</p>
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="tabular-nums text-brand-500 hover:underline">{r.phone}</a>
                    {" · "}
                    <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener" className="text-brand-500 hover:underline">WhatsApp</a>
                  </td>
                  <td className="max-w-xs text-sm">
                    {r.context && <p>{r.context}</p>}
                    {r.message && <p className="text-slate-600">{r.message}</p>}
                    {r.page && <a href={r.page} target="_blank" rel="noopener" className="break-all font-mono text-xs text-slate-500 hover:underline">{r.page}</a>}
                  </td>
                  <td>
                    {edit ? (
                      <form action={setLeadStatusAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <select name="status" defaultValue={r.status} aria-label={t("Статус заявки {0}", [r.id])} className="adm-input py-1.5 text-sm">
                          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{t(s.label)}</option>)}
                        </select>
                        <button type="submit" className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">OK</button>
                      </form>
                    ) : (
                      t(LEAD_STATUSES.find((s) => s.value === r.status)?.label ?? r.status)
                    )}
                    {r.status === "spam" && r.flag && <p className="mt-1 max-w-[16rem] text-xs text-amber-800">{r.flag}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

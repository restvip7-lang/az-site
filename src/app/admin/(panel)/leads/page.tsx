import { canChange, requireArea } from "@/lib/admin/auth";
import { leadCounts, listLeads, type LeadRow } from "@/lib/leads";
import { LEAD_STATUSES, isLeadStatus } from "@/lib/lead-status";
import { responsibleNow } from "@/lib/lead-card";
import { headOf } from "@/lib/offices";
import PageHead from "@/components/admin/PageHead";
import Tabs from "@/components/admin/Tabs";
import { leadToCrmAction, setLeadStatusAction } from "../../actions";
import { confirmText, readBooking } from "@/lib/transfer-booking";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";
import type { T } from "@/lib/admin/i18n";
import { channel, type LeadSource } from "@/lib/lead-source";
import { bitrixSettings, notifySettings } from "@/lib/admin/settings";
import { recipientsFor } from "@/lib/notify/send";
import Link from "next/link";
import { langOr } from "@/lib/langs";

/** Where the person came from: the latest source, its campaign and search words, and the first one if different. */
function Source({ s, t }: { s?: LeadSource | null; t: T }) {
  const name = (c: ReturnType<typeof channel>) => t(c.label, c.arg ? [c.arg] : undefined);
  const last = name(channel(s?.last));
  const first = s?.first ? name(channel(s.first)) : null;
  return (
    <>
      <p className="font-bold text-ink">{last}</p>
      {s?.last?.utm_campaign && <p className="break-all text-xs text-slate-500">{t("Кампания: {0}", [s.last.utm_campaign])}</p>}
      {s?.last?.utm_term && <p className="break-all text-xs text-slate-500">{t("Запрос: {0}", [s.last.utm_term])}</p>}
      {first && first !== last && <p className="text-xs text-slate-500">{t("Первый заход: {0}", [first])}</p>}
    </>
  );
}

/** Opens WhatsApp with the answer to a transfer booking already written, in the client's language. */
function ConfirmBooking({ r, t }: { r: LeadRow; t: T }) {
  const booking = r.status === "spam" ? null : readBooking(r);
  if (!booking) return null;
  const text = confirmText(r.name, booking, langOr(r.lang));
  return <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost mt-2 px-3 py-1.5 text-xs">{t("Подтвердить бронь в WhatsApp")}</a>;
}

/** The lead in Bitrix24: a link to its deal, why it is not there yet, or a button to send it. */
function Crm({ r, portal, on, edit, t }: { r: LeadRow; portal: string; on: boolean; edit: boolean; t: T }) {
  if (r.crm_state === "sent") {
    return portal ? (
      <a href={`https://${portal}/crm/deal/details/${r.crm_deal}/`} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-500 hover:underline">{t("Сделка {0}", [r.crm_deal!])} ↗</a>
    ) : <span>{t("Сделка {0}", [r.crm_deal!])}</span>;
  }
  if (r.status === "spam") return null;
  return (
    <>
      {r.crm_state === "wait" && <p className="font-bold text-amber-800">{t("Ждёт отправки")}</p>}
      {r.crm_state === "error" && <p className="font-bold text-red-700">{t("Не отправлена")}</p>}
      {r.crm_error && <p className="text-xs text-slate-500">{t(r.crm_error)}</p>}
      {on && edit && r.crm_state !== "wait" && (
        <form action={leadToCrmAction}>
          <input type="hidden" name="id" value={r.id} />
          <button type="submit" className="adm-btn adm-btn-ghost mt-1 px-3 py-1.5 text-xs">{t("Отправить")}</button>
        </form>
      )}
    </>
  );
}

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
  const unnotified = recipientsFor(await notifySettings(), "lead").length === 0;
  const b24 = await bitrixSettings();
  const showCrm = b24.on || rows.some((r) => r.crm_state);
  const tabs = [
    { href: "/admin/leads/", label: t("Все, кроме спама"), count: LEAD_STATUSES.reduce((n, x) => n + (x.value === "spam" ? 0 : counts[x.value]), 0), active: !status },
    ...LEAD_STATUSES.map((s) => ({ href: `/admin/leads/?status=${s.value}`, label: t(s.label), count: counts[s.value], active: status === s.value })),
  ];
  return (
    <>
      <PageHead title={t("Заявки с сайта")} sub={t("Каждая отправленная форма сохраняется здесь, даже если посетитель потом не написал в WhatsApp. Время — стамбульское. Последние 200.")} />
      {unnotified && (
        <p className="mb-6 rounded-[18px_6px_18px_6px] bg-amber-50 px-5 py-4 text-sm font-bold text-amber-900">
          {t("О новых заявках пока никто не узнаёт: добавьте получателей в Telegram или на почту.")}{" "}
          {me.role === "owner" && <Link href="/admin/settings/notify/" className="underline underline-offset-2">{t("Уведомления")}</Link>}
        </p>
      )}
      <Tabs items={tabs} label={t("Заявки по статусу")} />
      {status === "spam" && (
        <p className="mb-4 max-w-3xl text-sm text-slate-600">{t("Сюда сайт сам кладёт подозрительные заявки: отправленные быстрее, чем человек успевает заполнить форму, со ссылками в имени, с рекламой. Уведомления о них не приходят. Если здесь оказался настоящий клиент, смените статус на «Новая».")}</p>
      )}
      {rows.length === 0 ? (
        <p className="adm-card text-slate-600">{status ? t("Здесь пусто.") : t("Заявок пока нет.")}</p>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[900px]">
            <thead><tr><th>№</th><th>{t("Когда")}</th><th>{t("Имя и телефон")}</th><th>{t("Интересует")}</th><th>{t("Источник")}</th>{showCrm && <th>{t("Битрикс24")}</th>}<th>{t("Статус")}</th></tr></thead>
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
                    <ConfirmBooking r={r} t={t} />
                  </td>
                  <td className="max-w-xs text-sm">
                    {r.context && <p>{r.context}</p>}
                    {r.message && <p className="text-slate-600">{r.message}</p>}
                    {r.page && <a href={r.page} target="_blank" rel="noopener" className="break-all font-mono text-xs text-slate-500 hover:underline">{r.page}</a>}
                  </td>
                  <td className="max-w-[14rem] text-sm"><Source s={r.source} t={t} /></td>
                  {showCrm && <td className="max-w-[12rem] text-sm"><Crm r={r} portal={b24.portal} on={b24.on} edit={edit} t={t} /></td>}
                  <td>
                    {edit ? (
                      <form action={setLeadStatusAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <select name="status" defaultValue={r.status} aria-label={t("Статус заявки {0}", [r.id])} className="adm-input min-w-36 py-1.5 text-sm">
                          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{t(s.label)}</option>)}
                        </select>
                        <button type="submit" className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">OK</button>
                      </form>
                    ) : (
                      t(LEAD_STATUSES.find((s) => s.value === r.status)?.label ?? r.status)
                    )}
                    {r.office && r.status !== "spam" && <p className="mt-1 text-xs text-slate-500">{t("Ответственный")}: <b className="text-ink">{responsibleNow(r, b24) ?? t(headOf(r.office))}</b></p>}
                    {r.status_by && r.status_at && <p className="text-xs text-slate-500">{r.status_by}, {when(r.status_at)}</p>}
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

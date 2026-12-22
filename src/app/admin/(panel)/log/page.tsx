import Link from "next/link";
import { db } from "@/lib/db";
import { IDLE_HOURS, isConfirmed, requireStaff, sessionHash } from "@/lib/admin/auth";
import { endOneSessionAction } from "../../actions";
import PageHead from "@/components/admin/PageHead";
import { device } from "@/lib/admin/device";
import Tabs from "@/components/admin/Tabs";
import { ACTIONS, ALERT, GROUPS } from "@/lib/admin/audit-names";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Журнал") };
}
export const dynamic = "force-dynamic";

const PER_PAGE = 50;
const DAY = /^\d{4}-\d{2}-\d{2}$/;




type Session = { id: string; name: string; email: string; ip: string | null; agent: string | null; created_at: Date; last_seen: Date; mine: boolean };
type Entry = { id: string; at: Date; who: string; name: string | null; staff_id: number | null; action: string; target: string | null; ip: string | null };

/** For owners: who is signed in now, and what was done in the admin (kept for a year). */
export default async function Log({ searchParams }: { searchParams: Promise<{ staff?: string; action?: string; from?: string; to?: string; page?: string; tab?: string }> }) {
  const t = await adminT();
  const { when } = await adminFmt();
  await requireStaff("owner");
  const sp = await searchParams;
  const staff = Number(sp.staff) || null;
  const group = GROUPS.find(([g]) => `g:${g}` === sp.action);
  const action = group ? null : sp.action && ACTIONS[sp.action] ? sp.action : null;
  const actions = group ? (group[0] === "security" ? [...ALERT] : group[2]) : action ? [action] : null;
  const from = sp.from && DAY.test(sp.from) ? sp.from : null;
  const to = sp.to && DAY.test(sp.to) ? sp.to : null;
  const page = Math.max(1, Number(sp.page) || 1);
  const tab = sp.tab === "now" ? "now" : "log";
  const confirmed = await isConfirmed();
  const sql = await db();
  const sessions = await sql<Session[]>`
    select x.id::text, s.name, s.email, x.ip, x.agent, x.created_at, x.last_seen, x.token_hash = ${(await sessionHash()) ?? ""} as mine
    from sessions x join staff s on s.id = x.staff_id
    where x.expires_at > now() and x.last_seen > now() - make_interval(hours => ${IDLE_HOURS}) order by x.last_seen desc`;
  // Days are Istanbul days: "по 22 дек." includes the whole of that day.
  const where = sql`where true
    ${staff ? sql`and a.staff_id = ${staff}` : sql``}
    ${actions ? sql`and a.action = any(${actions})` : sql``}
    ${from ? sql`and a.at >= (${from}::date)::timestamp at time zone 'Europe/Istanbul'` : sql``}
    ${to ? sql`and a.at < (${to}::date + 1)::timestamp at time zone 'Europe/Istanbul'` : sql``}`;
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int as n from audit_log a ${where}`;
  const rows = await sql<Entry[]>`
    select a.id::text, a.at, a.who, s.name, a.staff_id, a.action, a.target, a.ip from audit_log a left join staff s on s.id = a.staff_id
    ${where} order by a.at desc limit ${PER_PAGE} offset ${(page - 1) * PER_PAGE}`;
  const people = await sql<{ id: number; name: string }[]>`select id, name from staff order by name`;
  const filtered = !!(staff || actions || from || to);
  const pages = Math.max(1, Math.ceil(n / PER_PAGE));
  const at = (p: number) => `/admin/log/?${new URLSearchParams(Object.entries({ staff: staff ? String(staff) : "", action: sp.action ?? "", from: from ?? "", to: to ?? "", page: p > 1 ? String(p) : "" }).filter(([, v]) => v))}`;
  return (
    <>
      <PageHead title={t("Журнал")} sub={t("Кто сейчас в админке, кто входил и что менял. Время стамбульское; записи хранятся год.")} />
      <Tabs label={t("Журнал")} items={[{ href: "/admin/log/", label: t("Действия"), active: tab === "log" }, { href: "/admin/log/?tab=now", label: t("Сейчас в админке"), count: sessions.length, active: tab === "now" }]} />
      {tab === "now" ? (
        <section className="adm-card overflow-x-auto p-2 sm:p-3">
        <h2 className="adm-h2 px-3 pt-2">{t("Сейчас в админке")}</h2>
        <table className="adm-table mt-2 min-w-[680px]">
          <thead><tr><th>{t("Кто")}</th><th>{t("Устройство")}</th><th>IP</th><th>{t("Вошёл")}</th><th>{t("Последнее действие")}</th><th /></tr></thead>
          <tbody>
            {sessions.map((x) => (
              <tr key={x.id}>
                <td className="font-bold text-ink">{x.name}{x.mine && <span className="ml-2 text-xs font-normal text-slate-400">{t("это вы")}</span>}</td>
                <td>{device(x.agent)}</td>
                <td className="font-mono text-xs">{x.ip ?? "—"}</td>
                <td>{when(x.created_at)}</td>
                <td>{when(x.last_seen)}</td>
                <td className="text-right">
                  {!x.mine && confirmed && (
                    <form action={endOneSessionAction}>
                      <input type="hidden" name="session" value={x.id} />
                      <button type="submit" className="adm-btn adm-btn-danger px-3 py-1.5 text-xs" data-tip={t("Сотрудник выйдет из админки на этом устройстве")} data-tip-end="">{t("Завершить")}</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!confirmed && <p className="adm-hint px-3 pb-2">{t("Чтобы завершать чужие входы, подтвердите пароль на странице «Сотрудники».")}</p>}
      </section>
      ) : (
      <>
      <form className="adm-card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_auto_auto_auto] lg:items-end">
        <label>
          <span className="adm-label">{t("Кто")}</span>
          <select name="staff" defaultValue={staff ?? ""} className="adm-input">
            <option value="">{t("Все сотрудники")}</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label>
          <span className="adm-label">{t("Что")}</span>
          <select name="action" defaultValue={sp.action ?? ""} className="adm-input">
            <option value="">{t("Все действия")}</option>
            {GROUPS.map(([g, label, list]) => (
              <optgroup key={g} label={t(label)}>
                <option value={`g:${g}`}>{t("{0}: всё", [t(label)])}</option>
                {list.map((a) => <option key={a} value={a}>{t(ACTIONS[a])}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          <span className="adm-label">{t("С")}</span>
          <input type="date" name="from" defaultValue={from ?? ""} className="adm-input" />
        </label>
        <label>
          <span className="adm-label">{t("По")}</span>
          <input type="date" name="to" defaultValue={to ?? ""} className="adm-input" />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="adm-btn adm-btn-primary">{t("Показать")}</button>
          {filtered && <Link href="/admin/log/" className="adm-btn adm-btn-ghost">{t("Сбросить")}</Link>}
        </div>
      </form>
      <section className="adm-card overflow-x-auto p-2 sm:p-3">
        <p className="px-3 pt-2 text-sm text-slate-600">{filtered ? t("Найдено") : t("Всего записей")}: <b className="tabular-nums text-ink">{n}</b>{pages > 1 ? t(", страница {0} из {1}", [page, pages]) : ""}</p>
        {rows.length === 0 ? (
          <p className="px-3 py-4 text-sm text-slate-600">{filtered ? t("По этим условиям записей нет.") : t("Записей пока нет.")}</p>
        ) : (
          <table className="adm-table mt-2 min-w-[760px]">
            <thead><tr><th>{t("Когда")}</th><th>{t("Кто")}</th><th>{t("Что сделал")}</th><th>{t("Подробно")}</th><th>IP</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{when(r.at)}</td>
                  <td>{r.staff_id ? <Link href={`/admin/log/?staff=${r.staff_id}`} className="font-bold text-ink hover:underline" data-tip={t("Показать только этого сотрудника")}>{r.name ?? r.who}</Link> : <span className="text-slate-500">{r.who}</span>}</td>
                  <td className={ALERT.has(r.action) ? "font-bold text-amber-800" : undefined}>{t(ACTIONS[r.action] ?? r.action)}</td>
                  <td className="max-w-[320px] truncate" title={r.target ?? undefined}>{r.target ?? ""}</td>
                  <td className="font-mono text-xs">{r.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <nav aria-label={t("Страницы журнала")} className="flex items-center justify-between gap-3 px-3 pb-2 pt-3 text-sm font-bold">
            {page > 1 ? <Link href={at(page - 1)} className="text-brand-500 hover:underline">{t("← Новее")}</Link> : <span />}
            {page < pages ? <Link href={at(page + 1)} className="text-brand-500 hover:underline">{t("Старее →")}</Link> : <span />}
          </nav>
        )}
      </section>
      </>
      )}
    </>
  );
}

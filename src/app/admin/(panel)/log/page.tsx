import Link from "next/link";
import { db } from "@/lib/db";
import { IDLE_HOURS, isConfirmed, requireStaff, sessionHash } from "@/lib/admin/auth";
import { endOneSessionAction } from "../../actions";
import PageHead from "@/components/admin/PageHead";

export const metadata = { title: "Журнал" };
export const dynamic = "force-dynamic";

const ACTIONS: Record<string, string> = {
  login: "Вход",
  login_failed: "Неверный пароль",
  logout: "Выход",
  setup: "Создал первого владельца",
  recover: "Восстановил вход владельца",
  invite_accept: "Задал пароль по ссылке",
  confirm: "Подтвердил паролем",
  confirm_failed: "Неверный пароль при подтверждении",
  password_change: "Сменил свой пароль",
  sessions_end: "Завершил входы",
  staff_add: "Добавил сотрудника",
  staff_update: "Изменил сотрудника",
  staff_link: "Выдал ссылку для входа",
  staff_delete: "Закрыл доступ",
  object_create: "Добавил объект",
  object_update: "Изменил объект",
  object_delete: "Удалил объект",
  objects_import: "Перенёс объекты с azpo.ru",
  article_create: "Добавил статью",
  article_update: "Изменил статью",
  article_delete: "Удалил статью",
  blog_import: "Перенёс статьи блога",
  seo_save: "Изменил SEO-текст",
  seo_delete: "Удалил SEO-текст",
  redirect_save: "Добавил редирект",
  redirect_delete: "Удалил редирект",
  lead_status: "Сменил статус заявки",
};
const ALERT = new Set(["login_failed", "confirm_failed", "recover", "staff_add", "staff_delete", "staff_link", "sessions_end"]);

const when = (d: Date) =>
  new Date(d).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

/** A short name of the browser and system from its user-agent line. */
function device(agent: string | null) {
  if (!agent) return "—";
  const os = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : /Windows/.test(agent) ? "Windows" : /Mac OS X/.test(agent) ? "Mac" : /Linux/.test(agent) ? "Linux" : "";
  const browser = /YaBrowser/.test(agent) ? "Яндекс Браузер" : /Edg\//.test(agent) ? "Edge" : /OPR\//.test(agent) ? "Opera" : /Firefox\//.test(agent) ? "Firefox" : /Chrome\//.test(agent) ? "Chrome" : /Safari\//.test(agent) ? "Safari" : "";
  return [browser, os].filter(Boolean).join(", ") || agent.slice(0, 40);
}

type Session = { id: string; name: string; email: string; ip: string | null; agent: string | null; created_at: Date; last_seen: Date; mine: boolean };
type Entry = { id: string; at: Date; who: string; name: string | null; staff_id: number | null; action: string; target: string | null; ip: string | null };

/** For owners: who is signed in now, and what was done in the admin (kept for a year). */
export default async function Log({ searchParams }: { searchParams: Promise<{ staff?: string }> }) {
  await requireStaff("owner");
  const staff = Number((await searchParams).staff) || null;
  const confirmed = await isConfirmed();
  const sql = await db();
  const sessions = await sql<Session[]>`
    select x.id::text, s.name, s.email, x.ip, x.agent, x.created_at, x.last_seen, x.token_hash = ${(await sessionHash()) ?? ""} as mine
    from sessions x join staff s on s.id = x.staff_id
    where x.expires_at > now() and x.last_seen > now() - make_interval(hours => ${IDLE_HOURS}) order by x.last_seen desc`;
  const rows = await sql<Entry[]>`
    select a.id::text, a.at, a.who, s.name, a.staff_id, a.action, a.target, a.ip from audit_log a left join staff s on s.id = a.staff_id
    ${staff ? sql`where a.staff_id = ${staff}` : sql``} order by a.at desc limit 300`;
  return (
    <>
      <PageHead title="Журнал" sub="Кто сейчас в админке, кто входил и что менял. Время стамбульское; записи хранятся год." />
      <section className="adm-card mb-6 overflow-x-auto p-2 sm:p-3">
        <h2 className="adm-h2 px-3 pt-2">Сейчас в админке</h2>
        <table className="adm-table mt-2 min-w-[680px]">
          <thead><tr><th>Кто</th><th>Устройство</th><th>IP</th><th>Вошёл</th><th>Последнее действие</th><th /></tr></thead>
          <tbody>
            {sessions.map((x) => (
              <tr key={x.id}>
                <td className="font-bold text-ink">{x.name}{x.mine && <span className="ml-2 text-xs font-normal text-slate-400">это вы</span>}</td>
                <td>{device(x.agent)}</td>
                <td className="font-mono text-xs">{x.ip ?? "—"}</td>
                <td>{when(x.created_at)}</td>
                <td>{when(x.last_seen)}</td>
                <td className="text-right">
                  {!x.mine && confirmed && (
                    <form action={endOneSessionAction}>
                      <input type="hidden" name="session" value={x.id} />
                      <button type="submit" className="adm-btn adm-btn-danger px-3 py-1.5 text-xs" data-tip="Сотрудник выйдет из админки на этом устройстве" data-tip-end="">Завершить</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!confirmed && <p className="adm-hint px-3 pb-2">Чтобы завершать чужие входы, подтвердите пароль на странице «Сотрудники».</p>}
      </section>
      <section className="adm-card overflow-x-auto p-2 sm:p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-3 pt-2">
          <h2 className="adm-h2">Действия</h2>
          {staff && <Link href="/admin/log/" className="text-sm font-bold text-brand-500 underline">Показать всех</Link>}
        </div>
        {rows.length === 0 ? (
          <p className="px-3 py-4 text-sm text-slate-600">Записей пока нет.</p>
        ) : (
          <table className="adm-table mt-2 min-w-[760px]">
            <thead><tr><th>Когда</th><th>Кто</th><th>Что сделал</th><th>Подробно</th><th>IP</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{when(r.at)}</td>
                  <td>{r.staff_id ? <Link href={`/admin/log/?staff=${r.staff_id}`} className="font-bold text-ink hover:underline">{r.name ?? r.who}</Link> : <span className="text-slate-500">{r.who}</span>}</td>
                  <td className={ALERT.has(r.action) ? "font-bold text-amber-800" : undefined}>{ACTIONS[r.action] ?? r.action}</td>
                  <td className="max-w-[320px] truncate" title={r.target ?? undefined}>{r.target ?? ""}</td>
                  <td className="font-mono text-xs">{r.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

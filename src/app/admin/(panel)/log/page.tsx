import Link from "next/link";
import { db } from "@/lib/db";
import { IDLE_HOURS, isConfirmed, requireStaff, sessionHash } from "@/lib/admin/auth";
import { endOneSessionAction } from "../../actions";
import PageHead from "@/components/admin/PageHead";
import { device } from "@/lib/admin/device";
import Tabs from "@/components/admin/Tabs";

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
  second_failed: "Неверный второй шаг",
  second_add: "Добавил способ второго шага",
  second_remove: "Убрал способ второго шага",
  second_reset: "Сбросил второй шаг сотрудника",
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
  ai_settings: "Изменил настройки ИИ",
  ai_key_set: "Вставил ключ ИИ",
  ai_key_delete: "Удалил ключ ИИ",
};
/** Groups for the "Что" filter; a single action can be picked too. */
const GROUPS: [string, string, string[]][] = [
  ["security", "Безопасность (важное)", []],
  ["signin", "Входы и выходы", ["login", "login_failed", "logout", "second_failed", "confirm", "confirm_failed", "sessions_end"]],
  ["staff", "Сотрудники и доступы", ["staff_add", "staff_update", "staff_link", "staff_delete", "second_add", "second_remove", "second_reset", "password_change", "invite_accept", "setup", "recover"]],
  ["objects", "Объекты", ["object_create", "object_update", "object_delete", "objects_import"]],
  ["articles", "Статьи", ["article_create", "article_update", "article_delete", "blog_import"]],
  ["seo", "SEO и редиректы", ["seo_save", "seo_delete", "redirect_save", "redirect_delete"]],
  ["leads", "Заявки", ["lead_status"]],
  ["settings", "Настройки", ["ai_settings", "ai_key_set", "ai_key_delete"]],
];
const PER_PAGE = 50;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const ALERT = new Set(["login_failed", "confirm_failed", "second_failed", "second_reset", "recover", "staff_add", "staff_delete", "staff_link", "sessions_end", "ai_key_set", "ai_key_delete"]);

const when = (d: Date) =>
  new Date(d).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });


type Session = { id: string; name: string; email: string; ip: string | null; agent: string | null; created_at: Date; last_seen: Date; mine: boolean };
type Entry = { id: string; at: Date; who: string; name: string | null; staff_id: number | null; action: string; target: string | null; ip: string | null };

/** For owners: who is signed in now, and what was done in the admin (kept for a year). */
export default async function Log({ searchParams }: { searchParams: Promise<{ staff?: string; action?: string; from?: string; to?: string; page?: string; tab?: string }> }) {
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
      <PageHead title="Журнал" sub="Кто сейчас в админке, кто входил и что менял. Время стамбульское; записи хранятся год." />
      <Tabs label="Журнал" items={[{ href: "/admin/log/", label: "Действия", active: tab === "log" }, { href: "/admin/log/?tab=now", label: "Сейчас в админке", count: sessions.length, active: tab === "now" }]} />
      {tab === "now" ? (
        <section className="adm-card overflow-x-auto p-2 sm:p-3">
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
      ) : (
      <>
      <form className="adm-card mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_auto_auto_auto] lg:items-end">
        <label>
          <span className="adm-label">Кто</span>
          <select name="staff" defaultValue={staff ?? ""} className="adm-input">
            <option value="">Все сотрудники</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label>
          <span className="adm-label">Что</span>
          <select name="action" defaultValue={sp.action ?? ""} className="adm-input">
            <option value="">Все действия</option>
            {GROUPS.map(([g, label, list]) => (
              <optgroup key={g} label={label}>
                <option value={`g:${g}`}>{label}: всё</option>
                {list.map((a) => <option key={a} value={a}>{ACTIONS[a]}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          <span className="adm-label">С</span>
          <input type="date" name="from" defaultValue={from ?? ""} className="adm-input" />
        </label>
        <label>
          <span className="adm-label">По</span>
          <input type="date" name="to" defaultValue={to ?? ""} className="adm-input" />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="adm-btn adm-btn-primary">Показать</button>
          {filtered && <Link href="/admin/log/" className="adm-btn adm-btn-ghost">Сбросить</Link>}
        </div>
      </form>
      <section className="adm-card overflow-x-auto p-2 sm:p-3">
        <p className="px-3 pt-2 text-sm text-slate-600">{filtered ? "Найдено" : "Всего записей"}: <b className="tabular-nums text-ink">{n}</b>{pages > 1 ? `, страница ${page} из ${pages}` : ""}</p>
        {rows.length === 0 ? (
          <p className="px-3 py-4 text-sm text-slate-600">{filtered ? "По этим условиям записей нет." : "Записей пока нет."}</p>
        ) : (
          <table className="adm-table mt-2 min-w-[760px]">
            <thead><tr><th>Когда</th><th>Кто</th><th>Что сделал</th><th>Подробно</th><th>IP</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{when(r.at)}</td>
                  <td>{r.staff_id ? <Link href={`/admin/log/?staff=${r.staff_id}`} className="font-bold text-ink hover:underline" data-tip="Показать только этого сотрудника">{r.name ?? r.who}</Link> : <span className="text-slate-500">{r.who}</span>}</td>
                  <td className={ALERT.has(r.action) ? "font-bold text-amber-800" : undefined}>{ACTIONS[r.action] ?? r.action}</td>
                  <td className="max-w-[320px] truncate" title={r.target ?? undefined}>{r.target ?? ""}</td>
                  <td className="font-mono text-xs">{r.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {pages > 1 && (
          <nav aria-label="Страницы журнала" className="flex items-center justify-between gap-3 px-3 pb-2 pt-3 text-sm font-bold">
            {page > 1 ? <Link href={at(page - 1)} className="text-brand-500 hover:underline">← Новее</Link> : <span />}
            {page < pages ? <Link href={at(page + 1)} className="text-brand-500 hover:underline">Старее →</Link> : <span />}
          </nav>
        )}
      </section>
      </>
      )}
    </>
  );
}

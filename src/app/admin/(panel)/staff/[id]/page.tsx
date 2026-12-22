import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { IDLE_HOURS, PASSWORD_MIN, isConfirmed, requireStaff, type Staff } from "@/lib/admin/auth";
import { deleteStaffAction, endSessionsAction, inviteStaffAction, updateStaffAction } from "../../../actions";
import { resetSecondStepAction } from "../../../second-actions";
import { factors } from "@/lib/admin/second-factor";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import RoleField from "@/components/admin/RoleField";
import ConfirmCard from "@/components/admin/ConfirmCard";

export const metadata = { title: "Сотрудник" };

export default async function EditStaff({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff("owner");
  const id = Number((await params).id);
  const sql = await db();
  const [s] = Number.isInteger(id) ? await sql<Staff[]>`select id, email, name, role from staff where id = ${id}` : [];
  if (!s) notFound();
  const self = s.id === me.id;
  const [{ n, seen }] = await sql<{ n: number; seen: Date | null }[]>`
    select count(*)::int as n, max(last_seen) as seen from sessions where staff_id = ${s.id} and expires_at > now() and last_seen > now() - make_interval(hours => ${IDLE_HOURS})`;
  const back = { href: "/admin/staff/", label: "Все сотрудники" };
  const f = await factors(s.id);
  const methods = [f.passkeys.length && `ключей входа: ${f.passkeys.length}`, f.totp && "приложение-аутентификатор"].filter(Boolean).join(", ");
  if (!(await isConfirmed())) {
    return (
      <>
        <PageHead title={s.name} sub={self ? "Это вы." : s.email} back={back} />
        <ConfirmCard email={me.email} />
      </>
    );
  }
  return (
    <>
      <PageHead title={s.name} sub={self ? "Это вы." : undefined} back={back} />
      <section className="adm-card mb-6 max-w-3xl">
        <ActionForm key={`${s.email}-${s.role}`} action={updateStaffAction} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={s.id} />
          <label><span className="adm-label">Имя</span><input name="name" required defaultValue={s.name} className="adm-input" /></label>
          <label><span className="adm-label">E-mail (логин)</span><input name="email" type="email" required defaultValue={s.email} autoComplete="off" className="adm-input" /></label>
          <RoleField value={s.role} disabled={self} note={self ? "Свою роль поменять нельзя, это может сделать другой владелец: так в админке всегда остаётся владелец." : undefined} />
          {!self && (
            <label className="sm:col-span-2">
              <span className="adm-label">Новый пароль</span>
              <input name="password" type="text" minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input max-w-sm font-mono" />
              <span className="adm-hint">Оставьте пустым, чтобы не менять. Не короче {PASSWORD_MIN} символов; после смены сотруднику нужно войти заново.</span>
            </label>
          )}
          <div className="sm:col-span-2"><Submit>Сохранить</Submit></div>
        </ActionForm>
      </section>
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">Ссылка для входа</h2>
          <p className="mt-1 text-sm text-slate-600">Если сотрудник ещё не вошёл или забыл пароль: админка даст новую ссылку, по ней он сам задаст пароль. Ссылка работает 7 дней и один раз, прежняя перестаёт работать.</p>
          <ActionForm action={inviteStaffAction} className="mt-4">
            <input type="hidden" name="id" value={s.id} />
            <Submit busy="Готовлю…">Получить ссылку</Submit>
          </ActionForm>
        </section>
      )}
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">Входы в админку</h2>
          <p className="mt-1 text-sm text-slate-600">
            {n ? `Сейчас открыто входов: ${n}, последнее действие ${seen ? new Date(seen).toLocaleString("ru-RU", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }) : "—"} (время Стамбула).` : "Сейчас сотрудник нигде не вошёл."}{" "}
            Если телефон или ноутбук сотрудника потерян или пароль мог утечь, завершите все входы и пришлите новую ссылку.
          </p>
          {n > 0 && (
            <ActionForm action={endSessionsAction} className="mt-4">
              <input type="hidden" name="id" value={s.id} />
              <Submit busy="Завершаю…">Завершить все входы</Submit>
            </ActionForm>
          )}
        </section>
      )}
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">Второй шаг входа</h2>
          <p className="mt-1 text-sm text-slate-600">{methods ? `Настроено: ${methods}.` : "Ещё не настроен: сотрудник настроит его при следующем входе."}</p>
          {methods && (
            <form action={resetSecondStepAction} className="mt-4">
              <input type="hidden" name="id" value={s.id} />
              <p className="mb-3 text-sm text-slate-600">Если сотрудник потерял телефон или ноутбук: сбросьте второй шаг, и при следующем входе он настроит его заново. Все его входы завершатся.</p>
              <ConfirmButton message={`Сбросить второй шаг для ${s.name}? Все его входы завершатся.`} className="adm-btn adm-btn-ghost">Сбросить второй шаг</ConfirmButton>
            </form>
          )}
        </section>
      )}
      {!self && (
        <form action={deleteStaffAction} className="border-t border-brand-500/10 pt-6">
          <input type="hidden" name="id" value={s.id} />
          <ConfirmButton message={`Закрыть доступ для ${s.name}? Войти в админку с этим e-mail больше не получится.`}>Закрыть доступ</ConfirmButton>
        </form>
      )}
    </>
  );
}

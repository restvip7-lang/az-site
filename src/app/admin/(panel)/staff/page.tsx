import { db } from "@/lib/db";
import Link from "next/link";
import { NO_PASSWORD, PASSWORD_MIN, isConfirmed, requireStaff, roleName, sessionHash, type Staff } from "@/lib/admin/auth";
import { factors, holderOf } from "@/lib/admin/second-factor";
import { removePasskeyAction, removeTotpAction } from "../../second-actions";
import { PasskeyRegister } from "@/components/admin/Passkey";
import TotpSetup from "@/components/admin/TotpSetup";
import { addStaffAction, changePasswordAction, deleteStaffAction, endSessionsAction } from "../../actions";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import RoleField from "@/components/admin/RoleField";
import ConfirmCard from "@/components/admin/ConfirmCard";

export const metadata = { title: "Сотрудники" };

export default async function StaffPage() {
  const me = await requireStaff();
  const owner = me.role === "owner";
  const fresh = await isConfirmed();
  const confirmed = owner && fresh;
  const mine = await factors(me.id);
  const holder = await holderOf(await sessionHash());
  const sql = await db();
  const rows = owner ? await sql<(Staff & { pending: boolean; link_live: boolean; second: boolean })[]>`
    select id, email, name, role, password_hash = ${NO_PASSWORD} as pending, coalesce(invite_expires > now(), false) as link_live,
      (totp_secret is not null or exists (select 1 from passkeys k where k.staff_id = staff.id)) as second
    from staff order by id` : [];
  return (
    <>
      <PageHead title={owner ? "Сотрудники" : "Мой пароль"} sub={owner ? "Кто может входить в админку и что может в ней делать." : undefined} />
      {owner && (
        <>
          <div className="adm-card mb-6 overflow-x-auto p-2 sm:p-3">
            <table className="adm-table min-w-[560px]">
              <thead><tr><th>Имя</th><th>E-mail</th><th>Роль</th><th /></tr></thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td className="font-bold text-ink">{s.name}{s.id === me.id && <span className="ml-2 text-xs font-normal text-slate-400">это вы</span>}</td>
                    <td>{s.email}</td>
                    <td>
                      {roleName(s.role)}
                      {s.pending && <span className="block text-xs text-amber-700">{s.link_live ? "ещё не задал пароль по ссылке" : "ссылка истекла: пришлите новую"}</span>}
                      {!s.pending && !s.second && <span className="block text-xs text-amber-700">второй шаг ещё не настроен</span>}
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/staff/${s.id}/`} className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">Изменить</Link>
                        {confirmed && s.id !== me.id && (
                          <form action={deleteStaffAction}>
                            <input type="hidden" name="id" value={s.id} />
                            <ConfirmButton message={`Закрыть доступ для ${s.name}?`} className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">Закрыть доступ</ConfirmButton>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!confirmed && <ConfirmCard email={me.email} />}
          {confirmed && <section className="adm-card mb-6 max-w-3xl">
            <h2 className="adm-h2">Добавить сотрудника</h2>
            <ActionForm action={addStaffAction} resetOnOk className="mt-4 grid gap-4 sm:grid-cols-2">
              <label><span className="adm-label">Имя</span><input name="name" required className="adm-input" /></label>
              <label><span className="adm-label">E-mail (логин)</span><input name="email" type="email" required autoComplete="off" className="adm-input" /></label>
              <label className="sm:col-span-2"><span className="adm-label">Пароль (можно не заполнять)</span><input name="password" type="text" minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input max-w-sm font-mono" /><span className="adm-hint">Оставьте пустым, и админка даст ссылку: сотрудник откроет её и сам задаст пароль. Так пароль не передаётся через вас. Если задаёте сами, не короче {PASSWORD_MIN} символов.</span></label>
              <RoleField value="manager" />
              <div className="sm:col-span-2"><Submit>Добавить</Submit></div>
            </ActionForm>
          </section>}
        </>
      )}
      <section className="adm-card max-w-xl">
        <h2 className="adm-h2">Сменить свой пароль</h2>
        <ActionForm action={changePasswordAction} className="mt-4 space-y-4">
          <input type="text" name="username" value={me.email} autoComplete="username" readOnly hidden />
          <label className="block"><span className="adm-label">Текущий пароль</span><input name="current" type="password" required autoComplete="current-password" className="adm-input" /></label>
          <label className="block"><span className="adm-label">Новый пароль</span><input name="password" type="password" required minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input" /></label>
          <Submit>Сменить пароль</Submit>
        </ActionForm>
      </section>
      <section className="adm-card mt-6 max-w-3xl">
        <h2 className="adm-h2">Второй шаг входа</h2>
        <p className="mt-1 text-sm text-slate-600">После пароля админка просит код из приложения или ключ входа. Можно держать оба способа: если один недоступен, войдёте вторым.</p>
        {!fresh ? (
          owner ? <p className="adm-hint mt-3">Чтобы менять способы, подтвердите пароль вверху страницы.</p> : <div className="mt-4"><ConfirmCard email={me.email} /></div>
        ) : (
          <>
            <h3 className="mt-5 text-sm font-black text-ink">Ключи входа</h3>
            {mine.passkeys.length ? (
              <ul className="mt-2 divide-y divide-slate-100">
                {mine.passkeys.map((k) => (
                  <li key={k.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span><span className="font-bold text-ink">{k.name ?? "Ключ"}</span> <span className="text-slate-500">· добавлен {new Date(k.created_at).toLocaleDateString("ru-RU", { timeZone: "Europe/Istanbul" })}{k.last_used ? `, последний вход ${new Date(k.last_used).toLocaleDateString("ru-RU", { timeZone: "Europe/Istanbul" })}` : ""}</span></span>
                    <ActionForm action={removePasskeyAction}>
                      <input type="hidden" name="key" value={k.id} />
                      <Submit busy="…" className="adm-btn-ghost px-3 py-1.5 text-xs">Удалить</Submit>
                    </ActionForm>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-1 text-sm text-slate-500">Пока нет.</p>}
            <div className="mt-3"><PasskeyRegister label="Добавить ключ на этом устройстве" ghost /></div>
            <h3 className="mt-6 text-sm font-black text-ink">Приложение-аутентификатор</h3>
            {mine.totp ? (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span className="font-bold text-emerald-700">Подключено</span>
                <ActionForm action={removeTotpAction}><Submit busy="…" className="adm-btn-ghost px-3 py-1.5 text-xs">Отключить</Submit></ActionForm>
              </div>
            ) : (
              holder && <div className="mt-3"><TotpSetup holder={holder} email={me.email} /></div>
            )}
          </>
        )}
      </section>
      <section className="adm-card mt-6 max-w-xl">
        <h2 className="adm-h2">Входы на других устройствах</h2>
        <p className="mt-1 text-sm text-slate-600">Если входили с чужого компьютера или потеряли телефон, завершите все входы, кроме этого. Без действий вход и так заканчивается через 3 дня, а самое долгое держится неделю.</p>
        <ActionForm action={endSessionsAction} className="mt-4">
          <Submit busy="Завершаю…">Выйти на всех других устройствах</Submit>
        </ActionForm>
      </section>
    </>
  );
}

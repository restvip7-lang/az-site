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
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Сотрудник") };
}

export default async function EditStaff({ params }: { params: Promise<{ id: string }> }) {
  const t = await adminT();
  const fmt = await adminFmt();
  const me = await requireStaff("owner");
  const id = Number((await params).id);
  const sql = await db();
  const [s] = Number.isInteger(id) ? await sql<Staff[]>`select id, email, name, role from staff where id = ${id}` : [];
  if (!s) notFound();
  const self = s.id === me.id;
  const [{ n, seen }] = await sql<{ n: number; seen: Date | null }[]>`
    select count(*)::int as n, max(last_seen) as seen from sessions where staff_id = ${s.id} and expires_at > now() and last_seen > now() - make_interval(hours => ${IDLE_HOURS})`;
  const back = { href: "/admin/staff/", label: t("Все сотрудники") };
  const f = await factors(s.id);
  const methods = [f.passkeys.length && t("ключей входа: {0}", [f.passkeys.length]), f.totp && t("приложение-аутентификатор")].filter(Boolean).join(", ");
  if (!(await isConfirmed())) {
    return (
      <>
        <PageHead title={s.name} sub={self ? t("Это вы.") : s.email} back={back} />
        <ConfirmCard email={me.email} />
      </>
    );
  }
  return (
    <>
      <PageHead title={s.name} sub={self ? t("Это вы.") : undefined} back={back} />
      <section className="adm-card mb-6 max-w-3xl">
        <ActionForm key={`${s.email}-${s.role}`} action={updateStaffAction} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={s.id} />
          <label><span className="adm-label">{t("Имя")}</span><input name="name" required defaultValue={s.name} className="adm-input" /></label>
          <label><span className="adm-label">{t("E-mail (логин)")}</span><input name="email" type="email" required defaultValue={s.email} autoComplete="off" className="adm-input" /></label>
          <RoleField value={s.role} disabled={self} note={self ? t("Свою роль поменять нельзя, это может сделать другой владелец: так в админке всегда остаётся владелец.") : undefined} />
          {!self && (
            <label className="sm:col-span-2">
              <span className="adm-label">{t("Новый пароль")}</span>
              <input name="password" type="text" minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input max-w-sm font-mono" />
              <span className="adm-hint">{t("Оставьте пустым, чтобы не менять. Не короче")}{" "}{PASSWORD_MIN}{" "}{t("символов; после смены сотруднику нужно войти заново.")}</span>
            </label>
          )}
          <div className="sm:col-span-2"><Submit>{t("Сохранить")}</Submit></div>
        </ActionForm>
      </section>
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">{t("Ссылка для входа")}</h2>
          <p className="mt-1 text-sm text-slate-600">{t("Если сотрудник ещё не вошёл или забыл пароль: админка даст новую ссылку, по ней он сам задаст пароль. Ссылка работает 7 дней и один раз, прежняя перестаёт работать.")}</p>
          <ActionForm action={inviteStaffAction} className="mt-4">
            <input type="hidden" name="id" value={s.id} />
            <Submit busy={t("Готовлю…")}>{t("Получить ссылку")}</Submit>
          </ActionForm>
        </section>
      )}
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">{t("Входы в админку")}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {n ? t("Сейчас открыто входов: {0}, последнее действие {1} (время Стамбула).", [n, seen ? fmt.short(seen) : "—"]) : t("Сейчас сотрудник нигде не вошёл.")}{" "}{t("Если телефон или ноутбук сотрудника потерян или пароль мог утечь, завершите все входы и пришлите новую ссылку.")}</p>
          {n > 0 && (
            <ActionForm action={endSessionsAction} className="mt-4">
              <input type="hidden" name="id" value={s.id} />
              <Submit busy={t("Завершаю…")}>{t("Завершить все входы")}</Submit>
            </ActionForm>
          )}
        </section>
      )}
      {!self && (
        <section className="adm-card mb-6 max-w-3xl">
          <h2 className="adm-h2">{t("Второй шаг входа")}</h2>
          <p className="mt-1 text-sm text-slate-600">{methods ? t("Настроено: {0}.", [methods]) : t("Ещё не настроен: сотрудник настроит его при следующем входе.")}</p>
          {methods && (
            <form action={resetSecondStepAction} className="mt-4">
              <input type="hidden" name="id" value={s.id} />
              <p className="mb-3 text-sm text-slate-600">{t("Если сотрудник потерял телефон или ноутбук: сбросьте второй шаг, и при следующем входе он настроит его заново. Все его входы завершатся.")}</p>
              <ConfirmButton message={t("Сбросить второй шаг для {0}? Все его входы завершатся.", [s.name])} className="adm-btn adm-btn-ghost">{t("Сбросить второй шаг")}</ConfirmButton>
            </form>
          )}
        </section>
      )}
      {!self && (
        <form action={deleteStaffAction} className="border-t border-brand-500/10 pt-6">
          <input type="hidden" name="id" value={s.id} />
          <ConfirmButton message={t("Закрыть доступ для {0}? Войти в админку с этим e-mail больше не получится.", [s.name])}>{t("Закрыть доступ")}</ConfirmButton>
        </form>
      )}
    </>
  );
}

import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { PASSWORD_MIN, recoveryOn } from "@/lib/admin/auth";
import { recoverAction } from "../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Восстановить вход владельца"), robots: { index: false, follow: false } };
}

/** For the owner who cannot sign in: a code from the hosting settings proves the right to the admin. */
export default async function Recover() {
  const t = await adminT();
  if (!hasDb()) redirect("/admin/login/");
  const on = recoveryOn();
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Восстановить вход владельца")}</h1>
      <p className="mt-2 text-sm text-slate-600">{t("Код восстановления задаёт тот, у кого есть доступ к хостингу сайта: переменная")}{" "}<code className="font-mono">ADMIN_RECOVERY_CODE</code>{" "}{t("в настройках сервера, не короче 16 символов. После неё сайт нужно перезапустить.")}{on ? t(" Код задан.") : t(" Сейчас код не задан, подойдёт только код первого входа.")}
      </p>
      <ActionForm action={recoverAction} className="mt-5 space-y-4">
        <label className="block">
          <span className="adm-label">{t("Код восстановления")}</span>
          <input name="code" type="password" required autoComplete="off" spellCheck={false} className="adm-input font-mono" />
        </label>
        <label className="block">
          <span className="adm-label">{t("E-mail (логин)")}</span>
          <input name="email" type="email" required autoComplete="username" className="adm-input" />
          <span className="adm-hint">{t("Этот e-mail станет владельцем. Если его ещё нет в админке, он будет добавлен.")}</span>
        </label>
        <label className="block">
          <span className="adm-label">{t("Имя (для нового аккаунта)")}</span>
          <input name="name" autoComplete="name" className="adm-input" />
        </label>
        <label className="block">
          <span className="adm-label">{t("Новый пароль")}</span>
          <input name="password" type="password" required minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input" />
          <span className="adm-hint">{t("Не короче")}{" "}{PASSWORD_MIN}{" "}{t("символов.")}</span>
        </label>
        <label className="block">
          <span className="adm-label">{t("Пароль ещё раз")}</span>
          <input name="password2" type="password" required minLength={PASSWORD_MIN} autoComplete="new-password" className="adm-input" />
        </label>
        <Submit busy={t("Сохраняю…")} className="w-full">{t("Сохранить пароль и войти")}</Submit>
      </ActionForm>
      <p className="adm-hint mt-4">{t("После входа удалите переменную ADMIN_RECOVERY_CODE из настроек сервера, чтобы код больше не работал.")}</p>
    </div>
  );
}

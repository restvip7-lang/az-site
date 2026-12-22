import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { currentStaff, staffCount } from "@/lib/admin/auth";
import { loginAction } from "../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Вход") };
}

export default async function Login() {
  const t = await adminT();
  if (!hasDb()) {
    return (
      <div className="adm-card">
        <h1 className="text-2xl font-black text-ink">{t("База данных не подключена")}</h1>
        <p className="mt-2 text-slate-600">{t("Подключите базу в настройках проекта на Vercel (раздел Storage), затем обновите страницу.")}</p>
      </div>
    );
  }
  if ((await staffCount()) === 0) redirect("/admin/setup/");
  if (await currentStaff()) redirect("/admin/");
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Вход для сотрудников")}</h1>
      <ActionForm action={loginAction} className="mt-5 space-y-4">
        <label className="block">
          <span className="adm-label">E-mail</span>
          <input name="email" type="email" autoComplete="username" required className="adm-input" />
        </label>
        <label className="block">
          <span className="adm-label">{t("Пароль")}</span>
          <input name="password" type="password" autoComplete="current-password" required className="adm-input" />
        </label>
        <Submit busy={t("Вхожу…")} className="w-full">{t("Войти")}</Submit>
      </ActionForm>
      <p className="adm-hint mt-4">{t("Забыли пароль? Попросите владельца админки прислать ссылку для входа. Владелец восстанавливает вход")}{" "}
        <Link href="/admin/recover/" className="font-bold text-brand underline">{t("по коду с хостинга")}</Link>.
      </p>
    </div>
  );
}

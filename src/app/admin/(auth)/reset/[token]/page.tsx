import Link from "next/link";
import { hasDb } from "@/lib/db";
import { PASSWORD_MIN } from "@/lib/admin/auth";
import { resetFor } from "@/lib/admin/reset";
import { resetPasswordAction } from "../../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Новый пароль"), referrer: "no-referrer" };
}

/** The link from the letter. Opening it changes nothing (mail programs open links by themselves), only the form does. */
export default async function Reset({ params }: { params: Promise<{ token: string }> }) {
  const t = await adminT();
  const { token } = await params;
  const who = hasDb() ? await resetFor(token) : null;
  if (!who) {
    return (
      <div className="adm-card">
        <h1 className="text-2xl font-black tracking-tight text-ink">{t("Ссылка не работает")}</h1>
        <p className="mt-2 text-slate-600">{t("Ссылка устарела или уже использована. Запросите новую.")}</p>
        <Link href="/admin/forgot/" className="adm-btn adm-btn-primary mt-5 w-full">{t("Прислать новую ссылку")}</Link>
      </div>
    );
  }
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Новый пароль")}</h1>
      <p className="mt-2 text-slate-600">{t("Придумайте новый пароль. После сохранения все прежние входы завершатся, и останется подтвердить вход вторым шагом.")}</p>
      <ActionForm action={resetPasswordAction} className="mt-5 space-y-4">
        <input type="hidden" name="token" value={token} />
        <label className="block">
          <span className="adm-label">E-mail</span>
          <input name="username" type="email" autoComplete="username" value={who.email} readOnly className="adm-input bg-slate-50" />
        </label>
        <label className="block">
          <span className="adm-label">{t("Новый пароль")}</span>
          <input name="password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className="adm-input" />
          <span className="adm-hint">{t("Не короче")}{" "}{PASSWORD_MIN}{" "}{t("символов.")}</span>
        </label>
        <label className="block">
          <span className="adm-label">{t("Пароль ещё раз")}</span>
          <input name="password2" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className="adm-input" />
        </label>
        <Submit busy={t("Сохраняю…")} className="w-full">{t("Сохранить пароль")}</Submit>
      </ActionForm>
    </div>
  );
}

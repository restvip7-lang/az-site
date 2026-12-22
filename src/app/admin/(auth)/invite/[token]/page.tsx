import { hasDb } from "@/lib/db";
import { PASSWORD_MIN, invitee } from "@/lib/admin/auth";
import { acceptInviteAction } from "../../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Вход по приглашению"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** A one-time link from the owner: the new staff member sets a password and is signed in. */
export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const t = await adminT();
  const { token } = await params;
  const who = hasDb() ? await invitee(token) : null;
  if (!who) {
    return (
      <div className="adm-card">
        <h1 className="text-2xl font-black tracking-tight text-ink">{t("Ссылка не работает")}</h1>
        <p className="mt-2 text-slate-600">{t("Она устарела или уже использована. Попросите владельца админки прислать новую ссылку.")}</p>
      </div>
    );
  }
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Здравствуйте,")}{" "}{who.name.split(" ")[0]}</h1>
      <p className="mt-2 text-slate-600">{t("Придумайте пароль для входа в админку сайта AZPO. Логин — ваш e-mail.")}</p>
      <ActionForm action={acceptInviteAction} className="mt-5 space-y-4">
        <input type="hidden" name="token" value={token} />
        <label className="block">
          <span className="adm-label">E-mail</span>
          <input name="username" type="email" autoComplete="username" value={who.email} readOnly className="adm-input bg-slate-50" />
        </label>
        <label className="block">
          <span className="adm-label">{t("Пароль")}</span>
          <input name="password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className="adm-input" />
          <span className="adm-hint">{t("Не короче")}{" "}{PASSWORD_MIN}{" "}{t("символов.")}</span>
        </label>
        <label className="block">
          <span className="adm-label">{t("Пароль ещё раз")}</span>
          <input name="password2" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} className="adm-input" />
        </label>
        <Submit busy={t("Сохраняю…")} className="w-full">{t("Сохранить пароль и войти")}</Submit>
      </ActionForm>
    </div>
  );
}

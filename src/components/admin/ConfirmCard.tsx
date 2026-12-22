import { confirmAction } from "@/app/admin/actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

/** Shown instead of staff forms until the owner enters the password again (valid for 15 minutes on this device). */
export default async function ConfirmCard({ email, text }: { email: string; text?: string }) {
  const t = await adminT();
  text ??= t("Менять сотрудников и их доступы можно после ввода пароля.");
  return (
    <section className="adm-card mb-6 max-w-xl border border-amber-200">
      <h2 className="adm-h2">{t("Подтвердите, что это вы")}</h2>
      <p className="mt-1 text-sm text-slate-600">{text}{" "}{t("Подтверждения хватает на 15 минут на этом устройстве.")}</p>
      <ActionForm action={confirmAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <input type="text" name="username" value={email} autoComplete="username" readOnly hidden />
        <label className="block">
          <span className="adm-label">{t("Ваш пароль")}</span>
          <input name="password" type="password" required autoComplete="current-password" className="adm-input" />
        </label>
        <Submit busy={t("Проверяю…")}>{t("Подтвердить")}</Submit>
      </ActionForm>
    </section>
  );
}

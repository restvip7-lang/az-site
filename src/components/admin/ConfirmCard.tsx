import { confirmAction } from "@/app/admin/actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";

/** Shown instead of staff forms until the owner enters the password again (valid for 15 minutes on this device). */
export default function ConfirmCard({ email, text = "Менять сотрудников и их доступы можно после ввода пароля." }: { email: string; text?: string }) {
  return (
    <section className="adm-card mb-6 max-w-xl border border-amber-200">
      <h2 className="adm-h2">Подтвердите, что это вы</h2>
      <p className="mt-1 text-sm text-slate-600">{text} Подтверждения хватает на 15 минут на этом устройстве.</p>
      <ActionForm action={confirmAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <input type="text" name="username" value={email} autoComplete="username" readOnly hidden />
        <label className="block">
          <span className="adm-label">Ваш пароль</span>
          <input name="password" type="password" required autoComplete="current-password" className="adm-input" />
        </label>
        <Submit busy="Проверяю…">Подтвердить</Submit>
      </ActionForm>
    </section>
  );
}

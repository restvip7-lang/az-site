import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { factors, holderOf, pending } from "@/lib/admin/second-factor";
import { totpLoginAction } from "../../../second-actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { PasskeyLogin, PasskeyRegister } from "@/components/admin/Passkey";
import TotpSetup from "@/components/admin/TotpSetup";
import CodeField from "@/components/admin/CodeField";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Второй шаг входа"), robots: { index: false, follow: false } };
}

/** After the password: a code from the app or a passkey; on the first sign-in, setting one of them up. */
export default async function Second() {
  const t = await adminT();
  if (!hasDb()) redirect("/admin/login/");
  const p = await pending();
  if (!p) redirect("/admin/login/");
  const f = await factors(p.staff_id);
  const first = p.name.split(" ")[0];
  const other = <p className="adm-hint mt-5"><Link href="/admin/login/" className="underline">{t("Войти под другим e-mail")}</Link></p>;

  if (f.totp || f.passkeys.length) {
    return (
      <div className="adm-card">
        <h1 className="text-2xl font-black tracking-tight text-ink">{t("Подтвердите вход")}</h1>
        <p className="mt-2 text-slate-600">{first}{t(", пароль верный. Остался второй шаг.")}</p>
        {f.passkeys.length > 0 && <div className="mt-5"><PasskeyLogin /></div>}
        {f.passkeys.length > 0 && f.totp && <p className="my-4 text-center text-xs font-bold uppercase tracking-wider text-slate-400">{t("или")}</p>}
        {f.totp && (
          <ActionForm action={totpLoginAction} className={f.passkeys.length ? "space-y-4" : "mt-5 space-y-4"}>
            <label className="block">
              <span className="adm-label">{t("Код из приложения")}</span>
              <CodeField autoFocus />
              <span className="adm-hint">{t("6 цифр из Google Authenticator или Яндекс Ключа.")}</span>
            </label>
            <Submit busy={t("Проверяю…")} className="w-full">{t("Войти")}</Submit>
          </ActionForm>
        )}
        <p className="adm-hint mt-5">{t("Нет доступа к телефону или ключу? Попросите владельца админки сбросить второй шаг.")}</p>
        {other}
      </div>
    );
  }

  const holder = await holderOf(null);
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Защитите вход")}</h1>
      <p className="mt-2 text-slate-600">{first}{t(", кроме пароля в админку теперь нужен второй шаг. Выберите удобный способ, настройка займёт минуту. Потом его можно поменять или добавить второй.")}</p>
      <section className="mt-6 border-t border-slate-200 pt-5">
        <h2 className="adm-h2">{t("Ключ входа")}</h2>
        <p className="mt-1 text-sm text-slate-600">{t("Вход по отпечатку, лицу или ПИН-коду Windows Hello. Если на компьютере этого нет, браузер покажет QR-код: отсканируйте его телефоном. Самый надёжный способ: на поддельном сайте ключ не сработает.")}</p>
        <div className="mt-3"><PasskeyRegister /></div>
      </section>
      <section className="mt-6 border-t border-slate-200 pt-5">
        <h2 className="adm-h2">{t("Код из приложения")}</h2>
        <p className="mt-1 mb-3 text-sm text-slate-600">{t("При каждом входе нужно будет ввести 6 цифр из приложения на телефоне.")}</p>
        {holder && <TotpSetup holder={holder} email={p.email} />}
      </section>
      {other}
    </div>
  );
}

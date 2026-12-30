import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDb } from "@/lib/db";
import { PER_HOUR, resetTicket } from "@/lib/admin/reset";
import { RESET_MINUTES } from "@/lib/admin/reset-token";
import { forgotAction } from "../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { adminT } from "@/lib/admin/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Новый пароль") };
}

const link = "text-brand-500 underline underline-offset-4 hover:text-ink";

/** «Забыли пароль?»: a link by e-mail. What it says after sending does not depend on whether the e-mail is known. */
export default async function Forgot({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const t = await adminT();
  if (!hasDb()) redirect("/admin/login/");
  const back = <Link href="/admin/login/" className={link}>{t("Вернуться ко входу")}</Link>;
  if ((await searchParams).sent) {
    return (
      <div className="adm-card">
        <h1 className="text-2xl font-black tracking-tight text-ink">{t("Проверьте почту")}</h1>
        <p className="mt-2 text-slate-600">{t("Если этот e-mail есть в админке, на него придёт письмо со ссылкой. Она работает {0} минут и один раз.", [RESET_MINUTES])}</p>
        <p className="mt-4 text-sm text-slate-600">{t("Письма нет через пару минут? Проверьте папку «Спам» и адрес. За час приходит не больше {0} писем. Если не получилось, напишите владельцу админки.", [PER_HOUR])}</p>
        <p className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm font-bold">
          {back}
          <Link href="/admin/forgot/" className={link}>{t("Отправить ещё раз")}</Link>
        </p>
      </div>
    );
  }
  return (
    <div className="adm-card">
      <h1 className="text-2xl font-black tracking-tight text-ink">{t("Забыли пароль?")}</h1>
      <p className="mt-2 text-slate-600">{t("Укажите e-mail, с которым входите. Пришлём ссылку, по ней вы сами зададите новый пароль.")}</p>
      <ActionForm action={forgotAction} className="mt-5 space-y-4">
        <input type="hidden" name="ticket" value={resetTicket()} />
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <label className="block">
          <span className="adm-label">E-mail</span>
          <input name="email" type="email" autoComplete="username" required className="adm-input" />
        </label>
        <Submit busy={t("Отправляю…")} className="w-full">{t("Прислать ссылку")}</Submit>
      </ActionForm>
      <p className="mt-5 text-center text-sm font-bold">{back}</p>
    </div>
  );
}

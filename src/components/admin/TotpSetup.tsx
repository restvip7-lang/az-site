import { totpSetupAction } from "@/app/admin/second-actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { totpDraft, type Holder } from "@/lib/admin/second-factor";

/** Adding an authenticator app: the QR code, the same key as text, and the first code to confirm it. */
export default async function TotpSetup({ holder, email }: { holder: Holder; email: string }) {
  const { secret, qr } = await totpDraft(holder, email);
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
      {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL made on the server */}
      <img src={qr} alt="QR-код для приложения-аутентификатора" width={176} height={176} className="rounded-xl border border-slate-200 bg-white p-1" />
      <div className="text-sm text-slate-600">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Установите на телефон Google Authenticator или Яндекс Ключ.</li>
          <li>В приложении нажмите «+» и отсканируйте QR-код.</li>
          <li>Введите 6 цифр, которые покажет приложение.</li>
        </ol>
        <p className="mt-2">Не сканируется? Введите ключ вручную: <code className="select-all break-all font-mono text-xs text-ink">{secret.match(/.{1,4}/g)?.join(" ")}</code></p>
        <ActionForm action={totpSetupAction} className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block">
            <span className="adm-label">Код из приложения</span>
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} className="adm-input font-mono tracking-widest" />
          </label>
          <Submit busy="Проверяю…">Подключить</Submit>
        </ActionForm>
      </div>
    </div>
  );
}

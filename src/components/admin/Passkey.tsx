"use client";
// Buttons that talk to the browser's passkeys: sign in with one, or create one on this device.
import { useState } from "react";
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { passkeyLoginAction, passkeyLoginOptionsAction, passkeyRegisterAction, passkeyRegisterOptionsAction } from "@/app/admin/second-actions";

function why(err: unknown) {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError") return "Отменено или время вышло. Попробуйте ещё раз.";
  if (name === "InvalidStateError") return "Ключ с этого устройства уже добавлен.";
  return "Не получилось. Попробуйте ещё раз или выберите код из приложения.";
}

function useRun() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const run = async (work: () => Promise<{ ok?: string; to?: string; error?: string }>) => {
    setBusy(true);
    setError("");
    setOk("");
    try {
      const r = await work();
      if (r.error) setError(r.error);
      else if (r.to) window.location.assign(r.to);
      else if (r.ok) setOk(r.ok);
    } catch (err) {
      setError(why(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, ok, run };
}

function Note({ error, ok }: { error: string; ok: string }) {
  return (
    <div aria-live="polite">
      {error && <p role="alert" className="mt-3 rounded-[14px_4px_14px_4px] bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
      {ok && <p className="mt-3 rounded-[14px_4px_14px_4px] bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{ok}</p>}
    </div>
  );
}

export function PasskeyLogin() {
  const { busy, error, ok, run } = useRun();
  return (
    <div>
      <button type="button" disabled={busy} className="adm-btn adm-btn-primary w-full"
        onClick={() => run(async () => {
          const o = await passkeyLoginOptionsAction();
          if ("error" in o) return o;
          return passkeyLoginAction(await startAuthentication({ optionsJSON: o.options }));
        })}>
        {busy ? "Жду подтверждения…" : "Войти ключом"}
      </button>
      <Note error={error} ok={ok} />
    </div>
  );
}

export function PasskeyRegister({ label = "Создать ключ на этом устройстве", ghost = false }: { label?: string; ghost?: boolean }) {
  const { busy, error, ok, run } = useRun();
  const [supported] = useState(() => typeof window === "undefined" || browserSupportsWebAuthn());
  if (!supported) return <p className="text-sm text-slate-600">Этот браузер не умеет работать с ключами входа. Выберите код из приложения.</p>;
  return (
    <div>
      <button type="button" disabled={busy} className={`adm-btn ${ghost ? "adm-btn-ghost" : "adm-btn-primary"}`}
        onClick={() => run(async () => {
          const o = await passkeyRegisterOptionsAction();
          if ("error" in o) return o;
          return passkeyRegisterAction(await startRegistration({ optionsJSON: o.options }));
        })}>
        {busy ? "Жду подтверждения…" : label}
      </button>
      <Note error={error} ok={ok} />
    </div>
  );
}

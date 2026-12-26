"use client";
import { useT } from "@/lib/admin/i18n/client";

/** A page left open across a deploy calls server actions and chunks that no longer exist: ask for a reload, not a retry. */
const stale = (e: Error) => /was not found on the server|Failed to find Server Action|ChunkLoadError|Loading chunk/i.test(`${e.name} ${e.message}`);

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  if (stale(error)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="adm-card">
          <h1 className="text-2xl font-black text-ink">{t("Сайт обновился")}</h1>
          <p className="mt-2 text-slate-600">{t("Эта страница открыта со старой версии админки. Обновите её, затем повторите действие.")}</p>
          <button type="button" onClick={() => window.location.reload()} className="adm-btn adm-btn-primary mt-5">{t("Обновить страницу")}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="adm-card">
        <h1 className="text-2xl font-black text-ink">{t("Что-то пошло не так")}</h1>
        <p className="mt-2 text-slate-600">{t("Скорее всего, база данных не ответила. Попробуйте ещё раз через минуту.")}</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-slate-400">{t("Код ошибки:")}{" "}{error.digest}</p>}
        <button type="button" onClick={reset} className="adm-btn adm-btn-primary mt-5">{t("Повторить")}</button>
      </div>
    </div>
  );
}

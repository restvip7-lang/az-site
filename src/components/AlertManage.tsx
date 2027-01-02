"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trIn, type More } from "@/lib/lang";
import { routes } from "@/lib/routes";
import { useLang } from "@/lib/use-lang";

export interface MyAlert { token: string; says: string; href: string; total: number; state: "new" | "on" | "off" }

/** The page a letter leads to: opening it confirms the subscription, one press stops it. */
export default function AlertManage({ list, mail }: { list: MyAlert[]; /** The mailbox, partly hidden; null for Telegram. */ mail: string | null }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const [state, setState] = useState(() => Object.fromEntries(list.map((a) => [a.token, a.state])));
  const [busy, setBusy] = useState("");
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState(false);
  const change = async (token: string, action: "confirm" | "stop" | "stop_all") => {
    setBusy(token);
    setError(false);
    try {
      const res = await fetch("/api/alerts/change/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: token, action }) });
      if (!res.ok) throw new Error();
      setState((s) => (action === "stop_all" ? Object.fromEntries(Object.keys(s).map((k) => [k, "off" as const])) : { ...s, [token]: action === "confirm" ? "on" : "off" }));
      return true;
    } catch {
      setError(true);
      return false;
    } finally {
      setBusy("");
    }
  };
  // Confirmed by a script, not by the link itself: the filters of mail services open links but do not run pages.
  const started = useRef(false);
  const first = list[0];
  useEffect(() => {
    if (started.current || first.state !== "new") return;
    started.current = true;
    change(first.token, "confirm").then((ok) => ok && setFresh(true));
  });
  const on = list.filter((a) => state[a.token] === "on").length;
  const top = state[first.token];
  const title = top === "new" ? t("Подтверждаем подписку…", "Confirming the subscription…")
    : fresh && top === "on" ? t("Готово, вы подписаны", "Done, you are subscribed")
      : on ? t("Ваши подписки", "Your subscriptions") : t("Вы отписаны", "You are unsubscribed");
  return (
    <>
      <h1 className="text-balance text-[1.75rem] font-bold leading-tight text-ink sm:text-4xl" aria-live="polite">{title}</h1>
      <p className="mt-3 max-w-2xl text-pretty text-slate-600">
        {on ? t(`Когда появится подходящий объект, напишем ${mail ? `на ${mail}` : "в Telegram"}. Не чаще одного раза в день.`, `When a suitable property appears, we will write to ${mail ?? "you on Telegram"}. Once a day at most.`, { fa: `هر وقت ملک مناسبی پیدا شود، ${mail ? `به ${mail}` : "در تلگرام"} پیام می‌دهیم؛ حداکثر روزی یک بار.`, de: `Sobald eine passende Immobilie erscheint, schreiben wir Ihnen ${mail ? `an ${mail}` : "per Telegram"}. Höchstens einmal am Tag.` })
          : top === "new" ? t("Это займёт пару секунд.", "This takes a couple of seconds.")
            : t(`Новые объекты больше не придут ${mail ? `на ${mail}` : "в Telegram"}.`, `New properties will no longer come to ${mail ?? "Telegram"}.`, { fa: `املاک جدید دیگر ${mail ? `به ${mail}` : "در تلگرام"} ارسال نمی‌شود.`, de: `Neue Immobilien kommen nicht mehr ${mail ? `an ${mail}` : "per Telegram"}.` })}
      </p>
      {error && <p role="alert" className="mt-4 text-alert">{t("Не получилось. Проверьте связь и нажмите ещё раз.", "It didn't work. Check your connection and press again.")}</p>}
      <ul className="mt-8 space-y-3">
        {list.map((a) => {
          const s = state[a.token];
          return (
            <li key={a.token} className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-[24px] bg-white p-5 sm:px-7 sm:py-6">
              <div className="min-w-0 flex-1 basis-64">
                <p className="flex items-center gap-2 text-[13px] font-bold text-slate-600"><i aria-hidden className={`h-2 w-2 rounded-full ${s === "on" ? "bg-permit" : "bg-muted"}`} />{s === "on" ? t("Работает", "Active") : s === "new" ? t("Ждёт подтверждения", "Waiting for confirmation") : t("Остановлена", "Stopped")}</p>
                <p className="mt-1 text-pretty text-lg font-bold leading-snug text-ink">{a.says}</p>
                <Link href={a.href} className="mt-1.5 inline-block text-[15px] font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{a.total ? t(`Смотреть сейчас: ${a.total}`, `See them now: ${a.total}`, { fa: `مشاهدهٔ املاک مناسب: ${a.total}`, de: `Jetzt ansehen: ${a.total}` }) : t("Открыть каталог", "Open the listings")}</Link>
              </div>
              {s === "on"
                ? <button type="button" disabled={!!busy} onClick={() => change(a.token, "stop")} className="btn btn-ghost !py-2.5 text-sm">{t("Отписаться", "Unsubscribe")}</button>
                : <button type="button" disabled={!!busy} onClick={() => change(a.token, "confirm")} className="btn btn-primary !py-2.5 text-sm">{s === "new" ? t("Подтвердить", "Confirm") : t("Включить снова", "Turn on again")}</button>}
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={routes(lang).alerts} className="font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{t("Подписаться на другой запрос", "Subscribe to another search")}</Link>
        {on > 1 && <button type="button" disabled={!!busy} onClick={() => change(first.token, "stop_all")} className="font-bold text-slate-600 underline underline-offset-4">{t("Отписаться от всех", "Unsubscribe from all")}</button>}
      </div>
    </>
  );
}

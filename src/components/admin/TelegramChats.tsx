"use client";
// «Найти чаты»: the chats that wrote to the bot or added it, so nobody has to look up a chat number.
import { useActionState } from "react";
import { addRecipientAction, findChatsAction, type ChatsState } from "@/app/admin/notify-actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { EVENTS } from "@/lib/notify/types";
import { useT } from "@/lib/admin/i18n/client";

export default function TelegramChats() {
  const t = useT();
  const [state, find, pending] = useActionState<ChatsState>(findChatsAction, null);
  return (
    <div className="mt-4">
      <form action={find}>
        <button type="submit" disabled={pending} className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">
          {pending && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />}
          {pending ? t("Ищу…") : t("Найти чаты")}
        </button>
      </form>
      <div aria-live="polite">
        {state?.error && <p role="alert" className="mt-3 rounded-[14px_4px_14px_4px] bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">{t(state.error)}</p>}
        {state?.chats && (
          <ul className="mt-3 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
            {state.chats.map((c) => (
              <li key={c.id} className="p-3">
                {state.known?.includes(c.id) ? (
                  <p className="text-sm"><b>{c.title}</b> <span className="text-slate-500">{t(c.kind)}{t(", уже в списке получателей")}</span></p>
                ) : (
                  <ActionForm action={addRecipientAction} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <input type="hidden" name="channel" value="telegram" />
                    <input type="hidden" name="address" value={c.id} />
                    <input type="hidden" name="label" value={c.title} />
                    <p className="min-w-40 text-sm"><b>{c.title}</b> <span className="text-slate-500">{t(c.kind)}</span></p>
                    <div className="flex flex-wrap gap-1.5">
                      {EVENTS.map((e) => (
                        <label key={e.id} className="adm-chip">
                          <input type="checkbox" name="events" value={e.id} defaultChecked={e.id === "lead"} className="peer sr-only" />
                          <span className="peer-checked:bg-brand-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sky">{t(e.name)}</span>
                        </label>
                      ))}
                    </div>
                    <Submit busy={t("Добавляю…")} className="px-3 py-1.5 text-xs">{t("Добавить")}</Submit>
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

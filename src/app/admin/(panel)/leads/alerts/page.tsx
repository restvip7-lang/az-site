import Link from "next/link";
import { ConfirmButton } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import Tabs from "@/components/admin/Tabs";
import { canChange, requireArea } from "@/lib/admin/auth";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";
import { clientBot } from "@/lib/alert-bot";
import { findFor, whatPath } from "@/lib/alert-query";
import { MAX_FAILS, listAlerts } from "@/lib/alerts";
import { getAllProperties } from "@/lib/api";
import { absUrl } from "@/lib/domains";
import { deleteAlertAction } from "../../../alerts-actions";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Подписки") };
}
export const dynamic = "force-dynamic";

const STATES = [["on", "Работают"], ["new", "Ждут подтверждения"], ["off", "Отписались"]] as const;

export default async function Alerts({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const t = await adminT();
  const { when } = await adminFmt();
  const me = await requireArea("leads");
  const edit = canChange(me, "leads");
  const all = await getAllProperties();
  const rows = (await listAlerts()).map((r) => ({ ...r, state: r.stopped_at ? "off" : r.confirmed_at ? "on" : "new" }));
  const wanted = (await searchParams).state;
  const state = STATES.find(([s]) => s === wanted)?.[0] ?? "on";
  const list = rows.filter((r) => r.state === state);
  return (
    <>
      <PageHead title={t("Подписки на новые объекты")} sub={t("Кто ждёт новые объекты и какие. Письма и сообщения уходят сами: не чаще раза в день, с 9 до 21 по Стамбулу и через два часа после последнего добавленного объекта. Время стамбульское.")} />
      {me.role === "owner" && !(await clientBot()) && (
        <p className="mb-6 max-w-4xl rounded-[14px_4px_14px_4px] bg-white px-4 py-3 text-sm text-slate-600">{t("Сейчас подписаться можно только на почту. Чтобы присылать новые объекты и в Telegram, подключите бота для клиентов.")}{" "}<Link href="/admin/settings/notify/#client-bot" className="font-bold text-brand-500 hover:underline">{t("Подключить")}</Link></p>
      )}
      <Tabs label={t("Подписки")} items={STATES.map(([s, label]) => ({ href: `/admin/leads/alerts/?state=${s}`, label: t(label), count: rows.filter((r) => r.state === s).length, active: s === state }))} />
      {list.length === 0 ? (
        <p className="adm-card text-slate-600">{rows.length ? t("Здесь пусто.") : t("Подписок пока нет. Кнопка «Сообщить о новых» стоит в каталоге и на странице объекта.")}</p>
      ) : (
        <ul className="grid gap-3">
          {list.map((r) => (
            <li key={r.id} className="adm-card flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="min-w-0 flex-1 basis-72">
                <p className="text-xs text-slate-500">№{r.id} · {when(r.created_at)}{r.lang === "en" ? " · EN" : ""}</p>
                <h2 className="mt-1 text-pretty font-black text-ink">{r.says}</h2>
                <p className="mt-1 text-sm">{r.channel === "telegram" ? <span className="text-slate-600">Telegram</span> : <a href={`mailto:${r.address}`} className="break-all text-brand-500 hover:underline">{r.address}</a>}</p>
                {r.fails >= MAX_FAILS && <p className="mt-2 text-sm text-red-700">{t("Письма не доходят, рассылка на этот адрес остановлена.")}</p>}
              </div>
              <div className="text-sm text-slate-600">
                <a href={absUrl(whatPath(r.what, r.lang))} target="_blank" rel="noopener" className="font-bold text-brand-500 hover:underline">{t("Сейчас подходит: {0}", [findFor(all, r.what).length])}</a>
                <p className="mt-1">{t(r.channel === "telegram" ? "Сообщений отправлено: {0}" : "Писем отправлено: {0}", [r.letters])}{r.sent_at ? `, ${t("последнее {0}", [when(r.sent_at)])}` : ""}</p>
              </div>
              {edit && (
                <form action={deleteAlertAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton className="text-xs font-bold text-red-700 hover:underline" message={t("Удалить подписку {0}? Человек больше не получит писем, и запись о его согласии тоже исчезнет.", [r.id])}>{t("Удалить")}</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

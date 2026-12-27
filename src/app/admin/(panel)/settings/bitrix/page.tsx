import Link from "next/link";
import { isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, secretInfo } from "@/lib/admin/secrets";
import { bitrixSettings } from "@/lib/admin/settings";
import { allStages, bitrixOptions } from "@/lib/bitrix/client";
import { crmBacklog } from "@/lib/bitrix/queue";
import { DIRECTIONS, STAGED, guessStages, type Person } from "@/lib/bitrix/types";
import { statusLabel } from "@/lib/lead-status";
import { OFFICES } from "@/lib/offices";
import { deleteWebhookAction, saveBitrixAction, saveWebhookAction } from "../../../bitrix-actions";
import { ActionForm, ConfirmButton, Fold, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import ConfirmCard from "@/components/admin/ConfirmCard";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Битрикс24") };
}
export const dynamic = "force-dynamic";

/** One employee of Bitrix24; a number to type when the webhook may not read their list. */
function PersonField({ name, label, value, people, none, hint }: { name: string; label: string; value: Person | null; people: Person[] | null; none: string; hint: string }) {
  const known = !value || people?.some((p) => p.id === value.id);
  return (
    <label className="block">
      <span className="adm-label">{label}</span>
      {people ? (
        <select name={name} defaultValue={value ? `${value.id}|${people.find((p) => p.id === value.id)?.name ?? value.name}` : ""} className="adm-input">
          <option value="">{none}</option>
          {!known && <option value={`${value!.id}|${value!.name}`}>{value!.name || `№${value!.id}`}</option>}
          {people.map((p) => <option key={p.id} value={`${p.id}|${p.name}`}>{p.name}</option>)}
        </select>
      ) : (
        <input name={name} inputMode="numeric" pattern="\d*" defaultValue={value?.id ?? ""} placeholder={hint} className="adm-input" />
      )}
    </label>
  );
}

/** Owner only: which Bitrix24 gets the site's leads, in which funnels and for whom. */
export default async function BitrixPage() {
  const t = await adminT();
  const { date } = await adminFmt();
  const me = await requireStaff("owner");
  const confirmed = await isConfirmed();
  const s = await bitrixSettings();
  const hook = await secretInfo("bitrix_webhook");
  const hasHook = hook.source === "admin" || hook.source === "env";
  const live = hasHook ? await bitrixOptions() : null;
  const { waiting, error } = await crmBacklog();
  const options = live?.ok ? live.options : null;
  const people = options?.people ?? null;
  const stages = options ? await allStages(s.funnels) : null;
  const personText = { none: t("Кто создал вебхук"), hint: t("Номер сотрудника из адреса его профиля") };

  return (
    <>
      <PageHead title={t("Битрикс24")} sub={t("Каждая заявка с сайта, кроме спама, становится сделкой: с контактом, объектом, страницей и источником. Почта и Telegram приходят как раньше.")} />
      {!canSeal() && (
        <p role="status" className="mb-6 max-w-4xl rounded-[14px_4px_14px_4px] bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{t("На хостинге нет секрета для шифрования токенов. Добавьте переменную ADMIN_SECRET (длинная случайная строка) и пересоберите сайт.")}</p>
      )}
      {!confirmed && <div className="mb-6 max-w-4xl"><ConfirmCard email={me.email} text={t("Менять вебхук и воронки можно после ввода пароля: так никто не перенаправит заявки тайком.")} /></div>}
      {waiting > 0 && (
        <p role="status" className="mb-6 max-w-4xl rounded-[14px_4px_14px_4px] bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <b>{t("Ждут отправки в Битрикс24: {0}.", [waiting])}</b>{" "}{error && t(error)}{" "}
          <Link href="/admin/leads/" className="font-bold underline underline-offset-2">{t("Заявки")}</Link>
        </p>
      )}

      <section className="adm-card mb-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="adm-h2">{t("Подключение")}{s.portal && <span className="ml-2 font-bold text-slate-500">{s.portal}</span>}</h2>
          {hook.source === "broken" ? <span className="adm-badge bg-red-50 text-red-700">{t("Вебхук не читается: вставьте заново")}</span>
            : !hasHook ? <span className="adm-badge bg-amber-50 text-amber-800">{t("Вебхука нет")}</span>
            : options ? <span className="adm-badge bg-emerald-50 text-emerald-800">{t("Работает")}{hook.updatedAt && ` · ${date(hook.updatedAt)}`}</span>
            : <span className="adm-badge bg-red-50 text-red-700">{t("Не отвечает")}</span>}
        </div>
        {live && !live.ok && <p role="alert" className="mt-3 text-sm font-bold text-red-700">{t(live.error)}</p>}
        <Fold className="mt-4" open={!options} summary={hasHook ? t("Заменить или удалить вебхук") : t("Как подключить")}>
          <ol className="mt-2 space-y-1 text-sm text-slate-600">
            {[
              t("Нужна подписка «BitrixGPT + Маркетплейс»: без неё Битрикс24 не даёт создавать вебхуки. Проверить: «Мой тариф»."),
              t("В Битрикс24 откройте «Разработчикам» → «Готовые сценарии» → «Другое» → «Входящий вебхук». Создавайте его под сотрудником, который видит все сделки и контакты."),
              t("В «Настройке прав» выберите CRM (crm) и пользователей с самым узким доступом (user_brief): он нужен только для списка ответственных."),
              t("Скопируйте адрес из поля «Вебхук для вызова REST API» и вставьте сюда. Адрес работает как пароль: не пересылайте его в чатах."),
            ].map((step, i) => (
              <li key={i} className="flex gap-2"><span className="font-black text-brand-500">{i + 1}.</span><span>{step}</span></li>
            ))}
          </ol>
          {confirmed && (
            <ActionForm action={saveWebhookAction} resetOnOk className="mt-4 flex flex-wrap items-end gap-3">
              <label className="block min-w-72 flex-1">
                <span className="adm-label">{t("Адрес вебхука")}</span>
                <input name="webhook" type="password" required autoComplete="off" spellCheck={false} placeholder="https://azpo.bitrix24.ru/rest/1/…/" className="adm-input font-mono" />
              </label>
              <Submit busy={t("Проверяю…")}>{t("Сохранить и проверить")}</Submit>
            </ActionForm>
          )}
          {confirmed && hook.source === "admin" && (
            <form action={deleteWebhookAction} className="mt-4">
              <ConfirmButton message={t("Удалить вебхук? Заявки перестанут попадать в Битрикс24.")} className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">{t("Удалить вебхук")}</ConfirmButton>
            </form>
          )}
        </Fold>
      </section>

      {options && (
        <section className="adm-card max-w-4xl">
          <h2 className="adm-h2">{t("Куда попадают заявки")}</h2>
          <ActionForm action={saveBitrixAction} className="mt-4 space-y-5">
            {DIRECTIONS.map((d) => (
              <fieldset key={d.id} className="grid gap-3 sm:grid-cols-3 sm:items-end">
                <legend className="mb-2 font-bold text-ink">{t(d.name)}{" "}<span className="text-sm font-normal text-slate-500">{t(d.note)}</span></legend>
                <label className="block">
                  <span className="adm-label">{t("Воронка")}</span>
                  <select name={`category_${d.id}`} defaultValue={s.funnels[d.id]} className="adm-input">
                    {options.funnels.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </label>
                {d.id === "transfer"
                  ? <PersonField name="transfer" label={t("Ответственный")} value={s.transfer} people={people} {...personText} />
                  : OFFICES.map((o) => <PersonField key={o.id} name={`head_${o.id}`} label={t(o.head)} value={s.heads[o.id]} people={people} {...personText} />)}
              </fieldset>
            ))}
            <p className="adm-hint">{t("РОП получает заявки по городу объекта или страницы и передаёт их менеджерам в Битрикс24. Белек относится к Анталии. Заявки без города и по другим городам РОПы получают по очереди.")}</p>
            {stages?.ok && (
              <Fold summary={t("Стадии сделки для статусов заявки")}>
                <p className="adm-hint mt-2">{t("Статус, который поставили в админке или кнопкой в Telegram, переводит сделку на эту стадию. И наоборот: сделку подвинули в Битрикс24, и статус заявки меняется за несколько минут.")}</p>
                {DIRECTIONS.map((d) => (
                  <fieldset key={d.id} className="mt-3 grid gap-3 sm:grid-cols-4">
                    <legend className="mb-1 text-sm font-bold text-ink">{t(d.name)}</legend>
                    {STAGED.map((k) => (
                      <label key={k} className="block">
                        <span className="adm-label">{t(statusLabel(k))}</span>
                        <select name={`stage_${d.id}_${k}`} defaultValue={(s.stages[d.id] ?? guessStages(stages.result[d.id]))[k]} className="adm-input">
                          <option value="">{t("Не двигать")}</option>
                          {stages.result[d.id].filter((x) => (k === "deal" ? x.semantics === "success" : k === "refused" ? x.semantics !== "success" && x.semantics !== "process" : x.semantics === "process")).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                      </label>
                    ))}
                  </fieldset>
                ))}
              </Fold>
            )}
            <label className="block sm:max-w-sm">
              <span className="adm-label">{t("Источник в карточке")}</span>
              <select name="source" defaultValue={s.source} className="adm-input">
                {options.sources.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <span className="adm-hint">{t("Реклама и поиск, откуда пришёл человек, пишутся рядом, в «Дополнительно об источнике» и в UTM-метки.")}</span>
            </label>
            <label className="flex items-center gap-2 font-bold text-ink">
              <input type="checkbox" name="on" value="1" defaultChecked={s.on} className="h-4 w-4 accent-brand-500" />{t("Отправлять новые заявки в Битрикс24")}
            </label>
            {confirmed ? <Submit name="intent" value="save">{t("Сохранить")}</Submit> : <p className="text-sm text-slate-500">{t("Сохранить можно после ввода пароля вверху страницы.")}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-ink">{t("Тестовая сделка:")}</span>
              {[...OFFICES.map((o) => [o.id, o.head]), ["transfer", "Трансфер"]].map(([value, name]) => (
                <Submit key={value} name="test" value={value} busy={t("Создаю…")} className="adm-btn-ghost px-3 py-1.5 text-xs">{t(name)}</Submit>
              ))}
            </div>
            <p className="adm-hint">{t("Тестовая сделка создаётся по тому, что сохранено сейчас. Если Битрикс24 не отвечает, заявка ждёт в базе сайта, и сайт отправляет её сам, когда связь вернётся.")}</p>
          </ActionForm>
        </section>
      )}
    </>
  );
}

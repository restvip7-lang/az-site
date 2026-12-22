import { db } from "@/lib/db";
import { isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, secretInfo, type SecretInfo } from "@/lib/admin/secrets";
import { notifySettings } from "@/lib/admin/settings";
import { EVENTS } from "@/lib/notify/types";
import { addRecipientAction, deleteBotTokenAction, saveBotTokenAction, saveMailAction, saveRecipientsAction } from "../../../notify-actions";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead, { fmtDate } from "@/components/admin/PageHead";
import ConfirmCard from "@/components/admin/ConfirmCard";
import TelegramChats from "@/components/admin/TelegramChats";

export const metadata = { title: "Уведомления" };
export const dynamic = "force-dynamic";

const EVENT_LOG: Record<string, string> = { lead: "Заявка", news: "Новость", security: "Безопасность", test: "Проверка" };
const when = (d: Date) =>
  new Date(d).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
const chip = "peer-checked:bg-brand-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sky";

function SecretState({ info, what }: { info: SecretInfo; what: string }) {
  if (info.source === "admin") return <span className="adm-badge bg-emerald-50 text-emerald-800">{what} ••••{info.hint}, сохранён {fmtDate(info.updatedAt)}</span>;
  if (info.source === "env") return <span className="adm-badge bg-emerald-50 text-emerald-800" data-tip="Записан в переменных хостинга. Вставленный здесь его заменит.">{what} ••••{info.hint} на хостинге</span>;
  if (info.source === "broken") return <span className="adm-badge bg-red-50 text-red-700" data-tip="Сохранён на другом сервере или сменился секрет хостинга. Вставьте заново.">{what} не читается: вставьте заново</span>;
  return <span className="adm-badge bg-amber-50 text-amber-800">{what}: нет</span>;
}

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="mt-2 space-y-1 text-sm text-slate-600">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2"><span className="font-black text-brand-500">{i + 1}.</span><span>{t}</span></li>
      ))}
    </ol>
  );
}

type SentRow = { id: string; at: Date; event: string; channel: string; address: string; ok: boolean; error: string | null };

function SentTable({ rows, label, head = true }: { rows: SentRow[]; label: Map<string, string>; head?: boolean }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="adm-table table-fixed">
        <colgroup><col className="w-32" /><col className="w-28" /><col className="w-44" /><col /></colgroup>
        {head && <thead><tr><th>Когда</th><th>Что</th><th>Кому</th><th>Результат</th></tr></thead>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap">{when(r.at)}</td>
              <td>{EVENT_LOG[r.event] ?? r.event}</td>
              <td className="truncate">{label.get(`${r.channel}:${r.address}`) || <span className="font-mono text-xs">{r.address}</span>}</td>
              <td>{r.ok ? <span className="adm-badge bg-emerald-50 text-emerald-800">Доставлено</span> : <span className="text-sm font-bold text-red-700">{r.error}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Owner only: who gets which notifications, and the company's bot and mailbox that send them. */
export default async function NotifyPage() {
  const me = await requireStaff("owner");
  const confirmed = await isConfirmed();
  const s = await notifySettings();
  const token = await secretInfo("telegram_token");
  const mailSecret = await secretInfo("m365_secret");
  const hasToken = token.source === "admin" || token.source === "env";
  const mailReady = (mailSecret.source === "admin" || mailSecret.source === "env") && !!s.mail.from;
  const sql = await db();
  const sent = await sql<SentRow[]>`
    select id, at, event, channel, address, ok, error from notify_log order by at desc limit 20`;
  const label = new Map(s.recipients.map((r) => [`${r.channel}:${r.address}`, r.label]));
  const envChat = !s.recipients.length && process.env.TELEGRAM_CHAT_ID;
  const failed = sent.filter((r) => !r.ok).length;

  return (
    <>
      <PageHead
        title="Уведомления"
        sub="Куда сайт сообщает о заявках, новостях и важных действиях в админке: Telegram и почта."
      />
      {!canSeal() && (
        <p role="status" className="mb-6 max-w-4xl rounded-[14px_4px_14px_4px] bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          На хостинге нет секрета для шифрования токенов. Добавьте переменную ADMIN_SECRET (длинная случайная строка) и пересоберите сайт.
        </p>
      )}
      {!confirmed && <div className="mb-6 max-w-4xl"><ConfirmCard email={me.email} text="Менять получателей, бота и почту можно после ввода пароля: так никто не перенаправит заявки тайком." /></div>}

      <section className="adm-card mb-6 max-w-4xl">
        <h2 className="adm-h2">Кто что получает</h2>
        {envChat && (
          <p className="mt-3 rounded-[14px_4px_14px_4px] bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Сейчас заявки уходят в чат Telegram из переменных хостинга. Как только здесь появится первый получатель, сайт будет слать только по этому списку.
          </p>
        )}
        {s.recipients.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Получателей пока нет.</p>
        ) : (
          <ActionForm action={saveRecipientsAction} className="mt-4">
            <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
              {s.recipients.map((r) => (
                <li key={r.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 p-3 ${r.on ? "" : "bg-slate-50"}`}>
                  <div className="min-w-48 flex-1">
                    <p className="font-bold text-ink">
                      <span className={`adm-badge mr-1.5 ${r.channel === "telegram" ? "bg-sky-50 text-sky-800" : "bg-violet-50 text-violet-800"}`}>{r.channel === "telegram" ? "Telegram" : "Почта"}</span>
                      {r.label || r.address}
                    </p>
                    {r.label && <p className="font-mono text-xs text-slate-500">{r.address}</p>}
                  </div>
                  <fieldset className="flex flex-wrap gap-1.5">
                    <legend className="sr-only">Что получает {r.label || r.address}</legend>
                    {EVENTS.map((e) => (
                      <label key={e.id} className="adm-chip" data-tip={e.note}>
                        <input type="checkbox" name={`events_${r.id}`} value={e.id} defaultChecked={r.events.includes(e.id)} className="peer sr-only" />
                        <span className={chip}>{e.name}</span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600" data-tip="Выключенный получатель остаётся в списке, но ничего не получает">
                    <input type="checkbox" name={`on_${r.id}`} value="1" defaultChecked={r.on} className="h-4 w-4 accent-brand-500" />
                    Вкл.
                  </label>
                  <div className="flex items-center gap-1.5">
                    <Submit name="test" value={r.id} busy="Отправляю…" className="adm-btn-ghost px-3 py-1.5 text-xs">Проверить</Submit>
                    <ConfirmButton name="remove" value={r.id} tip="Убрать получателя" message={`Убрать ${r.label || r.address} из уведомлений?`} className="adm-icon h-8 w-8 text-red-700 ring-1 ring-red-200 hover:bg-red-50">
                      ×
                    </ConfirmButton>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4"><Submit name="intent" value="save">Сохранить</Submit></div>
          </ActionForm>
        )}

        <details className="adm-fold mt-4" open={s.recipients.length === 0}>
        <summary>Добавить получателя</summary>
        <ActionForm action={addRecipientAction} resetOnOk className="mt-3 space-y-4">
          <fieldset className="flex flex-wrap gap-2">
            <legend className="adm-label">Куда</legend>
            <label className="adm-chip"><input type="radio" name="channel" value="telegram" defaultChecked className="peer sr-only" /><span className={chip}>Telegram</span></label>
            <label className="adm-chip"><input type="radio" name="channel" value="email" className="peer sr-only" /><span className={chip}>Почта</span></label>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="adm-label">Номер чата или адрес почты</span>
              <input name="address" required spellCheck={false} autoComplete="off" placeholder="-1001234567890 или sales@azpo.com" className="adm-input font-mono" />
              <span className="adm-hint">Номер чата Telegram искать не нужно: нажмите «Найти чаты» в блоке бота ниже.</span>
            </label>
            <label className="block">
              <span className="adm-label">Подпись (для себя)</span>
              <input name="label" maxLength={80} placeholder="Например: Группа менеджеров" className="adm-input" />
            </label>
          </div>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="adm-label">Что присылать</legend>
            {EVENTS.map((e) => (
              <label key={e.id} className="adm-chip" data-tip={e.note}>
                <input type="checkbox" name="events" value={e.id} defaultChecked={e.id === "lead"} className="peer sr-only" />
                <span className={chip}>{e.name}</span>
              </label>
            ))}
          </fieldset>
          <Submit busy="Добавляю и проверяю…">Добавить и проверить</Submit>
        </ActionForm>
        </details>
      </section>

      <section id="telegram" className="adm-card mb-6 max-w-4xl scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="adm-h2">Telegram-бот{s.bot && <span className="ml-2 font-bold text-slate-500">@{s.bot}</span>}</h2>
          <SecretState info={token} what="Токен" />
        </div>
        {hasToken && <TelegramChats />}
        <details className="adm-fold mt-4" open={!hasToken}>
          <summary>{hasToken ? "Заменить или удалить токен" : "Как подключить бота"}</summary>
          <Steps
            items={[
              <>В Telegram откройте <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="font-bold text-brand-500 hover:underline">@BotFather ↗</a>, отправьте /newbot и придумайте боту имя, например AZPO Уведомления.</>,
              "BotFather пришлёт токен: длинную строку с двоеточием. Вставьте её сюда.",
              "Добавьте бота в группу менеджеров. Чтобы получать лично, напишите боту /start со своего Telegram. В канал бота добавляют администратором.",
              "Нажмите «Найти чаты» и добавьте нужные.",
            ]}
          />
          {confirmed && (
            <ActionForm action={saveBotTokenAction} resetOnOk className="mt-4 flex flex-wrap items-end gap-3">
              <label className="block min-w-72 flex-1">
                <span className="adm-label">{hasToken ? "Новый токен" : "Токен бота"}</span>
                <input name="token" type="password" required autoComplete="off" spellCheck={false} placeholder="123456789:AAH…" className="adm-input font-mono" />
              </label>
              <Submit busy="Проверяю…">Сохранить и проверить</Submit>
            </ActionForm>
          )}
          {confirmed && token.source === "admin" && (
            <form action={deleteBotTokenAction} className="mt-4">
              <ConfirmButton message="Удалить токен бота? Уведомления в Telegram перестанут приходить." className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">Удалить токен</ConfirmButton>
            </form>
          )}
        </details>
      </section>

      <section id="mail" className="adm-card mb-6 max-w-4xl scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="adm-h2">Почта (Microsoft 365)</h2>
          <SecretState info={mailSecret} what="Секрет" />
        </div>
        {mailReady && <p className="mt-1 text-sm text-slate-600">Письма уходят от <b className="text-ink">{s.mail.from}</b>.</p>}
        <details className="adm-fold mt-3" open={!mailReady}>
          <summary>{mailReady ? "Изменить настройки почты" : "Настроить почту"}</summary>
        <p className="mt-3 text-sm text-slate-600">
          Письма уходят от ящика компании через Microsoft 365, по HTTPS: так их не блокирует хостинг. Нужно приложение в Microsoft Entra с правом Mail.Send (тип Application, с согласием администратора).
          Подходят данные, которые уже настроены для писем с заявками azpo.ru.
        </p>
        <ActionForm action={saveMailAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="adm-label">Tenant ID (организация)</span>
            <input name="tenant" required defaultValue={s.mail.tenant} spellCheck={false} autoComplete="off" placeholder="xxxxxxxx-xxxx-…" className="adm-input font-mono" />
          </label>
          <label className="block">
            <span className="adm-label">Client ID (приложение)</span>
            <input name="client_id" required defaultValue={s.mail.clientId} spellCheck={false} autoComplete="off" placeholder="xxxxxxxx-xxxx-…" className="adm-input font-mono" />
          </label>
          <label className="block">
            <span className="adm-label">От кого письма</span>
            <input name="from" type="email" required defaultValue={s.mail.from} spellCheck={false} placeholder="noreply@azpo.com" className="adm-input" />
          </label>
          <label className="block">
            <span className="adm-label">Секрет приложения</span>
            <input name="secret" type="password" required={!mailSecret.source} autoComplete="off" spellCheck={false} placeholder={mailSecret.source ? "Пусто: оставить прежний" : "Value из Certificates & secrets"} className="adm-input font-mono" />
            <span className="adm-hint">Секрет хранится зашифрованным и больше не показывается. У секрета есть срок: перед его окончанием создайте новый и вставьте сюда.</span>
          </label>
          <div className="sm:col-span-2">
            {confirmed ? <Submit busy="Сохраняю и проверяю…">Сохранить и проверить</Submit> : <p className="text-sm text-slate-500">Сохранить можно после ввода пароля вверху страницы.</p>}
          </div>
        </ActionForm>
        </details>
      </section>

      <section className="adm-card max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="adm-h2">Последние отправки</h2>
          {sent.length > 0 && (failed
            ? <span className="adm-badge bg-red-50 text-red-700">Не дошло: {failed} из {sent.length}</span>
            : <span className="adm-badge bg-emerald-50 text-emerald-800">Все {sent.length} доставлены</span>)}
        </div>
        {sent.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Уведомлений ещё не было.</p>
        ) : (
          <>
            <SentTable rows={sent.slice(0, 3)} label={label} />
            {sent.length > 3 && (
              <details className="adm-fold mt-3">
                <summary>Ещё {sent.length - 3}</summary>
                <SentTable rows={sent.slice(3)} label={label} head={false} />
              </details>
            )}
          </>
        )}
      </section>
    </>
  );
}

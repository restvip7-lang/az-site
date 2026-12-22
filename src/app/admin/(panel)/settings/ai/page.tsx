import { db } from "@/lib/db";
import { isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, secretInfo, type SecretInfo } from "@/lib/admin/secrets";
import { aiSettings } from "@/lib/admin/settings";
import { EFFORTS, IMAGE_MODELS, IMAGE_QUALITIES, PROVIDERS, TEXT_MODELS, costOf, type Provider } from "@/lib/ai/models";
import { deleteAiKeyAction, saveAiAction, saveAiKeyAction, testAiAction } from "../../../ai-actions";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead, { fmtDate } from "@/components/admin/PageHead";
import ConfirmCard from "@/components/admin/ConfirmCard";

export const metadata = { title: "Искусственный интеллект" };
export const dynamic = "force-dynamic";
// Saving a key checks it with a short request; a slow model can take a while to answer.
export const maxDuration = 300;

const TASKS: Record<string, string> = {
  test: "Проверка ключа",
  object_text: "Текст объекта",
  translate: "Перевод",
  news: "Новость",
  image: "Картинка",
};
const when = (d: Date) =>
  new Date(d).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
const usd = (n: number) => `$${n < 0.01 && n > 0 ? "<0.01" : n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
const PROVIDER_LIST: Provider[] = ["anthropic", "openai"];

function KeyState({ info }: { info: SecretInfo }) {
  if (info.source === "admin") return <span className="adm-badge bg-emerald-50 text-emerald-800">Ключ ••••{info.hint}, сохранён {fmtDate(info.updatedAt)}</span>;
  if (info.source === "env") return <span className="adm-badge bg-emerald-50 text-emerald-800" data-tip="Ключ записан в переменных хостинга. Ключ, вставленный здесь, его заменит.">Ключ ••••{info.hint} на хостинге</span>;
  if (info.source === "broken") return <span className="adm-badge bg-red-50 text-red-700" data-tip="Ключ сохранили на другом сервере или сменился секрет хостинга. Вставьте ключ заново.">Ключ не читается: вставьте заново</span>;
  return <span className="adm-badge bg-amber-50 text-amber-800">Ключа нет</span>;
}

/** Owner only: who writes the texts, which model, how hard it thinks, the keys, and what it has cost. */
export default async function AiSettingsPage() {
  const me = await requireStaff("owner");
  const confirmed = await isConfirmed();
  const s = await aiSettings();
  const keys = { anthropic: await secretInfo("anthropic_key"), openai: await secretInfo("openai_key") };
  const sealable = canSeal();
  const sql = await db();
  const usage = await sql<{ model: string; n: number; failed: number; input: number; output: number }[]>`
    select model, count(*)::int as n, count(*) filter (where not ok)::int as failed,
      coalesce(sum(input_tokens), 0)::int as input, coalesce(sum(output_tokens), 0)::int as output
    from ai_log where at > now() - interval '30 days' group by model order by n desc`;
  const recent = await sql<{ id: string; at: Date; task: string; model: string; ms: number; ok: boolean; error: string | null; name: string | null }[]>`
    select l.id, l.at, l.task, l.model, l.ms, l.ok, l.error, s.name
    from ai_log l left join staff s on s.id = l.staff_id order by l.at desc limit 15`;
  const total = usage.reduce((sum, u) => sum + (costOf(u.model, u.input, u.output) ?? 0), 0);

  return (
    <>
      <PageHead
        title="Искусственный интеллект"
        sub="ИИ помогает писать: описания объектов, переводы на другие языки, новости. Здесь выбирают, кто пишет, какой моделью и насколько тщательно, и вставляют ключи."
      />

      <section className="adm-card mb-6 max-w-4xl">
        <h2 className="adm-h2">Ключи</h2>
        <p className="mt-1 text-sm text-slate-600">
          Ключ даёт сайту доступ к ИИ, расходы списываются с вашего счёта в сервисе. Ключ хранится зашифрованным, после сохранения его не видно никому, даже владельцу: видны только последние 4 символа.
          Картинки к новостям рисует только ChatGPT (OpenAI), поэтому для них нужен ключ OpenAI, даже если тексты пишет Claude.
        </p>
        {!sealable && (
          <p role="status" className="mt-3 rounded-[14px_4px_14px_4px] bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            На хостинге нет секрета для шифрования ключей. Добавьте переменную ADMIN_SECRET (длинная случайная строка) и пересоберите сайт.
          </p>
        )}
        {!confirmed && <div className="mt-4"><ConfirmCard email={me.email} text="Вставлять и удалять ключи можно после ввода пароля." /></div>}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PROVIDER_LIST.map((p) => (
            <div key={p} className="rounded-xl p-4 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-ink">{PROVIDERS[p].name} <span className="font-semibold text-slate-500">({PROVIDERS[p].company})</span></h3>
                <KeyState info={keys[p]} />
              </div>
              {confirmed && (
                <ActionForm action={saveAiKeyAction} resetOnOk className="mt-3 space-y-3">
                  <input type="hidden" name="provider" value={p} />
                  <label className="block">
                    <span className="adm-label">{keys[p].source ? "Заменить ключ" : "Вставьте ключ"}</span>
                    <input name="key" type="password" required autoComplete="off" spellCheck={false} placeholder={PROVIDERS[p].keyHint} className="adm-input font-mono" />
                    <span className="adm-hint">
                      Ключ создают в кабинете {PROVIDERS[p].company}: <a href={PROVIDERS[p].keyUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-500 hover:underline">открыть страницу ключей ↗</a>.
                      {p === "anthropic" && " Нажмите Create key, затем Somewhere else, в поле Scope оставьте рабочее пространство по умолчанию."}
                    </span>
                  </label>
                  <Submit busy="Сохраняю и проверяю…">Сохранить и проверить</Submit>
                </ActionForm>
              )}
              {keys[p].source && keys[p].source !== "broken" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionForm action={testAiAction} className="contents">
                    <input type="hidden" name="provider" value={p} />
                    <Submit busy="Проверяю…" className="adm-btn-ghost px-3 py-1.5 text-xs">Проверить</Submit>
                  </ActionForm>
                  {confirmed && keys[p].source === "admin" && (
                    <form action={deleteAiKeyAction}>
                      <input type="hidden" name="provider" value={p} />
                      <ConfirmButton message={`Удалить ключ ${PROVIDERS[p].company}? ИИ этого сервиса перестанет работать.`} className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">Удалить ключ</ConfirmButton>
                    </form>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="adm-card mb-6 max-w-4xl">
        <h2 className="adm-h2">Кто пишет тексты</h2>
        <ActionForm action={saveAiAction} className="mt-4 space-y-6">
          <fieldset>
            <legend className="adm-label">Сервис</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {PROVIDER_LIST.map((p) => (
                <label key={p} className="flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 ring-slate-200 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500">
                  <input type="radio" name="provider" value={p} defaultChecked={s.provider === p} className="mt-1 h-4 w-4 accent-brand-500" />
                  <span>
                    <span className="block font-black text-ink">{PROVIDERS[p].name}</span>
                    <span className="text-sm text-slate-500">{PROVIDERS[p].company}. {keys[p].source && keys[p].source !== "broken" ? "Ключ есть." : "Сначала нужен ключ."}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-6 md:grid-cols-2">
            {PROVIDER_LIST.map((p) => {
              const list = TEXT_MODELS[p];
              const known = list.some((m) => m.id === s.model[p]);
              return (
                <fieldset key={p} className="space-y-3 rounded-xl p-4 ring-1 ring-slate-200">
                  <legend className="px-1 font-black text-ink">{PROVIDERS[p].name}</legend>
                  <label className="block">
                    <span className="adm-label">Модель</span>
                    <select name={`model_${p}`} defaultValue={known ? s.model[p] : list[0].id} className="adm-input">
                      {list.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}: ${m.price[0]} / ${m.price[1]}</option>
                      ))}
                    </select>
                    <span className="adm-hint">{list.map((m) => `${m.name}: ${m.note}`).join(" ")} Цена в долларах за миллион токенов: что отправляем / что получаем. Описание объекта обходится примерно в 3–6 тысяч токенов.</span>
                  </label>
                  <label className="block">
                    <span className="adm-label">Или другая модель</span>
                    <input name={`custom_${p}`} defaultValue={known ? "" : s.model[p]} placeholder="Идентификатор новой модели" spellCheck={false} className="adm-input font-mono" />
                    <span className="adm-hint">Когда выйдет новая модель, впишите её идентификатор из документации {PROVIDERS[p].company}. Пусто: работает модель из списка.</span>
                  </label>
                  <label className="block">
                    <span className="adm-label">Уровень усилий</span>
                    <select name={`effort_${p}`} defaultValue={s.effort[p]} className="adm-input">
                      {EFFORTS[p].map((e) => <option key={e.id} value={e.id}>{e.name}: {e.note}</option>)}
                    </select>
                    <span className="adm-hint">Чем выше уровень, тем дольше модель думает перед ответом и тем дороже запрос.</span>
                  </label>
                </fieldset>
              );
            })}
          </div>

          <fieldset className="space-y-3 rounded-xl p-4 ring-1 ring-slate-200">
            <legend className="px-1 font-black text-ink">Картинки к новостям (OpenAI)</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="adm-label">Модель</span>
                <select name="image_model" defaultValue={IMAGE_MODELS.some((m) => m.id === s.imageModel) ? s.imageModel : IMAGE_MODELS[0].id} className="adm-input">
                  {IMAGE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <span className="adm-hint">{IMAGE_MODELS.map((m) => `${m.name}: ${m.note}`).join(" ")}</span>
              </label>
              <label className="block">
                <span className="adm-label">Качество</span>
                <select name="image_quality" defaultValue={s.imageQuality} className="adm-input">
                  {IMAGE_QUALITIES.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}
                </select>
                <span className="adm-hint">Выше качество, дороже картинка.</span>
              </label>
            </div>
            <label className="block">
              <span className="adm-label">Или другая модель</span>
              <input name="image_custom" defaultValue={IMAGE_MODELS.some((m) => m.id === s.imageModel) ? "" : s.imageModel} placeholder="Идентификатор новой модели" spellCheck={false} className="adm-input max-w-sm font-mono" />
            </label>
          </fieldset>

          <label className="block">
            <span className="adm-label">Правила компании для всех текстов</span>
            <textarea name="rules" defaultValue={s.rules} rows={5} maxLength={4000} className="adm-input"
              placeholder={"Например:\nОбращаемся к клиенту на «вы».\nНе обещаем доходность и сроки получения гражданства.\nВместо «квартира» в Турции пишем «апартаменты»."} />
            <span className="adm-hint">Добавляются к встроенным правилам: писать для поисковиков, не выдумывать факты, не копировать чужие тексты.</span>
          </label>

          <Submit>Сохранить</Submit>
        </ActionForm>
      </section>

      <section className="adm-card max-w-4xl">
        <h2 className="adm-h2">Расход за 30 дней</h2>
        {usage.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Запросов к ИИ ещё не было.</p>
        ) : (
          <>
            <div className="mt-3 overflow-x-auto">
              <table className="adm-table min-w-[520px]">
                <thead><tr><th>Модель</th><th>Запросов</th><th>Токенов: отправлено / получено</th><th>Примерно</th></tr></thead>
                <tbody>
                  {usage.map((u) => {
                    const c = costOf(u.model, u.input, u.output);
                    return (
                      <tr key={u.model}>
                        <td className="font-mono text-xs text-ink">{u.model}</td>
                        <td>{u.n}{u.failed > 0 && <span className="ml-1 text-xs text-red-700">({u.failed} с ошибкой)</span>}</td>
                        <td>{u.input.toLocaleString("ru-RU")} / {u.output.toLocaleString("ru-RU")}</td>
                        <td>{c === null ? "—" : usd(c)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="adm-hint">Всего примерно {usd(total)}. Точная сумма в кабинете сервиса: картинки и скидки здесь не учтены.</p>
            <h3 className="mt-6 font-black text-ink">Последние запросы</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="adm-table min-w-[620px]">
                <thead><tr><th>Когда</th><th>Кто</th><th>Что</th><th>Модель</th><th>Итог</th></tr></thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id}>
                      <td className="whitespace-nowrap">{when(r.at)}</td>
                      <td>{r.name ?? "Система"}</td>
                      <td>{TASKS[r.task] ?? r.task}</td>
                      <td className="font-mono text-xs">{r.model}</td>
                      <td className={r.ok ? "text-emerald-800" : "text-red-700"}>{r.ok ? `готово за ${(r.ms / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} с` : r.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}

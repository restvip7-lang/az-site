import Link from "next/link";
import { db } from "@/lib/db";
import { canChange, requireArea } from "@/lib/admin/auth";
import { secretInfo } from "@/lib/admin/secrets";
import { aiSettings, newsSettings } from "@/lib/admin/settings";
import { PROVIDERS } from "@/lib/ai/models";
import { queue } from "@/lib/news/run";
import { SOURCE_KINDS } from "@/lib/news/types";
import { addSourceAction, fillNowAction, queueAction, saveNewsAction, saveSourcesAction } from "../../../news-actions";
import { ActionForm, ConfirmButton, Fold, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("ИИ-новости") };
}
export const dynamic = "force-dynamic";
// Refilling the queue writes up to three news with pictures.
export const maxDuration = 300;

const host = (u: string) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return u; } };

type Run = { id: string; at: Date; trigger: string; found: number; written: number; published: string | null; problems: string | null; finished_at: Date | null };

async function Runs({ rows, head = true }: { rows: Run[]; head?: boolean }) {
  const t = await adminT();
  const { when } = await adminFmt();
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="adm-table table-fixed">
        <colgroup><col className="w-32" /><col className="w-28" /><col className="w-40" /><col className="w-56" /><col /></colgroup>
        {head && <thead><tr><th>{t("Когда")}</th><th>{t("Запуск")}</th><th>{t("Найдено / написано")}</th><th>{t("Опубликовано")}</th><th>{t("Замечания")}</th></tr></thead>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap">{when(r.at)}</td>
              <td>{r.trigger === "cron" ? t("Ежедневный") : t("Вручную")}</td>
              <td>{r.finished_at ? `${r.found} / ${r.written}` : <span className="adm-badge bg-sky-50 text-sky-800">{t("Идёт…")}</span>}</td>
              <td className="truncate" title={r.published ?? undefined}>{r.published ?? "—"}</td>
              <td className="text-sm">{r.problems ? <span className="whitespace-pre-line font-bold text-amber-800">{r.problems.split("\n").map((p) => t(p)).join("\n")}</span> : r.finished_at ? <span className="text-emerald-800">{t("Всё в порядке")}</span> : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** AI news: the queue of written news, the sources, what is interesting, and the daily runs. */
export default async function AiNewsPage() {
  const t = await adminT();
  const { when } = await adminFmt();
  const me = await requireArea("articles");
  const edit = canChange(me, "articles");
  const s = await newsSettings();
  const ai = await aiSettings();
  const items = await queue();
  const textKey = await secretInfo(ai.provider === "anthropic" ? "anthropic_key" : "openai_key");
  const imageKey = await secretInfo("openai_key");
  const sql = await db();
  const runs = await sql<Run[]>`select id::text, at, trigger, found, written, published, problems, finished_at from news_runs order by at desc limit 15`;
  const fresh = await sql<{ n: number }[]>`select count(*)::int as n from news_items where status = 'new' and found_at > now() - interval '5 days'`;
  const ok = (i: { source: string | null }) => i.source === "admin" || i.source === "env";

  return (
    <>
      <PageHead
        title={t("ИИ-новости")}
        sub={t("ИИ читает источники, выбирает важное для покупателей, пишет новости на русском с картинкой и держит их в очереди. Каждый день в 10:00 по Турции выходит одна новость из очереди.")}
      />

      {(!ok(textKey) || !ok(imageKey)) && (
        <p role="status" className="mb-4 max-w-5xl rounded-[14px_4px_14px_4px] bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
          {!ok(textKey) ? t("Нет ключа {0}: без него ИИ не напишет новости. ", [PROVIDERS[ai.provider].company]) : ""}
          {!ok(imageKey) ? t("Нет ключа OpenAI: новости будут без картинок. ") : ""}{t("Ключи вставляет владелец в разделе «Настройки → Искусственный интеллект».")}</p>
      )}

      <section className="adm-card mb-4 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="adm-h2">{t("Очередь:")}{" "}{items.length}{" "}{t("из")}{" "}{s.queue}</h2>
          <span className={`adm-badge ${s.on ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{s.on ? t("Публикация каждый день включена") : t("Публикация выключена")}</span>
        </div>
        {/* Always there: its answer stays on screen when the last news leaves the queue. */}
        <ActionForm action={queueAction} className="mt-4 grid gap-4 md:grid-cols-3">
            {items.length === 0 && (
              <p className="col-span-full text-sm text-slate-500">{t("В очереди пока пусто.")}{s.sources.length ? t(" Нажмите «Пополнить очередь сейчас».") : t(" Сначала добавьте источники ниже.")}</p>
            )}
            {items.map((a, i) => (
              <article key={a.id} className="flex flex-col overflow-hidden rounded-xl ring-1 ring-slate-200">
                <div className="relative aspect-[3/2] bg-slate-100">
                  {a.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.cover} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-xs font-bold text-slate-400">{t("Без картинки")}</span>
                  )}
                  <span className="adm-badge absolute left-2 top-2 bg-white/95 text-ink">{i === 0 ? t("Выйдет следующей") : t("{0}-я в очереди", [i + 1])}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <Link href={`/admin/articles/${a.id}/`} className="font-black leading-snug text-ink hover:text-brand-500 hover:underline">{a.title}</Link>
                  {a.excerpt && <p className="line-clamp-3 text-sm text-slate-600">{a.excerpt}</p>}
                  <p className="mt-auto text-xs text-slate-500">
                    {a.source_url && <a href={a.source_url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-500 hover:underline">{host(a.source_url)} ↗</a>}
                    {a.source_url && " · "}{t("написана")}{" "}{when(a.created_at)}
                  </p>
                  {edit && (
                    <div className="flex items-center gap-1.5">
                      <Submit name="publish" value={String(a.id)} busy={t("Публикую…")} className="adm-btn-ghost px-3 py-1.5 text-xs">{t("Опубликовать сейчас")}</Submit>
                      <Link href={`/admin/articles/${a.id}/`} className="adm-btn adm-btn-ghost px-3 py-1.5 text-xs">{t("Править")}</Link>
                      <ConfirmButton name="out" value={String(a.id)} tip={t("Убрать из очереди в черновики")} message={t("Убрать «{0}» из очереди? Она останется в черновиках, а ИИ напишет другую.", [a.title])} className="adm-icon ml-auto h-8 w-8 text-red-700 ring-1 ring-red-200 hover:bg-red-50">×</ConfirmButton>
                    </div>
                  )}
                </div>
              </article>
            ))}
        </ActionForm>
        {edit && (
          <ActionForm action={fillNowAction} className="mt-4 flex flex-wrap items-center gap-3">
            <Submit busy={t("ИИ читает источники и пишет, 1–3 минуты…")} className="adm-btn-ghost">{t("Пополнить очередь сейчас")}</Submit>
            <span className="text-xs text-slate-500">{t("Свежих материалов в источниках:")}{" "}{fresh[0].n}.</span>
          </ActionForm>
        )}
      </section>

      <section className="adm-card mb-4 max-w-5xl">
        <h2 className="adm-h2">{t("Источники")}</h2>
        {s.sources.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">{t("Источников пока нет.")}</p>
        ) : (
          <ActionForm action={saveSourcesAction} className="mt-3">
            <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
              {s.sources.map((src) => (
                <li key={src.id} className={`flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2.5 ${src.on ? "" : "bg-slate-50"}`}>
                  <span className="adm-badge bg-sky-50 text-sky-800" data-tip={t(SOURCE_KINDS[src.kind].note)}>{t(SOURCE_KINDS[src.kind].name)}</span>
                  <span className="min-w-40 flex-1 truncate font-bold text-ink">
                    {src.name}{" "}
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-slate-500 hover:text-brand-500 hover:underline">{src.kind === "telegram" ? src.url.replace(/^https:\/\/t\.me\//, "@") : host(src.url)} ↗</a>
                  </span>
                  {edit && (
                    <>
                      <label className="flex items-center gap-1.5 text-sm font-bold text-slate-600" data-tip={t("Выключенный источник остаётся в списке, но его не читают")}>
                        <input type="checkbox" name={`on_${src.id}`} value="1" defaultChecked={src.on} className="h-4 w-4 accent-brand-500" />{t("Вкл.")}</label>
                      <ConfirmButton name="remove" value={src.id} tip={t("Убрать источник")} message={t("Убрать источник «{0}»?", [src.name])} className="adm-icon h-8 w-8 text-red-700 ring-1 ring-red-200 hover:bg-red-50">×</ConfirmButton>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {edit && <div className="mt-3"><Submit name="intent" value="save">{t("Сохранить")}</Submit></div>}
          </ActionForm>
        )}
        {edit && (
          <Fold className="mt-4" open={s.sources.length === 0} summary={t("Добавить источник")}>
            <ActionForm action={addSourceAction} resetOnOk className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
              <label className="block">
                <span className="adm-label">{t("Адрес")}</span>
                <input name="url" required spellCheck={false} autoComplete="off" placeholder={t("hurriyetdailynews.com или t.me/канал")} className="adm-input" />
              </label>
              <label className="block">
                <span className="adm-label">{t("Название (необязательно)")}</span>
                <input name="name" maxLength={80} placeholder={t("Возьмём с сайта")} className="adm-input" />
              </label>
              <Submit busy={t("Проверяю…")}>{t("Проверить и добавить")}</Submit>
              <p className="adm-hint sm:col-span-3">{t("Подходят: сайт или его страница новостей (ленту RSS найдём сами), адрес RSS-ленты, открытый Telegram-канал. Язык любой: ИИ пишет новость на русском.")}</p>
            </ActionForm>
          </Fold>
        )}
      </section>

      <section className="adm-card mb-4 max-w-5xl">
        <h2 className="adm-h2">{t("Настройки")}</h2>
        <ActionForm action={saveNewsAction} className="mt-3 space-y-3">
          <label className="flex items-center gap-2 font-bold text-ink">
            <input type="checkbox" name="on" value="1" defaultChecked={s.on} disabled={!edit} className="h-4 w-4 accent-brand-500" />{t("Каждый день в 10:00 по Турции публиковать одну новость из очереди и пополнять очередь")}</label>
          <details className="adm-fold">
            <summary>{t("О чём писать")}</summary>
            <label className="mt-2 block">
              <span className="sr-only">{t("О чём писать")}</span>
              <textarea name="topics" defaultValue={s.topics} rows={7} maxLength={3000} disabled={!edit} className="adm-input" />
              <span className="adm-hint">{t("По этому описанию ИИ выбирает из источников, о чём написать. Правила компании для всех текстов задаются в настройках ИИ.")}</span>
            </label>
          </details>
          {edit && <Submit>{t("Сохранить")}</Submit>}
        </ActionForm>
      </section>

      <section className="adm-card max-w-5xl">
        <h2 className="adm-h2">{t("Запуски")}</h2>
        {runs.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">{t("Запусков ещё не было.")}</p>
        ) : (
          <>
            <Runs rows={runs.slice(0, 3)} />
            {runs.length > 3 && (
              <details className="adm-fold mt-3">
                <summary>{t("Ещё")}{" "}{runs.length - 3}</summary>
                <Runs rows={runs.slice(3)} head={false} />
              </details>
            )}
          </>
        )}
      </section>
    </>
  );
}

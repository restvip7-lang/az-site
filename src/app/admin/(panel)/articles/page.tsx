import Link from "next/link";
import { canChange, requireArea } from "@/lib/admin/auth";
import { listArticles } from "@/lib/admin/articles";
import { BLOG_CATEGORIES, blogPath, isCategory } from "@/lib/blog";
import { importBlogAction } from "../../actions";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import Tabs from "@/components/admin/Tabs";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Статьи и новости") };
}
// Importing a batch of posts with their photos can take a while.
export const maxDuration = 300;

// News first: they are added most often.
const ORDER = ["news", "area-guides", "laws"];
const SECTIONS = [...BLOG_CATEGORIES].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
const STATUSES = [["", "Все"], ["published", "На сайте"], ["draft", "Черновики"]] as const;

/** Articles by section (tabs), then by status: never one long mixed list. */
export default async function Articles({ searchParams }: { searchParams: Promise<{ cat?: string; status?: string }> }) {
  const t = await adminT();
  const { date: fmtDate } = await adminFmt();
  const editable = canChange(await requireArea("articles"), "articles");
  const sp = await searchParams;
  const all = await listArticles();
  const imported = all.filter((r) => r.source_url).length;
  const cat = sp.cat && isCategory(sp.cat) ? sp.cat : SECTIONS[0].slug;
  const status = sp.status === "published" || sp.status === "draft" ? sp.status : "";
  const inCat = all.filter((a) => a.category === cat);
  const rows = inCat.filter((a) => (status === "published" ? a.published : status === "draft" ? !a.published : true));
  const q = (c: string, s: string) => `/admin/articles/?${new URLSearchParams({ cat: c, ...(s ? { status: s } : {}) })}`;
  return (
    <>
      <PageHead title={t("Статьи и новости")} sub={t("Блог сайта: законы и оформление, гайды по районам, новости.")} action={editable ? { href: `/admin/articles/new/?cat=${cat}`, label: t("+ Написать") } : undefined} />
      <Tabs label={t("Разделы блога")} items={SECTIONS.map((c) => ({ href: q(c.slug, ""), label: t(c.name), count: all.filter((a) => a.category === c.slug).length, active: c.slug === cat }))} />
      <div className="mb-4">
        <Tabs sub label={t("Статус")} items={STATUSES.map(([s, label]) => ({ href: q(cat, s), label: t(label), count: s ? inCat.filter((a) => (s === "published") === a.published).length : inCat.length, active: s === status }))} />
      </div>
      {rows.length === 0 ? (
        <div className="adm-card text-slate-600">{inCat.length ? t("В этом статусе статей нет.") : t("В этом разделе статей пока нет.")}</div>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[680px]">
            <thead><tr><th>{t("Заголовок")}</th><th>{t("Статус")}</th><th>{t("Дата")}</th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link href={`/admin/articles/${a.id}/`} className="font-bold text-ink hover:text-brand-500">{a.title}</Link>
                    <span className="block font-mono text-xs text-slate-400">{blogPath(a.category, a.slug)}</span>
                  </td>
                  <td>
                    {a.published
                      ? <a href={blogPath(a.category, a.slug)} target="_blank" rel="noopener" className="adm-badge bg-emerald-50 text-emerald-800 hover:underline" data-tip={t("Опубликована. Открыть на сайте в новой вкладке")}>{t("На сайте ↗")}</a>
                      : <span className="adm-badge bg-slate-100 text-slate-600" data-tip={t("Не видна на сайте, пока не опубликована")}>{t("Черновик")}</span>}
                  </td>
                  <td className="whitespace-nowrap text-slate-500">{fmtDate(a.published_at ?? a.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editable && (
      <section className="adm-card mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="adm-h2">{t("Перенос блога с azpo.ru")}</h2>
          <p className="mt-1 text-sm text-slate-600">{t("Забирает статьи из блога azpo.ru вместе с фото (по 5 за раз), раскладывает по разделам и ставит редиректы со старых адресов. Уже перенесённые повторно не добавляются. Перенесено:")}{" "}{imported}.</p>
        </div>
        <ActionForm action={importBlogAction} className="max-w-md">
          <Submit busy={t("Переношу, это займёт до минуты…")}>{t("Перенести следующие 5")}</Submit>
        </ActionForm>
      </section>
      )}
    </>
  );
}

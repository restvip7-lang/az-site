import Link from "next/link";
import { requireArea } from "@/lib/admin/auth";
import { listSeo } from "@/lib/admin/seo";
import PageHead from "@/components/admin/PageHead";
import { SeoTabs } from "@/components/admin/Tabs";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Свои SEO-тексты") };
}

/** Pages whose texts were written by hand, and a way to open any page of the site by its address. */
export default async function SeoTexts() {
  const t = await adminT();
  const { date: fmtDate } = await adminFmt();
  await requireArea("seo");
  const rows = await listSeo();
  return (
    <>
      <PageHead title="SEO" sub={t("Страницы, у которых заданы свои тексты. Любую другую страницу можно открыть по адресу.")} />
      <SeoTabs at="texts" redirects />
      <form action="/admin/seo/edit/" className="adm-card mb-6 flex max-w-3xl flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="adm-label">{t("Адрес страницы")}</span>
          <input name="path" required placeholder="/ru/turkey/alanya/mahmutlar/" className="adm-input font-mono text-sm" />
        </label>
        <button type="submit" className="adm-btn adm-btn-primary">{t("Открыть")}</button>
      </form>
      {rows.length === 0 ? (
        <div className="adm-card text-slate-600">{t("Своих текстов пока нет: все страницы показывают тексты, которые сайт пишет сам.")}</div>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[640px]">
            <thead><tr><th>{t("Страница")}</th><th>{t("Что задано")}</th><th>{t("Изменено")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.path}>
                  <td>
                    <Link href={`/admin/seo/edit/?path=${encodeURIComponent(r.path)}`} className="font-bold text-ink hover:text-brand-500 hover:underline">{r.h1 || r.title || r.path}</Link>
                    <span className="mt-0.5 block font-mono text-xs text-slate-500">{r.path}</span>
                  </td>
                  <td className="text-slate-600">{[r.title && "title", r.description && "description", r.h1 && "H1", r.intro && t("текст"), r.noindex && "noindex"].filter(Boolean).join(", ")}</td>
                  <td className="whitespace-nowrap text-slate-500">{fmtDate(r.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

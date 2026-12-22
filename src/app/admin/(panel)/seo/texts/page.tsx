import Link from "next/link";
import { requireArea } from "@/lib/admin/auth";
import { listSeo } from "@/lib/admin/seo";
import PageHead, { fmtDate } from "@/components/admin/PageHead";
import { SeoTabs } from "@/components/admin/Tabs";

export const metadata = { title: "Свои SEO-тексты" };

/** Pages whose texts were written by hand, and a way to open any page of the site by its address. */
export default async function SeoTexts() {
  await requireArea("seo");
  const rows = await listSeo();
  return (
    <>
      <PageHead title="SEO" sub="Страницы, у которых заданы свои тексты. Любую другую страницу можно открыть по адресу." />
      <SeoTabs at="texts" redirects />
      <form action="/admin/seo/edit/" className="adm-card mb-6 flex max-w-3xl flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="adm-label">Адрес страницы</span>
          <input name="path" required placeholder="/ru/turkey/alanya/mahmutlar/" className="adm-input font-mono text-sm" />
        </label>
        <button type="submit" className="adm-btn adm-btn-primary">Открыть</button>
      </form>
      {rows.length === 0 ? (
        <div className="adm-card text-slate-600">Своих текстов пока нет: все страницы показывают тексты, которые сайт пишет сам.</div>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[640px]">
            <thead><tr><th>Страница</th><th>Что задано</th><th>Изменено</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.path}>
                  <td>
                    <Link href={`/admin/seo/edit/?path=${encodeURIComponent(r.path)}`} className="font-bold text-ink hover:text-brand-500 hover:underline">{r.h1 || r.title || r.path}</Link>
                    <span className="mt-0.5 block font-mono text-xs text-slate-500">{r.path}</span>
                  </td>
                  <td className="text-slate-600">{[r.title && "title", r.description && "description", r.h1 && "H1", r.intro && "текст", r.noindex && "noindex"].filter(Boolean).join(", ")}</td>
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

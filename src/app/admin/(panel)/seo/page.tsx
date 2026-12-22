import Link from "next/link";
import { requireArea } from "@/lib/admin/auth";
import { listSeo } from "@/lib/admin/seo";
import { LANDING_GROUPS, landings, type LandingGroup } from "@/lib/admin/landings";
import PageHead from "@/components/admin/PageHead";
import Tabs, { SeoTabs } from "@/components/admin/Tabs";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Посадочные страницы") };
}
const PER_PAGE = 50;

/** Every page of the site that is indexed, by kind; a click opens its SEO texts. */
export default async function Landings({ searchParams }: { searchParams: Promise<{ g?: string; q?: string; page?: string }> }) {
  const t = await adminT();
  await requireArea("seo");
  const sp = await searchParams;
  const [all, own] = await Promise.all([landings(), listSeo()]);
  const ownBy = new Map(own.map((r) => [r.path, r]));
  const group: LandingGroup = LANDING_GROUPS.find(([g]) => g === sp.g)?.[0] ?? "pages";
  const q = (sp.q ?? "").trim().toLowerCase().slice(0, 100);
  // A search looks through all kinds of pages at once.
  const found = q ? all.filter((l) => l.name.toLowerCase().includes(q) || l.path.includes(q)) : all.filter((l) => l.group === group);
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const rows = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (p: number) => `/admin/seo/?${new URLSearchParams({ ...(q ? { q } : { g: group }), ...(p > 1 ? { page: String(p) } : {}) })}`;
  return (
    <>
      <PageHead title="SEO" sub={t("Посадочные страницы сайта, которые видят поисковики. Нажмите на страницу, чтобы задать ей свой title, description, H1 и вводный текст.")} />
      <SeoTabs at="landings" redirects />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {!q && <Tabs sub label={t("Виды страниц")} items={LANDING_GROUPS.map(([g, label]) => ({ href: `/admin/seo/?g=${g}`, label: t(label), count: all.filter((l) => l.group === g).length, active: g === group }))} />}
        <form className="flex w-full max-w-md gap-2" role="search">
          <input name="q" defaultValue={q} placeholder={t("Махмутлар, виллы, у моря…")} aria-label={t("Найти страницу")} className="adm-input !py-2" />
          {!q && <input type="hidden" name="g" value={group} />}
          <button type="submit" className="adm-btn adm-btn-ghost shrink-0 !py-2">{t("Найти")}</button>
        </form>
      </div>
      {q && <p className="mb-3 text-sm text-slate-600">{t("Найдено:")}{" "}{found.length}. <Link href={`/admin/seo/?g=${group}`} className="font-bold text-brand-500 hover:underline">{t("Сбросить поиск")}</Link></p>}
      {rows.length === 0 ? (
        <div className="adm-card text-slate-600">{t("Ничего не нашлось.")}</div>
      ) : (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[640px]">
            <thead><tr><th>{t("Страница")}</th>{group !== "pages" || q ? <th>{t("Объектов")}</th> : null}<th>{t("Тексты")}</th></tr></thead>
            <tbody>
              {rows.map((l) => {
                const o = ownBy.get(l.path);
                return (
                  <tr key={l.path}>
                    <td>
                      <Link href={`/admin/seo/edit/?path=${encodeURIComponent(l.path)}`} className="font-bold text-ink hover:text-brand-500 hover:underline">{o?.h1 || l.name}</Link>
                      <span className="mt-0.5 block font-mono text-xs text-slate-500">{l.path}</span>
                    </td>
                    {group !== "pages" || q ? <td className="tabular-nums text-slate-600">{l.count ?? "—"}</td> : null}
                    <td>
                      {o ? <span className="adm-badge bg-emerald-50 text-emerald-800" data-tip={t("Заданы свои тексты, сайт показывает их")}>{t("Свои")}</span> : <span className="adm-badge bg-slate-100 text-slate-600" data-tip={t("Тексты пишет сам сайт")}>{t("Автоматические")}</span>}
                      {o?.noindex && <span className="adm-badge ml-1.5 bg-amber-50 text-amber-800" data-tip={t("Страница закрыта от поисковиков")}>noindex</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label={t("Страницы списка")} className="mt-5 flex flex-wrap gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} className={`flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-bold tabular-nums ${p === page ? "bg-brand-500 text-white" : "bg-white text-brand-500 ring-1 ring-brand-500/20 hover:ring-brand-500/50"}`}>{p}</Link>
          ))}
        </nav>
      )}
    </>
  );
}

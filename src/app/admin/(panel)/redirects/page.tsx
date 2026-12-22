import { canChange, requireArea } from "@/lib/admin/auth";
import ReadOnly from "@/components/admin/ReadOnly";
import { listRedirects } from "@/lib/admin/seo";
import { deleteRedirectAction, saveRedirectAction } from "../../actions";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import { SeoTabs } from "@/components/admin/Tabs";
import { adminFmt, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Редиректы") };
}

export default async function Redirects() {
  const t = await adminT();
  const { date: fmtDate } = await adminFmt();
  const me = await requireArea("redirects");
  const rows = await listRedirects();
  return (
    <>
      <PageHead title="SEO" sub={t("Редиректы (301): если страница переехала или удалена, поставьте редирект со старого адреса на новый, и посетители и поисковики попадут куда нужно. Редиректы старых адресов каталога azpo.ru сайт делает сам.")} />
      <SeoTabs at="redirects" redirects />
      <ReadOnly when={!canChange(me, "redirects")}>
      <section className="adm-card mb-6 max-w-3xl">
        <ActionForm action={saveRedirectAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label>
            <span className="adm-label">{t("Старый адрес")}</span>
            <input name="from" required placeholder="/ru/blog/old-post/" className="adm-input font-mono text-sm" />
          </label>
          <label>
            <span className="adm-label">{t("Новый адрес")}</span>
            <input name="to" required placeholder="/ru/blog/news/new-post/" className="adm-input font-mono text-sm" />
          </label>
          <Submit>{t("Добавить")}</Submit>
        </ActionForm>
      </section>
      {rows.length > 0 && (
        <div className="adm-card overflow-x-auto p-2 sm:p-3">
          <table className="adm-table min-w-[640px]">
            <thead><tr><th>{t("Откуда")}</th><th>{t("Куда")}</th><th>{t("Добавлен")}</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.from_path}>
                  <td className="break-all font-mono text-xs">{r.from_path}</td>
                  <td className="break-all font-mono text-xs"><a href={r.to_path} target="_blank" rel="noopener" className="text-brand-500 hover:underline">{r.to_path}</a></td>
                  <td className="whitespace-nowrap text-slate-500">{fmtDate(r.created_at)}</td>
                  <td className="text-right">
                    <form action={deleteRedirectAction}>
                      <input type="hidden" name="from" value={r.from_path} />
                      <ConfirmButton message={t("Удалить редирект с {0}?", [r.from_path])} className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">{t("Удалить")}</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </ReadOnly>
    </>
  );
}

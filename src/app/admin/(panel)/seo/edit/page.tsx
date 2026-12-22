import { canChange, requireArea } from "@/lib/admin/auth";
import ReadOnly from "@/components/admin/ReadOnly";
import { listSeo, normalisePath } from "@/lib/admin/seo";
import { LANDING_GROUPS, landings } from "@/lib/admin/landings";
import { deleteSeoAction, saveSeoAction } from "../../../actions";
import { ActionForm, ConfirmButton, Submit } from "@/components/admin/AdminUI";
import PageHead from "@/components/admin/PageHead";
import { SeoTabs } from "@/components/admin/Tabs";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("SEO-тексты страницы") };
}

/** The SEO texts of one page; empty fields keep what the site writes by itself (shown greyed in the fields). */
export default async function SeoEdit({ searchParams }: { searchParams: Promise<{ path?: string }> }) {
  const t = await adminT();
  const me = await requireArea("seo");
  const want = (await searchParams).path;
  const path = want ? normalisePath(want) : "";
  const [own, all] = await Promise.all([listSeo(), landings()]);
  const o = own.find((r) => r.path === path);
  const l = all.find((x) => x.path === path);
  const v = o ?? { title: "", description: "", h1: "", intro: "", noindex: false };
  const auto = l?.auto;
  const groupLabel = l ? LANDING_GROUPS.find(([g]) => g === l.group)?.[1] : null;
  return (
    <>
      <PageHead title={o?.h1 || l?.name || t("Страница по адресу")} sub={groupLabel ? `${t(groupLabel)}${l?.count ? ` · ${t("объектов: {0}", [l.count])}` : ""}` : undefined} back={{ href: l ? `/admin/seo/?g=${l.group}` : "/admin/seo/texts/", label: l ? t("Посадочные страницы") : t("Свои тексты") }} />
      <SeoTabs at={l ? "landings" : "texts"} redirects />
      <ReadOnly when={!canChange(me, "seo")}>
      <section className="adm-card max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="adm-h2">{o ? t("Свои тексты страницы") : t("Задать свои тексты")}</h2>
          {path && <a href={path} target="_blank" rel="noopener" className="text-sm font-bold text-brand-500 hover:underline" data-tip={t("Открыть страницу на сайте в новой вкладке")}>{t("Открыть на сайте ↗")}</a>}
        </div>
        <p className="mt-1 text-sm text-slate-600">{t("Пустое поле: остаётся текст, который сайт пишет сам")}{auto ? t(" (он показан серым)") : ""}.</p>
        <ActionForm action={saveSeoAction} className="mt-4 space-y-4">
          <label className="block">
            <span className="adm-label">{t("Адрес страницы *")}</span>
            <input name="path" required defaultValue={path} readOnly={!!l} placeholder="/ru/turkey/alanya/mahmutlar/" className="adm-input font-mono text-sm read-only:text-slate-500" />
            {!l && <span className="adm-hint">{t("Скопируйте из адресной строки, можно вместе с доменом.")}</span>}
          </label>
          <label className="block">
            <span className="adm-label">Title</span>
            <input name="title" defaultValue={v.title ?? ""} placeholder={auto?.title} maxLength={120} className="adm-input" />
            <span className="adm-hint">{t("Заголовок в поиске. Лучше до 60–65 символов.")}</span>
          </label>
          <label className="block">
            <span className="adm-label">Description</span>
            <textarea name="description" rows={3} defaultValue={v.description ?? ""} placeholder={auto?.description} maxLength={300} className="adm-input" />
            <span className="adm-hint">{t("Описание в поиске. Лучше 140–160 символов.")}</span>
          </label>
          <label className="block">
            <span className="adm-label">H1</span>
            <input name="h1" defaultValue={v.h1 ?? ""} placeholder={auto?.h1} maxLength={150} className="adm-input" />
          </label>
          <label className="block">
            <span className="adm-label">{t("Вводный текст под заголовком")}</span>
            <textarea name="intro" rows={4} defaultValue={v.intro ?? ""} className="adm-input" />
          </label>
          <label className="flex items-center gap-3 text-sm font-bold text-ink">
            <input type="checkbox" name="noindex" defaultChecked={v.noindex} className="h-5 w-5 accent-brand-500" />{" "}{t("Закрыть страницу от индексации (noindex)")}</label>
          <Submit>{t("Сохранить")}</Submit>
        </ActionForm>
        {o && (
          <form action={deleteSeoAction} className="mt-5 border-t border-slate-100 pt-4">
            <input type="hidden" name="path" value={o.path} />
            <ConfirmButton message={t("Убрать свои тексты этой страницы? Вернутся тексты, которые сайт пишет сам.")} className="adm-btn adm-btn-danger px-3 py-1.5 text-xs">{t("Вернуть автоматические тексты")}</ConfirmButton>
          </form>
        )}
      </section>
      </ReadOnly>
    </>
  );
}

import { requireArea } from "@/lib/admin/auth";
import { geoOptions } from "@/lib/admin/options";
import { isCategory } from "@/lib/blog";
import { saveArticleAction } from "../../../actions";
import ArticleForm from "@/components/admin/ArticleForm";
import PageHead from "@/components/admin/PageHead";
import { adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Новая статья") };
}

export default async function NewArticle({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const t = await adminT();
  const me = await requireArea("articles", true);
  const cat = (await searchParams).cat ?? "";
  const category = isCategory(cat) ? cat : "news";
  return (
    <>
      <PageHead title={t("Новая статья")} back={{ href: "/admin/articles/", label: t("Все статьи") }} />
      <ArticleForm action={saveArticleAction} places={geoOptions(await adminLang())} values={{ category, slug: "", title: "", excerpt: "", body: "", cover: "", author: me.name, seo_title: "", seo_description: "", published: false, published_at: "", geo: "", fa: {}, de: {} }} />
    </>
  );
}

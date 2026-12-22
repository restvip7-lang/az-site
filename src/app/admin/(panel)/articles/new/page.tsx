import { requireArea } from "@/lib/admin/auth";
import { geoOptions } from "@/lib/admin/options";
import { saveArticleAction } from "../../../actions";
import ArticleForm from "@/components/admin/ArticleForm";
import PageHead from "@/components/admin/PageHead";

export const metadata = { title: "Новая статья" };

export default async function NewArticle() {
  const me = await requireArea("articles", true);
  return (
    <>
      <PageHead title="Новая статья" back={{ href: "/admin/articles/", label: "Все статьи" }} />
      <ArticleForm action={saveArticleAction} places={geoOptions()} values={{ category: "news", slug: "", title: "", excerpt: "", body: "", cover: "", author: me.name, seo_title: "", seo_description: "", published: false, published_at: "", geo: "" }} />
    </>
  );
}

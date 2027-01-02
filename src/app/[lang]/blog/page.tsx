import type { Metadata } from "next";
import { articleLangs, articlesHere, publishedArticles } from "@/lib/admin/articles";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { blogPath } from "@/lib/blog";
import { LANGS, alternates } from "@/lib/i18n";
import { setLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import CatalogHeader from "@/components/CatalogHeader";
import { ArticleCard, CategoryNav } from "@/components/blog";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { siteOg } from "@/lib/og-default";

export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const url = blogPath();
  const TITLE = tr("Блог о недвижимости в Турции: законы, районы, новости", "Turkish property blog: laws, areas, news");
  const DESC = tr("Статьи AZPO Estate о покупке недвижимости в Турции: законы и оформление, ВНЖ и гражданство, гайды по городам и районам, новости рынка.", "AZPO Estate articles on buying property in Turkey: law and paperwork, residence permit and citizenship, guides to cities and areas, market news.");
  const all = await publishedArticles();
  const langs = LANGS.filter((l) => all.some((a) => articleLangs(a).includes(l)));
  return withSeo({ title: { absolute: `${TITLE} | AZPO Estate` }, description: DESC, alternates: alternates(url, langs), openGraph: { title: TITLE, description: DESC, url, images: [siteOg()] } }, await seoFor(url));
}

export default async function Blog({ params }: Props) {
  setLang((await params).lang);
  const [all, seo] = await Promise.all([articlesHere(), seoFor(blogPath())]);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Блог", "Blog"), href: blogPath() }]} />
      <CatalogHeader eyebrow={tr("Блог AZPO", "AZPO blog")} title={seo?.h1 ?? tr("Блог о недвижимости в Турции", "Blog about property in Turkey")} sub={seo?.intro ?? tr("Как купить квартиру или виллу по закону, оформить ВНЖ и гражданство, выбрать город и район. Пишут юристы и специалисты AZPO.", "How to buy a flat or a villa by the law, get a residence permit and citizenship, choose a city and an area. Written by AZPO lawyers and specialists.")} img="/img/dest/antalya.webp" />
      <CategoryNav />
      {all.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {all.map((a, i) => <ArticleCard key={a.id} a={a} big={i === 0} />)}
        </div>
      ) : (
        <p className="rounded-[20px] bg-white p-8 text-slate-600">{tr("Статьи скоро появятся.", "Articles are coming soon.")}</p>
      )}
    </div>
  );
}

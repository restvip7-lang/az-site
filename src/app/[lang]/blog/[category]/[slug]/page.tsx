import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { articleLangs, articlesHere, publishedArticles, type ArticleRow } from "@/lib/admin/articles";
import { getAllProperties, toCard } from "@/lib/api";
import { listingPath } from "@/lib/catalog";
import { alanyaFlatPrices, eur, priceNote } from "@/lib/district-prices";
import { ALANYA_SCORES, SCORE_KEYS, scoreFor, scoreLabel } from "@/lib/district-scores";
import { CITIES, geoIn } from "@/lib/geo";
import { kmText } from "@/lib/format";
import { redirectFor, seoFor, withSeo } from "@/lib/admin/seo";
import { isArea, isAreaPage } from "@/lib/areas/slugs";
import { CATEGORY_BY_SLUG, blogPath } from "@/lib/blog";
import { lineOf } from "@/lib/contacts";
import { OG_LOCALE, alternates } from "@/lib/i18n";
import { curLang, dot, setLang, topic, tr } from "@/lib/lang";
import { photoOg } from "@/lib/og-default";
import { Markdown, outline, parseBlocks, plainText } from "@/lib/markdown";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import LeadForm from "@/components/LeadForm";
import PropertyCard from "@/components/PropertyCard";
import ScoreDots from "@/components/ScoreDots";
import AreaGuidePage, { AreasPage, areaMetadata } from "@/components/area-page";
import { ArticleCard, Cover, articleDate, readingTime } from "@/components/blog";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { Arrow } from "@/components/ui";

export const revalidate = 600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ lang: string; category: string; slug: string }> };

async function find(category: string, slug: string) {
  return (await articlesHere()).find((a) => a.category === category && a.slug === slug) ?? null;
}

/** "alanya/mahmutlar" → { city, district }, only for places the catalogue knows. */
function placeOf(a: ArticleRow) {
  const [city, district] = (a.geo ?? "").split("/");
  return city && CITIES[city] ? { city, district: district || undefined } : null;
}

/** Same section first; for a district guide, the nearest districts along the coast. */
function relatedTo(a: ArticleRow, all: ArticleRow[]) {
  const place = placeOf(a);
  const order = place ? CITIES[place.city].order ?? [] : [];
  const pos = (x: ArticleRow) => {
    const p = placeOf(x);
    const i = p && p.city === place?.city && p.district ? order.indexOf(p.district) : -1;
    const j = place?.district ? order.indexOf(place.district) : -1;
    return i < 0 || j < 0 ? 99 : Math.abs(i - j);
  };
  return all
    .filter((x) => x.id !== a.id)
    .map((x, i) => ({ x, rank: [Number(x.category !== a.category), pos(x), i] }))
    .sort((p, q) => p.rank[0] - q.rank[0] || p.rank[1] - q.rank[1] || p.rank[2] - q.rank[2])
    .slice(0, 3)
    .map((r) => r.x);
}

const describe = (a: { seo_description: string | null; excerpt: string | null; body: string }) =>
  a.seo_description || a.excerpt || plainText(a.body).replace(/\s+/g, " ").slice(0, 155).replace(/\s\S*$/, "") + "…";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category, slug } = await params;
  setLang(lang);
  if (isAreaPage(category, slug)) return areaMetadata(slug);
  const a = await find(category, slug);
  if (!a) return {};
  const url = blogPath(a.category, a.slug);
  const title = a.seo_title || a.title;
  const description = describe(a);
  return withSeo({
    title: { absolute: title.length > 55 ? title : `${title} | AZPO Estate` },
    description,
    alternates: alternates(url, articleLangs(a)),
    openGraph: {
      type: "article", title, description, url, siteName: "AZPO Estate", locale: OG_LOCALE[curLang()],
      publishedTime: a.published_at?.toISOString(), modifiedTime: a.updated_at.toISOString(),
      images: a.cover ? [{ url: photoOg(a.cover) }] : undefined,
    },
  }, await seoFor(url));
}

export default async function ArticlePage({ params }: Props) {
  const { lang, category, slug } = await params;
  setLang(lang);
  // The districts of Antalya: written in the code in both languages (src/lib/areas), prices from the catalogue.
  if (isAreaPage(category, slug)) return isArea(slug) ? <AreaGuidePage slug={slug} /> : <AreasPage />;
  const a = CATEGORY_BY_SLUG[category] ? await find(category, slug) : null;
  if (!a) {
    const to = await redirectFor(blogPath(category, slug));
    if (to) permanentRedirect(to);
    // Not translated yet: the section in this language instead of an error.
    if ((await publishedArticles()).some((x) => x.category === category && x.slug === slug)) redirect(blogPath(category));
    notFound();
  }
  const c = CATEGORY_BY_SLUG[a.category];
  const url = blogPath(a.category, a.slug);
  // Shown when the text changed well after publication (old posts rewritten for the current rules).
  const updated = a.published_at && a.updated_at.getTime() - a.published_at.getTime() > 30 * 86_400_000;
  const blocks = parseBlocks(a.body);
  const toc = outline(blocks);
  // Posts moved from WordPress often have the opening paragraph as their excerpt: show it once.
  const first = blocks.find((b) => b.t === "p");
  const squash = (t: string) => plainText(t).replace(/…$/, "").replace(/\s+/g, " ").trim();
  const lead = a.excerpt && !(first?.t === "p" && squash(first.text).startsWith(squash(a.excerpt))) ? a.excerpt : null;
  const related = relatedTo(a, await articlesHere());

  // Objects of the place the article is about: the guide ends with what can be bought there.
  const place = placeOf(a);
  const here = place ? (await getAllProperties()).filter((p) => p.city === place.city && (!place.district || p.districtSlug === place.district)) : [];
  const picks = [...here].sort((x, y) => Number(y.images.length > 0) - Number(x.images.length > 0)).slice(0, 3).map((p) => toCard(p));
  const where = place ? geoIn(place.city, place.district) : "";
  const score = place?.city === "alanya" && place.district ? scoreFor(place.district) : null;
  const prices = score ? await alanyaFlatPrices() : null;
  const pm = score && prices ? prices.by[score.slug] : null;
  const pmNote = score && prices ? priceNote(score.slug, prices) : null;

  const ld = {
    "@context": "https://schema.org",
    "@type": a.category === "news" ? "NewsArticle" : "Article",
    headline: a.title,
    description: describe(a),
    image: a.cover ? [a.cover] : undefined,
    datePublished: a.published_at?.toISOString(),
    dateModified: a.updated_at.toISOString(),
    author: { "@type": "Organization", name: a.author || "AZPO Estate", url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: absUrl(url),
    inLanguage: curLang(),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Блог", "Blog"), href: blogPath() }, { name: c.name, href: blogPath(c.slug) }, { name: a.title, href: url }]} />
      <JsonLd data={ld} />

      <article>
        <header className="mx-auto max-w-4xl text-center">
          <p className="eyebrow animate-rise text-brand-500"><Link href={blogPath(c.slug)} className="hover:underline">{c.name}</Link></p>
          <h1 className="mt-4 animate-rise text-balance text-[2rem] font-bold leading-[1.05] tracking-[-0.035em] text-ink [animation-delay:60ms] sm:text-5xl">{a.title}</h1>
          <p className="mt-5 animate-rise text-sm font-bold text-slate-500 [animation-delay:120ms]">
            <time dateTime={a.published_at?.toISOString()}>{articleDate(a.published_at)}</time>
            {updated && <> {dot(curLang())} {tr("обновлено", "updated")} <time dateTime={a.updated_at.toISOString()}>{articleDate(a.updated_at)}</time></>} {dot(curLang())} {readingTime(a.body)}{a.author ? ` ${dot(curLang())} ${a.author}` : ""}
          </p>
        </header>

        {a.cover && (
          <div className="relative mx-auto mt-8 aspect-[16/9] max-w-5xl animate-fade overflow-hidden rounded-[40px] bg-sand [animation-delay:160ms] sm:mt-10">
            <Cover src={a.cover} alt={a.title} sizes="(min-width:1024px) 1024px, 100vw" priority />
          </div>
        )}

        <div className="mx-auto mt-10 grid max-w-6xl gap-10 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 rounded-[40px] bg-white px-5 py-8 sm:px-10 sm:py-10">
            {lead && <p className="mb-8 text-pretty text-xl font-bold leading-relaxed text-ink">{lead}</p>}
            <Markdown blocks={blocks} />
          </div>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {toc.length >= 3 && (
              <nav aria-label={tr("Содержание", "Contents")} className="rounded-[20px] bg-white p-6">
                <p className="eyebrow text-brand-500">{tr("Содержание", "Contents")}</p>
                <ol className="mt-4 space-y-2.5 text-sm">
                  {toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="font-bold text-ink/80 transition-colors duration-150 hover:text-brand-500">{h.text}</a></li>)}
                </ol>
              </nav>
            )}
            {score && (
              <div className="rounded-[20px] bg-white p-6">
                <p className="eyebrow text-brand-500">{tr("Оценка района", "Area rating")}</p>
                <dl className="mt-4 space-y-3 text-sm">
                  {SCORE_KEYS.map((k) => (
                    <div key={k} className="flex items-center justify-between gap-3">
                      <dt className="font-bold text-ink/80">{scoreLabel(k)}</dt>
                      <dd><ScoreDots lang={curLang()} n={score.scores[k]} label={scoreLabel(k)} /></dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 border-t border-brand-500/10 pt-3">
                    <dt className="font-bold text-ink/80">{tr("До центра", "To the centre")}</dt>
                    <dd className="font-bold tabular-nums text-ink">{score.toCenter ? kmText(score.toCenter) : tr("в центре", "in the centre")}</dd>
                  </div>
                  {pm != null && (
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="font-bold text-ink/80">{tr("Цена м² квартир", "Price per m² of flats")}</dt>
                        <dd className="font-bold tabular-nums text-ink">{eur(pm)}</dd>
                      </div>
                      {pmNote && <p className="mt-1 text-end text-xs font-bold text-brand-500">{pmNote}</p>}
                    </div>
                  )}
                </dl>
                <Link href={`${blogPath("area-guides")}#compare`} className="mt-5 inline-flex text-sm font-bold text-brand-500 hover:underline">{tr(`Сравнить с ${ALANYA_SCORES.length - 1} другими районами →`, `Compare with ${ALANYA_SCORES.length - 1} other areas →`, { fa: `مقایسه با ${ALANYA_SCORES.length - 1} محلهٔ دیگر ←` })}</Link>
              </div>
            )}
            <div className="hatch-light rounded-[20px] bg-brand-500 p-6 text-white">
              <p className="text-xl font-bold leading-tight">{tr("Нужна консультация по вашей ситуации?", "Need advice on your situation?")}</p>
              <p className="mt-2 text-sm text-white/80">{tr("Специалист AZPO ответит в WhatsApp или Telegram.", "An AZPO specialist will answer in WhatsApp or Telegram.")}</p>
              <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn btn-sky mt-5 w-full">{tr("Написать в WhatsApp", "Write on WhatsApp")} <Arrow /></a>
            </div>
          </aside>
        </div>
      </article>

      {place && picks.length > 0 && (
        <section aria-labelledby="here-h" className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="here-h" className="flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {tr(`Недвижимость ${where}`, `Property ${where}`, { fa: `املاک ${where}` })}
            </h2>
            <Link href={listingPath(place)} className="btn btn-ghost">{tr("Все объекты", "All properties")}: {here.length} <Arrow /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{picks.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <section id="article-form" aria-labelledby="form-h" className="mt-16 grid scroll-mt-24 overflow-hidden rounded-[40px] bg-brand-500 text-white lg:grid-cols-[1.2fr_1fr]">
        <div className="hatch-light p-6 sm:p-10">
          <h2 id="form-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Подберём объект и проверим документы", "We will find a property and check its documents")}</h2>
          <p className="mt-3 max-w-lg text-pretty text-white/80">{tr("Расскажите о задаче: специалист AZPO пришлёт подборку и ответит на вопросы о покупке.", "Tell us what you need: an AZPO specialist will send a selection and answer your questions about buying.")}</p>
        </div>
        <div className="bg-brand-700/40 p-6 sm:p-10"><LeadForm form="article" dark context={lang === "fa" ? topic("fa", "Статья в блоге", a.title) : a.title} /></div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="mt-16">
          <h2 id="related-h" className="mb-6 flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {tr("Читайте также", "Read also")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ArticleCard key={r.id} a={r} />)}</div>
        </section>
      )}
    </div>
  );
}

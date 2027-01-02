import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { articleLangs, articlesHere, publishedArticles, type ArticleRow } from "@/lib/admin/articles";
import { listingPath } from "@/lib/catalog";
import { alanyaFlatPrices, eur } from "@/lib/district-prices";
import { ALANYA_SCORES, noteOf, seaOf } from "@/lib/district-scores";
import { districtName } from "@/lib/geo";
import { redirectFor, seoFor, withSeo } from "@/lib/admin/seo";
import { BLOG_CATEGORIES, CATEGORY_BY_SLUG, blogPath } from "@/lib/blog";
import { LANGS, alternates } from "@/lib/i18n";
import { comma, curLang, setLang, tr } from "@/lib/lang";
import { INDEXABLE } from "@/lib/site";
import { R } from "@/lib/routes";
import CatalogHeader from "@/components/CatalogHeader";
import { AreasBanner } from "@/components/area-page";
import { ArticleCard, CategoryNav } from "@/components/blog";
import { Breadcrumbs, Faq } from "@/components/catalog-blocks";
import DistrictCompare, { type CompareRow } from "@/components/DistrictCompare";
import { siteOg } from "@/lib/og-default";

export const revalidate = 600;
export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ category: c.slug }));
}

type Props = { params: Promise<{ lang: string; category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category } = await params;
  setLang(lang);
  const c = CATEGORY_BY_SLUG[category];
  if (!c) return {};
  const url = blogPath(c.slug);
  const rows = (await publishedArticles()).filter((a) => a.category === c.slug);
  const langs = LANGS.filter((l) => rows.some((a) => articleLangs(a).includes(l)));
  const count = (await articlesHere()).filter((a) => a.category === c.slug).length;
  return withSeo({
    title: { absolute: `${c.title} | AZPO Estate` },
    description: c.description,
    alternates: alternates(url, langs),
    // An empty section stays out of the index until it has articles.
    robots: INDEXABLE && count > 0 ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title: c.title, description: c.description, url, images: [siteOg()] },
  }, await seoFor(url));
}

/** Alanya districts for the comparison table: editorial scores plus live prices and counts of the catalogue. */
async function compareRows(guides: ArticleRow[]): Promise<CompareRow[]> {
  const prices = await alanyaFlatPrices();
  return ALANYA_SCORES.map((d) => {
    const here = prices.all.filter((p) => p.districtSlug === d.slug);
    const guide = guides.find((a) => a.geo === `alanya/${d.slug}`);
    return {
      slug: d.slug, name: districtName(d.slug), guide: guide ? blogPath(guide.category, guide.slug) : null,
      catalog: listingPath({ city: "alanya", district: d.slug }), toCenter: d.toCenter, sea: seaOf(d), note: noteOf(d),
      pm: prices.by[d.slug], count: here.length, scores: d.scores,
    };
  });
}

/** Questions people ask about choosing a district, answered from the same table. */
function compareFaq(rows: CompareRow[]) {
  const names = (test: (r: CompareRow) => boolean) => rows.filter(test).map((r) => r.name).join(comma(curLang()));
  const priced = rows.filter((r) => r.pm).sort((a, b) => a.pm! - b.pm!);
  const life5 = names((r) => r.scores.life === 5), life4 = names((r) => r.scores.life === 4), rent4 = names((r) => r.scores.rent === 4);
  const quiet = names((r) => r.scores.quiet === 5), inland = names((r) => r.sea.m > 0);
  const items = [
    {
      q: tr("В каком районе Алании лучше жить круглый год?", "Which area of Alanya is best for living all year round?"),
      a: tr(`Для постоянной жизни удобнее всего ${life5}: школы, клиники и магазины рядом и работают зимой. Немного спокойнее, но тоже с развитой инфраструктурой: ${life4}.`, `The most convenient for living all year are ${life5}: schools, clinics and shops are close and stay open in winter. A little quieter, but also with good infrastructure: ${life4}.`, { fa: `برای زندگی در تمام طول سال، ${life5} راحت‌ترین گزینه‌ها هستند: مدرسه، درمانگاه و فروشگاه نزدیک است و در زمستان هم باز می‌مانند. کمی آرام‌تر، اما همچنان با امکانات کامل: ${life4}.`, de: `Am bequemsten lebt es sich das ganze Jahr über hier: ${life5}. Schulen, Kliniken und Geschäfte sind nah und haben auch im Winter geöffnet. Etwas ruhiger, aber ebenfalls mit guter Infrastruktur: ${life4}.` }),
    },
    {
      q: tr("Где в Алании купить квартиру под аренду?", "Where in Alanya should I buy a flat to let?"),
      a: tr(`Самый стабильный спрос на аренду в центре Алании. Хорошо сдаются также ${rent4}. Для сдачи летом важны пляж и набережная рядом, для сдачи на долгий срок важнее инфраструктура.`, `Demand for rent is steadiest in the centre of Alanya. ${rent4} also let well. For summer lets a beach and a promenade nearby matter, for long lets the infrastructure matters more.`, { fa: `تقاضای اجاره در مرکز آلانیا از همه پایدارتر است. ${rent4} نیز به‌خوبی اجاره داده می‌شوند. برای اجارهٔ تابستانی، نزدیکی به ساحل و پیاده‌راه ساحلی اهمیت دارد و برای اجارهٔ بلندمدت، امکانات محله.`, de: `Am stabilsten ist die Nachfrage nach Mietwohnungen im Zentrum von Alanya. Gut vermieten lässt sich auch hier: ${rent4}. Für die Vermietung im Sommer zählen Strand und Promenade in der Nähe, für die langfristige Vermietung eher die Infrastruktur.` }),
    },
    {
      q: tr("Какие районы Алании самые тихие?", "Which areas of Alanya are the quietest?"),
      a: tr(`${quiet}. Взамен до центра дальше, а зимой там меньше открытых магазинов и кафе.`, `${quiet}. In return the centre is further away, and fewer shops and cafés stay open in winter.`, { fa: `${quiet}. در عوض، فاصله تا مرکز شهر بیشتر است و در زمستان فروشگاه‌ها و کافه‌های کمتری باز می‌مانند.`, de: `${quiet}. Dafür ist der Weg ins Zentrum weiter, und im Winter haben dort weniger Geschäfte und Cafés geöffnet.` }),
    },
    {
      q: tr("Какие районы Алании не у моря?", "Which areas of Alanya are not by the sea?"),
      a: tr(`${inland}: до пляжа оттуда от 700 м до 5 км. Джикджилли выбирают за школы, магазины и новые комплексы рядом, Тепе — за виды на море и крепость и за тишину.`, `${inland}: the beach is 700 m to 5 km away. People choose Cikcilli for its schools, shops and new complexes, and Tepe for the views of the sea and the castle and for the quiet.`, { fa: `${inland}: فاصله تا ساحل از 700 متر تا 5 کیلومتر است. جیکجیلی را به دلیل مدرسه، فروشگاه و مجتمع‌های نوساز انتخاب می‌کنند و تپه را به دلیل آرامش و چشم‌انداز دریا و قلعه.`, de: `${inland}: Von dort sind es 700 m bis 5\u00a0km zum Strand. Cikcilli wählt man wegen der Schulen, Geschäfte und neuen Wohnanlagen, Tepe wegen der Ruhe und des Blicks auf Meer und Burg.` }),
    },
  ];
  if (priced.length >= 4) {
    const cheap = priced.slice(0, 3).map((r) => `${r.name} (${eur(r.pm!)})`).join(comma(curLang()));
    const top = priced.slice(-2).reverse().map((r) => `${r.name} (${eur(r.pm!)})`).join(tr(" и ", " and "));
    items.push({
      q: tr("Где в Алании самые доступные цены на квартиры?", "Where in Alanya are flats the most affordable?"),
      a: tr(`По каталогу AZPO самый низкий средний метр в квартирах сейчас в районах ${cheap}. Дороже всего ${top}. Цены обновляются вместе с каталогом.`, `In the AZPO catalogue the lowest average price per square metre of flats is now in ${cheap}. The highest: ${top}. Prices are updated together with the catalogue.`, { fa: `طبق فهرست املاک AZPO، کمترین میانگین قیمت هر متر مربع آپارتمان اکنون در ${cheap} است. گران‌ترین محله‌ها: ${top}. قیمت‌ها همراه با فهرست املاک به‌روز می‌شوند.`, de: `Im AZPO-Katalog ist der durchschnittliche Quadratmeterpreis für Wohnungen derzeit hier am niedrigsten: ${cheap}. Am höchsten ist er hier: ${top}. Die Preise werden zusammen mit dem Katalog aktualisiert.` }),
    });
  }
  return items;
}

export default async function Category({ params }: Props) {
  const { lang, category: slug } = await params;
  setLang(lang);
  const c = CATEGORY_BY_SLUG[slug];
  if (!c) {
    // Old blog URLs (azpo.ru/ru/blog/<post>/) land here: send them to the article's new address.
    const to = await redirectFor(blogPath(slug));
    if (to) permanentRedirect(to);
    notFound();
  }
  const url = blogPath(c.slug);
  const [items, seo] = await Promise.all([articlesHere().then((all) => all.filter((a) => a.category === c.slug)), seoFor(url)]);
  const compare = c.slug === "area-guides" ? await compareRows(items) : null;
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Блог", "Blog"), href: blogPath() }, { name: c.name, href: url }]} />
      <CatalogHeader eyebrow={tr("Блог AZPO", "AZPO blog")} title={seo?.h1 ?? c.h1} sub={seo?.intro ?? c.description} img="/img/dest/antalya.webp" />
      <CategoryNav current={c.slug} />
      {compare && <AreasBanner />}
      {compare && <DistrictCompare rows={compare} />}
      {compare && items.length > 0 && (
        <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {tr("Гиды по районам Алании", "Guides to the areas of Alanya")}
        </h2>
      )}
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => <ArticleCard key={a.id} a={a} />)}
        </div>
      ) : (
        <p className="rounded-[20px] bg-white p-8 text-slate-600">{tr("В этом разделе статьи скоро появятся.", "Articles in this section are coming soon.")}</p>
      )}
      {compare && <Faq title={tr("Как выбрать район в Алании", "How to choose an area in Alanya")} items={compareFaq(compare)} />}
    </div>
  );
}

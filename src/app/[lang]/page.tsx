import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllProperties, objects, toCard, type Property } from "@/lib/api";
import { publishedArticles } from "@/lib/admin/articles";
import { FEATURES, INDEX_MIN, TYPES, geoIndex, listingPath, priceOf, select, stats, type Query } from "@/lib/catalog";
import { CITIES, cityName, districtName } from "@/lib/geo";
import { isEn, setLang, tr } from "@/lib/lang";
import { alternates } from "@/lib/i18n";
import { blogPath } from "@/lib/blog";
import { R } from "@/lib/routes";
import { REVIEWS } from "@/lib/content";
import { SERVICES } from "@/lib/services";
import { seoFor, withSeo } from "@/lib/admin/seo";
import PropertyCard from "@/components/PropertyCard";
import HeroSearch, { type HeroOptions } from "@/components/HeroSearch";
import LeadForm from "@/components/LeadForm";
import { DEST_IMG } from "@/components/CatalogHeader";
import { Faq, GeoCards } from "@/components/catalog-blocks";
import HeroVideo from "@/components/HeroVideo";
import { Cover, articleDate } from "@/components/blog";
import { ArrowDot } from "@/components/ui";
import { SectionHead } from "@/components/ui";

export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const all = await getAllProperties();
  const n = all.length;
  const title = tr("Недвижимость в Турции: квартиры и виллы у моря | AZPO Estate", "Property in Turkey: apartments and villas by the sea | AZPO Estate");
  const description = tr(
    `Купить недвижимость в Турции с AZPO Estate: ${n ? `${n} объектов` : "сотни объектов"} в Алании, Анталии и Стамбуле, юридическая проверка, гражданство и ВНЖ, сопровождение до ключей.`,
    `Buy property in Turkey with AZPO Estate: ${n ? `${n} properties` : "hundreds of properties"} in Alanya, Antalya and Istanbul, legal checks, citizenship and residence permits, support until you get the keys.`,
  );
  return withSeo({
    title: { absolute: title },
    description,
    alternates: alternates(R.home),
    openGraph: { type: "website", title, description, url: R.home },
  }, await seoFor(R.home));
}

// The texts below are functions: tr() needs the language of the request, set when the page renders.

/** Popular property types: the photos are the ones azpo.ru uses for the same set. */
const popularTypes = (): { t: string; q: Omit<Query, "page">; img: string }[] => [
  { t: tr("Купить квартиру в Турции", "Buy an apartment in Turkey"), q: { deal: "sale", type: "apartments" }, img: "/img/types/pop1.webp" },
  { t: tr("Купить виллу в Турции", "Buy a villa in Turkey"), q: { deal: "sale", type: "villas" }, img: "/img/types/pop2.webp" },
  { t: tr("Купить квартиру в Алании", "Buy an apartment in Alanya"), q: { city: "alanya", deal: "sale", type: "apartments" }, img: "/img/types/pop3.webp" },
  { t: tr("Купить квартиру в Анталии", "Buy an apartment in Antalya"), q: { city: "antalya", deal: "sale", type: "apartments" }, img: "/img/types/pop4.webp" },
  { t: tr("Виллы в Анталии", "Villas in Antalya"), q: { city: "antalya", deal: "sale", type: "villas" }, img: "/img/types/pop5.webp" },
  { t: tr("Купить виллу в Алании", "Buy a villa in Alanya"), q: { city: "alanya", deal: "sale", type: "villas" }, img: "/img/types/pop6.webp" },
];

/** Quick chips under the hero: the top landings of the spec (Б.1, item 2). */
const quickLinks = (): [string, Omit<Query, "page">][] => [
  [tr("Квартиры в Алании", "Apartments in Alanya"), { city: "alanya", deal: "sale", type: "apartments" }],
  [tr("Виллы в Алании", "Villas in Alanya"), { city: "alanya", deal: "sale", type: "villas" }],
  [tr("С видом на море", "Sea view"), { deal: "sale", type: "apartments", feature: "sea-view" }],
  [tr("На первой линии", "Beachfront"), { deal: "sale", type: "apartments", feature: "first-line" }],
  [tr("Новостройки от застройщиков", "New builds from developers"), { deal: "sale", complexes: true }],
  [tr("Под гражданство", "For citizenship"), { deal: "sale", type: "apartments", feature: "citizenship" }],
  [tr("Квартиры до 100 000 €", "Apartments up to €100,000"), { deal: "sale", type: "apartments", feature: "price-to-100000" }],
  [tr("Квартиры 1+1", "1+1 apartments"), { deal: "sale", type: "apartments", feature: "1-bedroom" }],
  [tr("Квартиры в Анталии", "Apartments in Antalya"), { city: "antalya", deal: "sale", type: "apartments" }],
  [tr("Недвижимость в Стамбуле", "Property in Istanbul"), { city: "istanbul" }],
];




const eur = (n: number | null) => (n ? `${n.toLocaleString(isEn() ? "en-GB" : "ru-RU")} €` : "");

/** Projects for the "Новостройки" block: one per district, with enough photos. */
function pickProjects(all: Property[], n: number) {
  const seen = new Set<string>();
  const out: Property[] = [];
  for (const p of all) {
    if (!p.isProject || !p.images[0] || p.photoCount < 6) continue;
    const key = `${p.city}/${p.districtSlug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length === n) break;
  }
  return out;
}

function homeFaqEn(all: Property[]) {
  const st = stats(all);
  const ala = stats(select(all, { city: "alanya" }));
  return [
    {
      q: "Can a foreigner buy property in Turkey?",
      a: "Yes. Citizens of most countries buy homes in Turkey on the same terms as locals. Ownership is registered in the land registry and confirmed by a title deed (TAPU). There are restrictions only in certain military and border zones, and AZPO's lawyers check this for every property.",
    },
    {
      q: "How much does property in Turkey cost?",
      a: `The AZPO catalogue has ${objects(st.n)} in different cities, with prices from ${priceOf(st.min)}.${st.avgM2 ? ` The average price per square metre of ready properties is about ${eur(st.avgM2)}.` : ""}${ala.min ? ` In Alanya, properties start from ${priceOf(ala.min)}.` : ""} The price depends on the distance to the sea, the view, the complex's facilities and the construction stage.`,
    },
    {
      q: "What taxes and costs come with a purchase?",
      a: "The main one-off cost is the title deed (TAPU) registration fee, about 4% of the appraised value. You also pay for the mandatory valuation, DASK earthquake insurance, a sworn translator and a notary. After the purchase there is an annual property tax and utility bills. An AZPO specialist will calculate the exact costs for a specific property.",
    },
    {
      q: "Can I get a residence permit or citizenship with a purchase?",
      a: "Yes. Owning property is a basis for a residence permit; the requirements for the property change from time to time, so it is checked before the purchase. Turkish citizenship is available when you buy property worth $400,000 or more and undertake not to sell it for three years. AZPO supports both processes.",
    },
    {
      q: "Can I buy property remotely?",
      a: "Yes. You can choose a property by video and online viewing and complete the purchase under a notarised power of attorney. AZPO takes care of the tax number, bank account, document checks and TAPU registration; you don't have to come to Turkey for the deal.",
    },
    {
      q: "Where is the best place to buy property in Turkey?",
      a: "Alanya is a favourite resort for foreign buyers: a warm sea, affordable prices and many new builds. Antalya is a big city with an airport, clinics and schools for year-round living. Istanbul is chosen for business and for citizenship. AZPO specialists will match the city and area to your goals.",
    },
  ];
}

function homeFaq(all: Property[]) {
  if (isEn()) return homeFaqEn(all);
  const st = stats(all);
  const ala = stats(select(all, { city: "alanya" }));
  return [
    {
      q: "Может ли иностранец купить недвижимость в Турции?",
      a: "Да. Граждане большинства стран, включая Россию, Казахстан и страны СНГ, покупают жильё в Турции на тех же условиях, что и местные жители. Право собственности оформляется в кадастре и подтверждается документом ТАПУ. Ограничения есть только для отдельных военных и пограничных зон: юристы AZPO проверяют это по каждому объекту.",
    },
    {
      q: "Сколько стоит недвижимость в Турции?",
      a: `В каталоге AZPO ${objects(st.n)} в разных городах, цены от ${priceOf(st.min)}.${st.avgM2 ? ` Средняя цена квадратного метра по готовым объектам около ${eur(st.avgM2)}.` : ""}${ala.min ? ` В Алании объекты начинаются от ${priceOf(ala.min)}.` : ""} Цена зависит от расстояния до моря, вида, инфраструктуры комплекса и стадии строительства.`,
    },
    {
      q: "Какие налоги и расходы есть при покупке?",
      a: "Основной разовый расход — сбор за регистрацию права собственности (ТАПУ), около 4% от стоимости объекта по оценке. Также оплачиваются обязательная оценка объекта, страховка от землетрясений DASK, присяжный переводчик и нотариус. После покупки остаются ежегодный налог на имущество и коммунальные платежи. Точный расчёт специалист AZPO сделает под конкретный объект.",
    },
    {
      q: "Можно ли получить ВНЖ или гражданство при покупке?",
      a: "Да. Собственная недвижимость — основание для вида на жительство, требования к объекту периодически меняются, поэтому его проверяют до покупки. Гражданство Турции можно получить при покупке недвижимости от $400 000 с обязательством не продавать её три года. AZPO сопровождает оба процесса.",
    },
    {
      q: "Можно ли купить недвижимость дистанционно?",
      a: "Да. Объект можно выбрать по видео и онлайн-показу, а сделку провести по нотариальной доверенности. Налоговый номер, счёт в банке, проверку документов и регистрацию ТАПУ AZPO берёт на себя; приезжать в Турцию для сделки не обязательно.",
    },
    {
      q: "Где лучше купить недвижимость в Турции?",
      a: "Алания — самый популярный у русскоязычных покупателей курорт: тёплое море, доступные цены и большой выбор новостроек. Анталия — крупный город с аэропортом, клиниками и школами для круглогодичной жизни. Стамбул выбирают для бизнеса и под гражданство. Специалисты AZPO подберут город и район под вашу задачу.",
    },
  ];
}

export default async function Home({ params }: Props) {
  setLang((await params).lang);
  const en = isEn();
  const [all, seo, articles] = await Promise.all([getAllProperties(), seoFor(R.home), en ? Promise.resolve([]) : publishedArticles().catch(() => [])]);
  const geo = geoIndex(all);
  const count = (q: Omit<Query, "page">) => select(all, q).length;
  const total = all.length || 900;

  const cities = [...geo.cities.entries()].sort((a, b) => b[1].count - a[1].count);
  const fallback: Record<string, string | undefined> = {};
  for (const p of all) if (!fallback[p.city] && p.images[0] && p.photoCount > 8) fallback[p.city] = p.images[0];

  const options: HeroOptions = {
    cities: cities.filter(([k]) => CITIES[k]).map(([k]) => ({ value: k, label: cityName(k) })),
    districts: Object.fromEntries(cities.map(([k, c]) => [k, [...c.districts]
      .map(([slug, d]) => ({ value: slug, label: `${districtName(slug, d.name)} (${d.count})` }))
      .sort((a, b) => a.label.localeCompare(b.label, en ? "en" : "ru"))])),
    types: TYPES.filter((t) => all.some((p) => p.types.includes(t.api))).map((t) => ({ value: t.slug, label: t.name, residential: t.residential })),
    features: FEATURES.filter((f) => !f.slug.startsWith("price-") && !/bedroom/.test(f.slug)).map((f) => ({ value: f.slug, label: f.label })),
  };

  const quick = quickLinks().map(([label, q]) => ({ label, href: listingPath(q), n: count(q) })).filter((l) => l.n >= INDEX_MIN);
  const latest = all.filter((p) => !p.isProject).slice(0, 8).map((p) => toCard(p));
  const projects = pickProjects(all, 4).map((p) => toCard(p));
  const projectsTotal = count({ deal: "sale", complexes: true });

  // Alanya districts with a listing photo each (spec Б.1, item 5).
  const alanya = geo.cities.get("alanya");
  const districts = [...(alanya?.districts ?? [])]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10)
    .map(([slug, d]) => ({ href: listingPath({ city: "alanya", district: slug }), label: districtName(slug, d.name), count: d.count, slug }));
  const districtImages: Record<string, string | undefined> = {};
  for (const d of districts) districtImages[d.href] = all.find((p) => p.city === "alanya" && p.districtSlug === d.slug && p.images[0] && p.photoCount > 5)?.images[0];

  const citizenship = [
    { t: cityName("alanya"), d: tr("Квартиры и виллы у моря, которые подходят под программу гражданства.", "Apartments and villas by the sea that qualify for the citizenship programme."), q: { city: "alanya", deal: "sale" as const, type: "apartments", feature: "citizenship" }, img: "/img/dest/antalya.webp" },
    { t: cityName("istanbul"), d: tr("Проекты и готовое жильё на обоих берегах Босфора.", "Projects and ready homes on both shores of the Bosphorus."), q: { city: "istanbul", deal: "sale" as const, type: "apartments", feature: "citizenship" }, img: "/img/dest/istanbul.webp" },
  ].map((c) => ({ ...c, n: count(c.q), href: listingPath(c.q) }));

  const st = stats(all);
  const alaStats = stats(select(all, { city: "alanya" }));
  const topDistricts = districts.slice(0, 4);
  const faq = homeFaq(all);
  const L = "font-bold text-brand-500 underline decoration-brand-500/30 decoration-2 underline-offset-4 transition-colors hover:decoration-brand-500";

  const posts = articles.filter((a) => a.cover).slice(0, 4);
  const sec = "mx-auto max-w-[1280px] px-4 pt-16 sm:px-6 sm:pt-24";

  return (
    <>
      {/* ───────────── Hero (azpo.ru: film in a rounded frame, AZPO, slogan, citizenship pill, search) ───────────── */}
      <section className="px-2 pt-1 sm:px-5">
        <div className="relative isolate mx-auto flex min-h-[calc(100svh-76px)] max-w-[1600px] flex-col items-center justify-center overflow-hidden rounded-[30px] px-3 pb-6 pt-12 sm:min-h-[720px] sm:rounded-[40px] sm:px-10">
          <Image src="/img/home/hero.webp" alt={tr("Стамбул, Айя-София на закате", "Istanbul, Hagia Sophia at sunset")} fill priority fetchPriority="high" sizes="100vw" quality={70} className="-z-30 object-cover" />
          <HeroVideo src="/video/hero.mp4" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(14_32_56/0.55)_0%,rgb(14_32_56/0.25)_45%,rgb(14_32_56/0.55)_100%)]" />

          <p aria-hidden className="flex animate-rise items-center gap-4 text-[28px] font-bold text-white sm:text-[40px]">
            <span className="h-px w-10 bg-white/80 sm:w-24" />AZPO<span className="h-px w-10 bg-white/80 sm:w-24" />
          </p>
          <h1 className="mt-2 max-w-4xl animate-rise text-balance text-center text-lg font-bold leading-snug text-white [animation-delay:100ms] sm:text-xl lg:text-[22px]">
            {seo?.h1 ?? tr("Недвижимость в Турции: ваш ключ к успешным инвестициям с полным сопровождением", "Property in Turkey: your key to successful investment with full support")}
          </h1>
          {/* As on azpo.ru: on hover the blue circle grows over the whole pill, the arrow slides to the right end. */}
          <Link href={R.service("citizenship")} className="group relative mt-5 flex h-12 w-64 animate-rise items-center overflow-hidden rounded-full pl-12 pr-6 font-bold text-brand-500 [animation-delay:180ms] focus-visible:outline-offset-4">
            {/* White glass in its own layer that fades out on hover, so no white rim shows around the blue fill. */}
            <span aria-hidden className="absolute inset-0 rounded-full bg-[linear-gradient(90deg,rgb(255_255_255/0.95),rgb(255_255_255/0.55))] transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none" />
            <span aria-hidden className="absolute inset-y-0 left-0 w-12 rounded-full bg-brand-500 transition-[width] duration-300 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none" />
            <span aria-hidden className="absolute inset-y-0 left-0 flex w-12 items-center justify-center text-white transition-[left] duration-300 ease-out group-hover:left-[calc(100%-3rem)] group-focus-visible:left-[calc(100%-3rem)] motion-reduce:transition-none"><ArrowDot size={20} /></span>
            <span className="relative flex-1 text-center transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">{tr("Гражданство", "Citizenship")}</span>
          </Link>
          <div className="mt-8 w-full max-w-[1300px] animate-rise [animation-delay:260ms]">
            <HeroSearch options={options} />
          </div>
        </div>
      </section>

      {/* ───────────── Quick links to the top landings (not on azpo.ru: internal links for SEO) ───────────── */}
      {quick.length > 0 && (
        <nav aria-label={tr("Популярные запросы", "Popular searches")} className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6">
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
            {quick.map((l) => (
              <li key={l.href} className="shrink-0">
                <Link href={l.href} className="inline-flex items-center gap-2 rounded-full border border-brand-500/25 bg-white px-4 py-2 text-sm text-brand-500 transition-colors hover:border-brand-500 hover:bg-brand-500 hover:text-white">
                  {l.label}<span className="text-xs tabular-nums opacity-70">{l.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* ───────────── Top searches: cities ───────────── */}
      <section className={sec}>
        <SectionHead title={tr("Топовые запросы", "Top searches")} sub={tr("Любимые направления инвесторов в недвижимость в Турции", "Investors' favourite destinations for property in Turkey")} />
        <ul className="mx-auto flex max-w-[1000px] flex-wrap justify-center gap-4 sm:gap-5">
          {cities.filter(([k]) => CITIES[k]).map(([k, c]) => {
            const img = DEST_IMG[k] ?? fallback[k];
            return (
              <li key={k} className="w-full sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]">
                <Link href={listingPath({ city: k })} className="group flex h-[88px] items-center gap-3 rounded-[20px] bg-white px-3 transition-shadow duration-300 hover:shadow-[0_14px_30px_-18px_rgb(22_52_87/0.5)]">
                  <span className="relative h-[64px] w-[64px] shrink-0 overflow-hidden rounded-[14px] bg-brand-100">
                    {img && <Image src={img} alt="" fill sizes="64px" className="object-cover transition-transform duration-500 group-hover:scale-110" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <h3 className="text-lg font-normal text-[#333]">{cityName(k)}</h3>
                    <span className="text-xs text-muted">{objects(c.count)}</span>
                  </span>
                  <span className="icon-btn !h-8 !w-8"><ArrowDot size={16} /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ───────────── Popular property types ───────────── */}
      <section className={sec}>
        <SectionHead title={tr("Самые популярные типы недвижимости", "The most popular property types")} sub={tr("Начните с выбора типа недвижимости, которая вам интересна", "Start by choosing the type of property you are interested in")} />
        <ul className="mx-auto grid max-w-[1000px] gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {popularTypes().map((c) => (
            <li key={c.t}>
              <Link href={listingPath(c.q)} className="group relative isolate flex aspect-[343/225] items-end overflow-hidden rounded-[40px] p-5">
                <Image src={c.img} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                <span className="flex w-full items-center justify-between gap-3 text-white">
                  <span className="text-[15px] font-bold leading-tight">{c.t}<span className="mt-0.5 block text-xs font-normal text-white/80">{objects(count(c.q))}</span></span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-200 group-hover:translate-x-1"><ArrowDot size={16} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────────── Latest offers ───────────── */}
      <section className={sec}>
        <SectionHead title={tr("Предложения недвижимости в Турции", "Property for sale in Turkey")} sub={tr("Новые объекты каталога AZPO", "New listings in the AZPO catalogue")} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((p) => <li key={p.id} className="reveal h-full"><PropertyCard p={p} /></li>)}
        </ul>
        <div className="mt-8 flex justify-center">
          <Link href={R.sale} className="arrow-link"><span className="dot"><ArrowDot size={20} /></span>{tr("Показать больше объектов", "Show more properties")}</Link>
        </div>
      </section>

      {/* ───────────── Free consultation ───────────── */}
      <section id="consult" className={`${sec} scroll-mt-24`}>
        <SectionHead title={tr("Запрос бесплатной консультации", "Request a free consultation")} />
        <div className="mx-auto grid max-w-[1000px] items-center gap-8 lg:grid-cols-2">
          <div className="relative hidden aspect-square max-h-[420px] overflow-hidden rounded-[40px] lg:block">
            <Image src="/img/home/contactimg.webp" alt={tr("Специалист AZPO на связи", "An AZPO specialist")} fill sizes="480px" className="object-cover" />
          </div>
          <div className="rounded-[40px] bg-white/60 p-6 sm:p-8">
            <p className="mb-5 text-center font-bold text-brand-500">{tr("Быстрая консультация", "Quick consultation")}</p>
            <LeadForm context="подбор недвижимости" />
          </div>
        </div>
      </section>

      {/* ───────────── New builds from developers ───────────── */}
      {projects.length > 0 && (
        <section className={sec}>
          <SectionHead title={tr("Новостройки от застройщиков", "New builds from developers")} sub={tr("Проекты турецких застройщиков с рассрочкой до сдачи дома", "Projects by Turkish developers, often with instalments until completion")} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((p) => <li key={p.id} className="reveal h-full"><PropertyCard p={p} /></li>)}
          </ul>
          <div className="mt-8 flex justify-center">
            <Link href={R.complexes} className="arrow-link"><span className="dot"><ArrowDot size={20} /></span>{tr("Все новостройки", "All new builds")}{projectsTotal ? ` · ${projectsTotal}` : ""}</Link>
          </div>
        </section>
      )}

      {/* ───────────── Districts of Alanya ───────────── */}
      {districts.length > 0 && (
        <section className={sec}>
          <SectionHead
            title={tr("Районы Алании", "Areas of Alanya")}
            sub={tr("У каждого района своя инфраструктура, расстояние до моря и уровень цен", "Each area has its own facilities, distance to the sea and price level")}
            action={en ? undefined : <Link href={`${blogPath("area-guides")}#compare`} className="text-sm font-bold text-brand-500 underline underline-offset-4">Сравнить районы</Link>}
          />
          <GeoCards items={districts} images={districtImages} />
        </section>
      )}

      {/* ───────────── Citizenship ───────────── */}
      <section className="px-2 pt-16 sm:px-5 sm:pt-24">
        <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[40px] bg-brand-500 px-5 py-12 text-white sm:px-10 sm:py-16">
          <div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[560px] w-[560px] animate-orbit opacity-30 sm:opacity-50">
            <Image src="/citizenship/earth.webp" alt="" fill sizes="560px" className="object-contain" />
          </div>
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-center">
            <div>
              <h2 className="text-balance text-2xl font-bold sm:text-3xl">{tr("Гражданство Турции за инвестиции в недвижимость", "Turkish citizenship by investing in property")}</h2>
              <p className="mt-4 max-w-md text-pretty text-white/85">{tr("Паспорт для всей семьи при покупке недвижимости от $400 000. Подберём объект, проверим документы и проведём через все этапы.", "A passport for the whole family when you buy property worth $400,000 or more. We will find the property, check the documents and guide you through every step.")}</p>
              <Link href={R.service("citizenship")} className="group mt-6 inline-flex h-12 items-center gap-4 rounded-full bg-white pl-1.5 pr-6 font-bold text-brand-500">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-white transition-transform group-hover:translate-x-0.5"><ArrowDot /></span>
                {tr("Как получить гражданство", "How to get citizenship")}
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {citizenship.map((c) => (
                <Link key={c.t} href={c.href} className="group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[40px] p-6">
                  <Image src={c.img} alt="" fill sizes="(max-width: 640px) 100vw, 360px" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="mb-auto w-fit rounded-full bg-white px-3 py-1 text-xs font-bold tabular-nums text-brand-500">{c.n ? tr(`${objects(c.n)} под гражданство`, `${objects(c.n)} for citizenship`) : tr("Подбор под гражданство", "Selection for citizenship")}</span>
                  <h3 className="text-2xl font-bold leading-tight">{c.t}</h3>
                  <p className="mt-2 text-pretty text-sm text-white/85">{c.d}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Services ───────────── */}
      <section className={sec} aria-labelledby="services-h">
        <SectionHead title={<span id="services-h">{tr("Сопровождаем до ключей и после", "Support until the keys and beyond")}</span>} sub={tr("Юридическая проверка, ВНЖ, гражданство и сервис после покупки", "Legal checks, residence permits, citizenship and after-sales service")} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <li key={s.slug} className="reveal">
              <Link href={R.service(s.slug)} className="group flex h-full flex-col rounded-[20px] bg-white p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgb(22_52_87/0.5)]">
                <h3 className="text-balance text-lg font-bold leading-snug text-ink">{s.name}</h3>
                <p className="mt-2 flex-1 text-pretty text-sm leading-relaxed text-slate-600">{s.short}</p>
                <span className="mt-5 inline-flex items-center gap-3 text-sm font-bold text-brand-500"><span className="icon-btn !h-8 !w-8"><ArrowDot /></span>{tr("Подробнее", "Learn more")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ───────────── Reviews ───────────── */}
      <section className={sec}>
        <SectionHead title={tr("Отзывы клиентов", "Client reviews")} />
        <div className="grid items-center gap-6 lg:grid-cols-[1.6fr_1fr]">
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 lg:mx-0 lg:px-0">
            {REVIEWS.map((r) => (
              <li key={r.name} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[46%]">
                <figure className="flex h-full flex-col rounded-[20px] bg-white p-5 shadow-[0_1px_4px_rgb(0_0_0/0.12)]">
                  <blockquote className="line-clamp-[8] flex-1 text-pretty text-[13px] leading-relaxed text-brand-700">{en ? r.textEn : r.text}</blockquote>
                  <figcaption className="mt-4 flex items-center justify-between rounded-[10px] bg-white px-3 py-2 shadow-[0_1px_4px_rgb(0_0_0/0.25)]">
                    <span>
                      <span className="block text-xs font-bold text-brand-500">{en ? r.nameEn : r.name}</span>
                      <span className="text-sm tracking-widest text-[#f5b301]" role="img" aria-label={tr("Оценка 5 из 5", "Rated 5 out of 5")}>★★★★★</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <Link href={R.reviews} className="group relative isolate mx-auto flex aspect-[4/3] w-full max-w-[420px] items-end justify-end overflow-hidden rounded-[40px] p-5">
            <Image src="/img/types/pop2.webp" alt="" fill sizes="420px" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="flex items-center gap-2 rounded-[14px] bg-brand-100/90 px-4 py-2 text-lg font-bold text-brand-500 backdrop-blur">+200 <span className="text-sm font-normal">{tr("отзывов", "reviews")}</span></span>
          </Link>
        </div>
      </section>

      {/* ───────────── AZPO Blog ───────────── */}
      {posts.length > 0 && (
        <section className={sec}>
          <SectionHead title={tr("AZPO Блог", "AZPO Blog")} />
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <Link href={blogPath(posts[0].category, posts[0].slug)} className="group relative block aspect-[4/3] overflow-hidden rounded-[40px] ring-[6px] ring-white">
              <Cover src={posts[0].cover!} alt="" sizes="(min-width:1024px) 600px, 100vw" className="transition-transform duration-700 group-hover:scale-105" />
            </Link>
            <div>
              <p className="text-lg font-bold text-brand-500">{tr("Будьте в курсе", "Stay informed")}</p>
              <ul className="mt-4 divide-y divide-line">
                {posts.map((a) => (
                  <li key={a.id}>
                    <Link href={blogPath(a.category, a.slug)} className="group flex items-start justify-between gap-4 py-4">
                      <span>
                        <span className="block font-bold leading-snug text-ink transition-colors group-hover:text-brand-500">{a.title}</span>
                        <span className="mt-1 block text-xs text-muted">{articleDate(a.published_at)}</span>
                      </span>
                      <span className="icon-btn !h-8 !w-8 mt-0.5"><ArrowDot /></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={R.blog} className="mt-4 inline-flex items-center gap-2 font-bold text-brand-500">{tr("Читать все новости", "Read all news")} <ArrowDot /></Link>
            </div>
          </div>
        </section>
      )}

      {/* ───────────── About the market (SEO text) ───────────── */}
      <section aria-labelledby="market-h" className={sec}>
        <div className="grid gap-8 rounded-[40px] bg-white p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="market-h" className="text-balance text-2xl font-bold leading-tight text-ink sm:text-3xl">{tr("Как купить недвижимость в Турции и не ошибиться", "How to buy property in Turkey without mistakes")}</h2>
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {[["25+", tr("лет на рынке Турции", "years in the Turkish market")], [`${total}+`, tr("объектов в каталоге", "properties in the catalogue")], ["3", tr("офиса: Алания, Анталия, Стамбул", "offices: Alanya, Antalya, Istanbul")], ["200+", tr("отзывов клиентов", "client reviews")]].map(([v, l]) => (
                <div key={l} className="flex flex-col-reverse rounded-[20px] bg-sand p-4">
                  <dt className="mt-1 text-sm leading-snug text-slate-600">{l}</dt>
                  <dd className="text-3xl font-bold tabular-nums text-brand-500">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {en ? (
          <div className="space-y-4 text-pretty leading-relaxed text-ink/80">
            <p>
              Turkey remains one of the clearest markets for a foreign buyer: ownership is registered in the state land registry, and you can buy both off-plan and on the resale market. The AZPO catalogue has {objects(st.n)}{st.min ? `, with prices from ${priceOf(st.min)}` : ""}. Most of the offers are on the Mediterranean coast: <Link href={listingPath({ city: "alanya" })} className={L}>property in Alanya</Link>, <Link href={listingPath({ city: "antalya" })} className={L}>Antalya</Link> and Belek, and also in <Link href={listingPath({ city: "istanbul" })} className={L}>Istanbul</Link>.
            </p>
            <p>
              Alanya is a resort with a long coastline and a wide choice of new builds. {alaStats.min ? `Properties here start from ${priceOf(alaStats.min)}. ` : ""}Popular areas are {topDistricts.map((d, i) => (
                <span key={d.href}>{i > 0 && (i === topDistricts.length - 1 ? " and " : ", ")}<Link href={d.href} className={L}>{districtName(d.slug, d.label)}</Link></span>
              ))}: each has its own facilities, distance to the sea and price level. For holidays and renting out, buyers usually pick <Link href={listingPath({ city: "alanya", deal: "sale", type: "apartments", feature: "1-bedroom" })} className={L}>1+1 apartments</Link>; for family living, 2+1 apartments and <Link href={listingPath({ city: "alanya", deal: "sale", type: "villas" })} className={L}>villas</Link>.
            </p>
            <p>
              New builds are usually sold by developers with instalments until completion, and the price at the start of construction is lower than in a finished complex. A ready home on the resale market can be seen in person, and you can move in or rent it out right away. Take a look at <Link href={R.complexes} className={L}>new builds from developers</Link> and <Link href={listingPath({ deal: "sale", type: "apartments", feature: "sea-view" })} className={L}>apartments with a sea view</Link>: these are our clients&rsquo; most popular searches.
            </p>
            <p>
              Before paying a deposit, it is important to check the title deed (TAPU), the occupancy permit (iskan), the absence of debts and encumbrances, and for new builds the developer and the contract. This is done by AZPO&rsquo;s own <Link href={R.service("due-diligence")} className={L}>legal department</Link>. A purchase of $400,000 or more gives the right to <Link href={R.service("citizenship")} className={L}>Turkish citizenship</Link>, and owning an apartment is a basis for a <Link href={R.service("residence-permit")} className={L}>residence permit</Link>. After the deal we help with renovation, furniture, rentals and utility bills.
            </p>
          </div>
          ) : (
          <div className="space-y-4 text-pretty leading-relaxed text-ink/80">
            <p>
              Турция остаётся одним из самых понятных рынков для иностранного покупателя: право собственности регистрируется в государственном кадастре, а купить жильё можно и на этапе строительства, и на вторичном рынке. В каталоге AZPO {objects(st.n)}{st.min ? `, цены от ${priceOf(st.min)}` : ""}. Больше всего предложений на Средиземноморском побережье: <Link href={listingPath({ city: "alanya" })} className={L}>недвижимость в Алании</Link>, <Link href={listingPath({ city: "antalya" })} className={L}>Анталии</Link> и Белеке, а также в <Link href={listingPath({ city: "istanbul" })} className={L}>Стамбуле</Link>.
            </p>
            <p>
              Алания — курорт с длинной береговой линией и большим выбором новостроек. {alaStats.min ? `Здесь объекты начинаются от ${priceOf(alaStats.min)}. ` : ""}Популярные районы — {topDistricts.map((d, i) => (
                <span key={d.href}>{i > 0 && (i === topDistricts.length - 1 ? " и " : ", ")}<Link href={d.href} className={L}>{districtName(d.slug, d.label)}</Link></span>
              ))}: в каждом своя инфраструктура, расстояние до моря и уровень цен. Для отдыха и сдачи в аренду чаще берут <Link href={listingPath({ city: "alanya", deal: "sale", type: "apartments", feature: "1-bedroom" })} className={L}>квартиры 1+1</Link>, для жизни с семьёй — 2+1 и <Link href={listingPath({ city: "alanya", deal: "sale", type: "villas" })} className={L}>виллы</Link>.
            </p>
            <p>
              Новостройки от застройщиков обычно продаются с рассрочкой до сдачи дома, а цена на старте строительства ниже, чем в готовом комплексе. Готовое жильё на вторичном рынке можно увидеть вживую и сразу заехать или сдавать. Посмотрите <Link href={R.complexes} className={L}>новостройки от застройщиков</Link> и <Link href={listingPath({ deal: "sale", type: "apartments", feature: "sea-view" })} className={L}>квартиры с видом на море</Link>: это самые востребованные запросы наших клиентов.
            </p>
            <p>
              Перед задатком важно проверить ТАПУ, разрешение на заселение (искан), отсутствие долгов и обременений, а у новостроек — самого застройщика и договор. Это делает собственный <Link href={R.service("due-diligence")} className={L}>юридический отдел AZPO</Link>. Покупка от $400 000 даёт право на <Link href={R.service("citizenship")} className={L}>гражданство Турции</Link>, а собственная квартира — основание для <Link href={R.service("residence-permit")} className={L}>вида на жительство</Link>. После сделки мы помогаем с ремонтом, мебелью, арендой и коммунальными платежами.
            </p>
          </div>
          )}
        </div>
      </section>

      {/* ───────────── FAQ ───────────── */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <Faq items={faq} title={tr("Частые вопросы о покупке", "Frequently asked questions about buying")} />
      </div>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllProperties, objects, plural, toCard, type Property } from "@/lib/api";
import { articlesHere } from "@/lib/admin/articles";
import { TYPED_FEATURES, FEATURE_BY_SLUG, INDEX_MIN, TYPES, geoIndex, listingPath, priceOf, select, stats, type Query } from "@/lib/catalog";
import { CITIES, cityName, districtForms, districtName } from "@/lib/geo";
import { isEn, setLang, tr, locale, curLang } from "@/lib/lang";
import { alternates } from "@/lib/i18n";
import { blogPath } from "@/lib/blog";
import { R } from "@/lib/routes";
import { REVIEWS } from "@/lib/content";
import { getTeam } from "@/lib/team";
import { BEST_MAX, homeBestIds } from "@/lib/home-best";
import { seoFor, withSeo } from "@/lib/admin/seo";
import PropertyCard from "@/components/PropertyCard";
import HeroSearch, { type HeroOptions } from "@/components/HeroSearch";
import { Faq } from "@/components/catalog-blocks";
import { Cover, articleDate } from "@/components/blog";
import { ArrowDot, SectionHead } from "@/components/ui";
import SelectionForm from "@/components/home/SelectionForm";
import { AreaPrices, BuySteps, GoalCollections, MoreLink, SafeDeal, Section, TeamStrip, type AreaRow, type Goal } from "@/components/home/sections";
import type { AiVocab } from "@/lib/ai-search";
import { money } from "@/lib/format";

export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const all = await getAllProperties();
  const n = all.length;
  const title = tr("Недвижимость в Турции: квартиры и виллы у моря | AZPO Estate", "Property in Turkey: apartments and villas by the sea | AZPO Estate");
  const description = tr(
    `Купить недвижимость в Турции с AZPO Estate: ${n ? `${n} объектов` : "сотни объектов"} в Алании, Анталии и Стамбуле, юридическая проверка, гражданство и ВНЖ, сопровождение до ключей.`,
    `Buy property in Turkey with AZPO Estate: ${n ? `${n} properties` : "hundreds of properties"} in Alanya, Antalya and Istanbul, legal checks, citizenship and residence permits, support until you get the keys.`, { fa: `خرید ملک در ترکیه با AZPO Estate: ${n ? `${n} ملک` : "صدها ملک"} در آلانیا، آنتالیا و استانبول، بررسی حقوقی، شهروندی و اقامت، همراهی تا تحویل کلید.`, de: `Immobilien in der Türkei kaufen mit AZPO Estate: ${n ? `${n} Immobilien` : "Hunderte Immobilien"} in Alanya, Antalya und Istanbul, rechtliche Prüfung, Staatsbürgerschaft und Aufenthaltserlaubnis, Begleitung bis zur Schlüsselübergabe.` },
  );
  return withSeo({
    title: { absolute: title },
    description,
    alternates: alternates(R.home),
    openGraph: { type: "website", title, description, url: R.home },
  }, await seoFor(R.home));
}

// The texts below are functions: tr() needs the language of the request, set when the page renders.

/** Quick chips under the hero: the top landings of the spec (Б.1, item 2). */
const quickLinks = (): [string, Omit<Query, "page">][] => [
  [tr("Квартиры в Алании", "Apartments in Alanya"), { city: "alanya", deal: "sale", type: "apartments" }],
  [tr("Виллы в Алании", "Villas in Alanya"), { city: "alanya", deal: "sale", type: "villas" }],
  [tr("С видом на море", "Sea view"), { deal: "sale", type: "apartments", feature: "sea-view" }],
  [tr("На первой линии", "Beachfront"), { deal: "sale", type: "apartments", feature: "first-line" }],
  [tr("Новостройки от застройщиков", "New builds from developers"), { deal: "sale", complexes: true }],
  [tr("Под гражданство", "For citizenship"), { deal: "sale", feature: "citizenship" }],
  [tr("Квартиры до 100 000 €", "Apartments up to €100,000"), { deal: "sale", type: "apartments", feature: "price-to-100000" }],
  [tr("Квартиры 1+1", "1+1 apartments"), { deal: "sale", type: "apartments", feature: "1-bedroom" }],
  [tr("Квартиры в Анталии", "Apartments in Antalya"), { city: "antalya", deal: "sale", type: "apartments" }],
  [tr("Недвижимость в Стамбуле", "Property in Istanbul"), { city: "istanbul" }],
];




const eur = (n: number | null) => (n ? `${n.toLocaleString(locale())} €` : "");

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

/** "Лучшие предложения недели" after the managers' picks (admin: Объекты → Лучшие на главной): ready homes
 * with a sea view or for citizenship first, one per district, with enough photos. */
function pickBest(all: Property[], n: number) {
  if (n <= 0) return [];
  const score = (p: Property) => (FEATURE_BY_SLUG["sea-view"].test(p) ? 2 : 0) + (FEATURE_BY_SLUG.citizenship.test(p) ? 1 : 0);
  const pool = all.filter((p) => !p.isProject && p.images[0] && p.photoCount >= 6).sort((a, b) => score(b) - score(a) || b.id - a.id);
  const seen = new Set<string>();
  const out: Property[] = [];
  for (const p of pool) {
    const key = p.districtSlug ?? p.city;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length === n) break;
  }
  return out;
}

// Card photo widths in the home carousels: a card is 82% of a phone screen, a quarter of the page on desktop.
const CAROUSEL = "(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 320px";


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
      a: "The main one-off cost is the title deed (TAPU) registration fee, 4% of the price in the deed. By law the buyer and the seller pay half each, but in practice the buyer often pays it all. You also pay the land registry's service charge, DASK earthquake insurance, a sworn interpreter and a notary. After the purchase there is an annual property tax and utility bills. An AZPO specialist will calculate the exact costs for a specific property.",
    },
    {
      q: "Can I get a residence permit or citizenship with a purchase?",
      a: "Yes. A home with a deed price of $200,000 or more is a basis for a residence permit, if its neighbourhood is not closed to new permits for foreigners, so it is checked before the purchase. Turkish citizenship is available when you buy property worth $400,000 or more and undertake not to sell it for three years. AZPO supports both processes.",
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

function homeFaqFa(all: Property[]) {
  const st = stats(all);
  const ala = stats(select(all, { city: "alanya" }));
  return [
    {
      q: "آیا ایرانی‌ها می‌توانند در ترکیه ملک بخرند؟",
      a: "بله. شهروندان ایران مطابق مقررات عمومی مربوط به خارجی‌ها در ترکیه ملک می‌خرند. مالکیت در ادارهٔ ثبت به ثبت می‌رسد و با سند مالکیت (تاپو) تأیید می‌شود. محدودیت فقط مناطق نظامی و برخی مناطق مرزی را در بر می‌گیرد: وکلای AZPO این موضوع را برای هر ملک بررسی می‌کنند.",
    },
    {
      q: "قیمت ملک در ترکیه چقدر است؟",
      a: `در فهرست املاک AZPO ${objects(st.n)} در شهرهای مختلف وجود دارد و قیمت‌ها از ${priceOf(st.min)} شروع می‌شود.${st.avgM2 ? ` میانگین قیمت هر متر مربع در املاک آماده حدود ${money(st.avgM2)} است.` : ""}${ala.min ? ` در آلانیا قیمت از ${priceOf(ala.min)} شروع می‌شود.` : ""} قیمت به فاصله تا دریا، چشم‌انداز، امکانات مجتمع و مرحلهٔ ساخت بستگی دارد.`,
    },
    {
      q: "هزینه‌ها و مالیات خرید چقدر است؟",
      a: "هزینهٔ اصلی عوارض انتقال سند است: 4 درصد از قیمت قرارداد. طبق قانون نیمی از آن بر عهدهٔ خریدار و نیمی بر عهدهٔ فروشنده است، اما در عمل اغلب خریدار همهٔ آن را می‌پردازد. خدمات ادارهٔ ثبت، بیمهٔ زلزله (داسک)، مترجم رسمی و دفتر اسناد رسمی نیز به این مبلغ اضافه می‌شود. پس از خرید، مالیات سالانهٔ ملک و قبض‌ها باقی می‌ماند. کارشناس AZPO هزینهٔ دقیق را برای ملک موردنظر شما محاسبه می‌کند.",
    },
    {
      q: "آیا با خرید ملک می‌توان اقامت یا شهروندی گرفت؟",
      a: "بله. خانه‌ای که قیمت آن در سند تاپو حداقل 200,000 دلار باشد، مبنای درخواست اقامت است، به شرطی که محله برای اقامت جدید خارجی‌ها بسته نباشد؛ به همین دلیل ملک را پیش از خرید بررسی می‌کنیم. شهروندی ترکیه با خرید ملک از 400,000 دلار و تعهد به نفروختن آن تا سه سال امکان‌پذیر است. AZPO هر دو پرونده را پیگیری می‌کند.",
    },
    {
      q: "آیا می‌توان از راه دور ملک خرید؟",
      a: "بله. ملک را با ویدیو و بازدید آنلاین انتخاب می‌کنید و معامله با وکالت‌نامهٔ رسمی انجام می‌شود. AZPO دریافت شمارهٔ مالیاتی، افتتاح حساب بانکی، بررسی مدارک و ثبت سند تاپو را پیگیری می‌کند؛ برای معامله سفر به ترکیه لازم نیست.",
    },
    {
      q: "بهترین شهر ترکیه برای خرید خانه کدام است؟",
      a: "استانبول را بیشتر برای کار، سرمایه‌گذاری و شهروندی انتخاب می‌کنند. آلانیا شهری ساحلی و آرام با دریای گرم، قیمت‌های مناسب و پروژه‌های نوساز فراوان است. آنتالیا شهری بزرگ با فرودگاه، بیمارستان و مدرسه است و برای زندگی در تمام طول سال مناسب است. کارشناسان AZPO شهر و محله را بر اساس هدف شما پیشنهاد می‌کنند.",
    },
  ];
}

function homeFaqDe(all: Property[]) {
  const st = stats(all);
  const ala = stats(select(all, { city: "alanya" }));
  return [
    {
      q: "Können Ausländer in der Türkei Immobilien kaufen?",
      a: "Ja. Bürger der meisten Länder, auch aus Deutschland, Österreich und der Schweiz, kaufen in der Türkei zu denselben Bedingungen wie Einheimische. Das Eigentum wird im Grundbuchamt eingetragen und durch die Eigentumsurkunde Tapu bestätigt. Einschränkungen gibt es nur in einzelnen Militär- und Grenzgebieten: Die AZPO-Juristen prüfen das für jede Immobilie.",
    },
    {
      q: "Was kosten Immobilien in der Türkei?",
      a: `Im AZPO-Katalog stehen ${objects(st.n)} in verschiedenen Städten, die Preise beginnen bei ${priceOf(st.min)}.${st.avgM2 ? ` Der durchschnittliche Quadratmeterpreis fertiger Immobilien liegt bei etwa ${eur(st.avgM2)}.` : ""}${ala.min ? ` In Alanya beginnen die Preise bei ${priceOf(ala.min)}.` : ""} Der Preis hängt von der Entfernung zum Meer, der Aussicht, der Ausstattung der Wohnanlage und dem Baufortschritt ab.`,
    },
    {
      q: "Welche Steuern und Kosten fallen beim Kauf an?",
      a: "Der größte einmalige Posten ist die Gebühr für die Eintragung des Eigentums (Tapu): 4\u00a0% des Preises im Kaufvertrag, vergleichbar mit der deutschen Grunderwerbsteuer. Nach dem Gesetz zahlen Käufer und Verkäufer je die Hälfte, in der Praxis zahlt oft der Käufer alles. Hinzu kommen die Gebühren des Grundbuchamts, die DASK-Erdbebenversicherung, ein vereidigter Dolmetscher und der Notar. Nach dem Kauf bleiben die jährliche Grundsteuer und die Nebenkosten. Die genauen Kosten für Ihre Immobilie berechnet ein AZPO-Experte.",
    },
    {
      q: "Bekommt man mit dem Kauf eine Aufenthaltserlaubnis oder die Staatsbürgerschaft?",
      a: "Ja, wenn die Bedingungen erfüllt sind. Eine Wohnimmobilie mit einem Preis in der Tapu ab 200.000\u00a0$ ist die Grundlage für eine Aufenthaltserlaubnis, sofern das Viertel nicht für neue Anträge von Ausländern gesperrt ist. Deshalb wird die Immobilie vor dem Kauf geprüft. Die türkische Staatsbürgerschaft ist beim Kauf ab 400.000\u00a0$ möglich, wenn Sie sich verpflichten, die Immobilie drei Jahre lang nicht zu verkaufen. AZPO begleitet beide Verfahren.",
    },
    {
      q: "Kann man aus der Ferne kaufen?",
      a: "Ja. Sie wählen die Immobilie per Video und Online-Besichtigung aus, und der Kauf läuft über eine notarielle Vollmacht. Steuernummer, Bankkonto, Prüfung der Unterlagen und Eintragung der Tapu übernimmt AZPO; für den Kauf müssen Sie nicht in die Türkei reisen.",
    },
    {
      q: "Wo kauft man in der Türkei am besten?",
      a: "Alanya ist ein Badeort mit warmem Meer, erschwinglichen Preisen und vielen Neubauten. Antalya ist eine Großstadt mit Flughafen, Kliniken und Schulen und eignet sich für das ganze Jahr. Istanbul wählen Käufer für Geschäfte und für die Staatsbürgerschaft. Die AZPO-Experten finden die Stadt und den Stadtteil, die zu Ihrem Ziel passen.",
    },
  ];
}

function homeFaq(all: Property[]) {
  if (isEn()) return homeFaqEn(all);
  if (curLang() === "fa") return homeFaqFa(all);
  if (curLang() === "de") return homeFaqDe(all);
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
      a: "Основной разовый расход — сбор за регистрацию права собственности (ТАПУ), 4% от цены в договоре. По закону его платят пополам покупатель и продавец, но на практике часто всё платит покупатель. Также оплачиваются услуги кадастра, страховка от землетрясений DASK, присяжный переводчик и нотариус. После покупки остаются ежегодный налог на имущество и коммунальные платежи. Точный расчёт специалист AZPO сделает под конкретный объект.",
    },
    {
      q: "Можно ли получить ВНЖ или гражданство при покупке?",
      a: "Да. Жильё с ценой в ТАПУ от $200 000 — основание для вида на жительство, если квартал не закрыт для новых ВНЖ иностранцев, поэтому объект проверяют до покупки. Гражданство Турции можно получить при покупке недвижимости от $400 000 с обязательством не продавать её три года. AZPO сопровождает оба процесса.",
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
  const [all, seo, articles] = await Promise.all([getAllProperties(), seoFor(R.home), articlesHere().catch(() => [])]);
  const geo = geoIndex(all);
  const count = (q: Omit<Query, "page">) => select(all, q).length;
  const total = all.length || 900;

  const cities = [...geo.cities.entries()].sort((a, b) => b[1].count - a[1].count);

  // Exclusives join the search once there are any.
  const searchFeatures = [
    ...(all.some((p) => p.exclusive) ? [FEATURE_BY_SLUG.exclusive] : []),
    ...TYPED_FEATURES.filter((f) => !f.slug.startsWith("price-") && !/bedroom/.test(f.slug)),
  ];
  const options: HeroOptions = {
    cities: cities.filter(([k]) => CITIES[k]).map(([k]) => ({ value: k, label: cityName(k) })),
    districts: Object.fromEntries(cities.map(([k, c]) => [k, [...c.districts]
      .map(([slug, d]) => ({ value: slug, label: `${districtName(slug, d.name)} (${d.count})` }))
      .sort((a, b) => a.label.localeCompare(b.label, curLang()))])),
    types: TYPES.filter((t) => all.some((p) => p.types.includes(t.api))).map((t) => ({ value: t.slug, label: t.name, residential: t.residential })),
    features: searchFeatures.map((f) => ({ value: f.slug, label: f.label })),
  };

  const quick = quickLinks().map(([label, q]) => ({ label, href: listingPath(q), n: count(q) })).filter((l) => l.n >= INDEX_MIN);
  // Managers' picks first (those still on sale), the free places filled by the automatic choice.
  const picked = (await homeBestIds()).map((id) => all.find((p) => p.id === id)).filter((p): p is Property => !!p);
  const best = [...picked, ...pickBest(all.filter((p) => !picked.includes(p)), BEST_MAX - picked.length)].map((p) => toCard(p));
  const projects = pickProjects(all, 4).map((p) => toCard(p));
  const projectsTotal = count({ deal: "sale", complexes: true });
  const photoOf = (q: Omit<Query, "page">) => select(all, q).find((p) => p.images[0] && p.photoCount > 5)?.images[0];

  // The words the hero search understands: cities and districts in all their spellings, types, features.
  const vocab: AiVocab = {
    cities: cities.filter(([k]) => CITIES[k]).map(([k]) => ({ slug: k, label: cityName(k), forms: [CITIES[k].ru, CITIES[k].in, CITIES[k].en, cityName(k)] })),
    districts: cities.flatMap(([k, c]) => [...c.districts].map(([slug, d]) => ({ slug, city: k, label: districtName(slug, d.name), forms: [...districtForms(slug, d.name), districtName(slug, d.name)] }))),
    types: TYPES.filter((t) => all.some((p) => p.types.includes(t.api))).map((t) => ({ slug: t.slug, label: t.name, residential: t.residential })),
    features: searchFeatures.map((f) => ({ slug: f.slug, label: f.label })),
  };

  // Each collection gets its own picture from the catalogue, chosen by what it is about: a photo is used once, and a
  // district already shown is skipped while another one fits. Investment and citizenship lead with the dearest projects.
  const pricey = (p: Property) => (p.isProject ? 1e9 : 0) + (p.priceEur ?? 0);
  const usedPhotos = new Set<string>();
  const usedAreas = new Set<string>();
  const goalPhoto = (q: Omit<Query, "page">, rank: (p: Property) => number) => {
    const pool = select(all, q)
      .filter((p) => p.images[0] && p.photoCount > 5 && !usedPhotos.has(p.images[0]))
      .sort((a, b) => rank(b) - rank(a) || b.photoCount - a.photoCount);
    const p = pool.find((x) => !usedAreas.has(x.districtSlug ?? x.city)) ?? pool[0];
    if (!p) return undefined;
    usedPhotos.add(p.images[0]);
    usedAreas.add(p.districtSlug ?? p.city);
    return p.images[0];
  };
  const goals: Goal[] = ([
    [tr("Для гражданства", "For citizenship"), tr("Объекты от $400 000 под программу гражданства", "Properties from $400,000 that qualify for citizenship"), { deal: "sale", feature: "citizenship" }, "/img/types/pop2.webp", pricey],
    [tr("Под ВНЖ", "For a residence permit"), tr("Подходят для вида на жительство в Турции", "Suitable for a Turkish residence permit"), { deal: "sale", feature: "residence-permit" }, "/img/types/pop3.webp", (p) => (p.isProject ? 1 : 0)],
    [tr("Для инвестиций и аренды", "For investment and renting out"), tr("Рост цены и доход от сдачи", "Price growth and rental income"), { deal: "sale", feature: "investment" }, "/img/types/pop4.webp", pricey],
    [tr("Первая линия у моря", "Beachfront"), tr("Между домом и пляжем только набережная", "Only a promenade between the house and the beach"), { deal: "sale", type: "apartments", feature: "first-line" }, "/img/types/pop1.webp", () => 0],
    [tr("До 100 000 €", "Up to €100,000"), tr("Недорогой вход на рынок Турции", "An affordable way into the Turkish market"), { deal: "sale", type: "apartments", feature: "price-to-100000" }, "/img/types/pop5.webp", () => 0],
    [tr("Для жизни с семьёй", "For family life"), tr("Квартиры 2+1 для круглогодичной жизни", "2+1 apartments for year-round living"), { deal: "sale", type: "apartments", feature: "2-bedrooms" }, "/img/types/pop6.webp", (p) => (p.isProject ? 0 : 1)],
  ] as [string, string, Omit<Query, "page">, string, (p: Property) => number][])
    .map(([title, note, q, img, rank]) => ({ title, note, q, img, rank, n: count(q) }))
    .filter((g) => g.n >= INDEX_MIN)
    .map(({ title, note, q, img, rank, n }) => ({ title, note, href: listingPath(q), n, img: goalPhoto(q, rank) ?? img }));

  const areaRows = (city: string, n: number): AreaRow[] => [...(geo.cities.get(city)?.districts ?? [])]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, n)
    .map(([slug, d]) => {
      const q = { city, district: slug };
      const st = stats(select(all, q));
      return { href: listingPath(q), name: districtName(slug, d.name), city: cityName(city), n: d.count, from: st.min?.price ? { value: st.min.price, currency: st.min.currency } : null, m2: st.avgM2, img: photoOf(q) };
    });
  const areas = [...areaRows("alanya", 6), ...areaRows("antalya", 3)];
  const cityPills = cities.filter(([k]) => CITIES[k]).map(([k, c]) => ({ href: listingPath({ city: k }), label: cityName(k), n: c.count }));
  // The leader first (the strip keeps the first card in place), then the rest in the admin's order.
  const team = (await getTeam()).filter((m) => m.onHome && m.photo).sort((a, b) => Number(b.leader) - Number(a.leader));
  const facts: [string, string, boolean?][] = [
    ["2003", tr("год основания компании", "the year the company was founded")],
    [`${total}+`, tr("объектов в каталоге", "properties in the catalogue"), true],
    ["2", tr("офиса: Алания и Анталия", "offices: Alanya and Antalya")],
    [tr("4,7–5,0", "4.7–5.0"), tr("оценка офисов на Google Картах", "office rating on Google Maps")],
  ];

  const citizenship = [
    { t: cityName("alanya"), d: tr("Квартиры и виллы у моря, которые подходят под программу гражданства.", "Apartments and villas by the sea that qualify for the citizenship programme."), q: { city: "alanya", deal: "sale" as const, feature: "citizenship" }, img: "/img/dest/alanya.webp" },
    { t: cityName("antalya"), d: tr("Квартиры в Ларе, Коньяалты и центре большого города у моря.", "Apartments in Lara, Konyaaltı and the centre of a big city by the sea."), q: { city: "antalya", deal: "sale" as const, feature: "citizenship" }, img: "/img/dest/antalya.webp" },
  ].map((c) => ({ ...c, n: count(c.q), href: listingPath(c.q) }));

  const st = stats(all);
  const alaStats = stats(select(all, { city: "alanya" }));
  const topDistricts = [...(geo.cities.get("alanya")?.districts ?? [])]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 4)
    .map(([slug, d]) => ({ href: listingPath({ city: "alanya", district: slug }), label: districtName(slug, d.name), slug }));
  const faq = homeFaq(all);
  const L = "font-bold text-brand-500 underline decoration-brand-500/30 decoration-2 underline-offset-4 transition-colors hover:decoration-brand-500";

  const posts = articles.filter((a) => a.cover).slice(0, 3);
  const sec = "mx-auto max-w-[1280px] px-4 pt-14 sm:px-6 sm:pt-24";

  return (
    <>
      {/* ───────────── Hero: photo of Alanya, title and facts at the bottom left, search as one row along the bottom ───────────── */}
      <section className="px-2 pt-1 sm:px-5">
        {/* On a phone the photo holds the title and the search card overlaps its bottom edge; on a computer the photo
            covers the whole block and the search sits in the flow under the facts, so extra filters push the title up
            instead of covering it. */}
        <div className="relative isolate mx-auto flex max-w-[1600px] flex-col lg:min-h-[740px] lg:justify-end lg:px-14 lg:pb-10">
          <div className="relative isolate flex min-h-[400px] flex-col justify-end px-5 pb-20 pt-16 sm:min-h-[460px] sm:px-10 lg:static lg:min-h-0 lg:px-0 lg:pb-0">
            <div className="absolute inset-0 -z-10 overflow-hidden rounded-[30px] sm:rounded-[40px]">
              <Image src="/img/dest/alanya.webp" alt={tr("Алания, вид на пляж и город", "Alanya, the beach and the town")} fill priority fetchPriority="high" sizes="100vw" quality={70} className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(14_32_56/0.15)_0%,rgb(14_32_56/0.25)_35%,rgb(14_32_56/0.82)_100%)]" />
            </div>
            <p className="animate-rise text-xs font-bold uppercase tracking-[0.18em] text-white/90 sm:text-sm">{tr("AZPO Estate · Алания и Анталия", "AZPO Estate · Alanya and Antalya")}</p>
            <h1 className="mt-3 max-w-3xl animate-rise text-balance text-[32px] font-bold leading-[1.08] text-white [animation-delay:80ms] sm:text-5xl lg:text-[56px]">
              {seo?.h1 ?? tr("Недвижимость в Турции с полным сопровождением", "Property in Turkey with full support")}
            </h1>
            {/* The figures lead to the pages behind them: quiet on the photo, a light plate under the cursor. */}
            <ul className="mt-4 -ms-2 grid max-w-md animate-rise grid-cols-[repeat(3,auto)] text-white [animation-delay:160ms] sm:-ms-3 sm:flex sm:max-w-none sm:gap-x-2">
              {([
                [tr("с 2003", "since 2003"), tr("года на рынке", "in the market"), `${R.about}#company`],
                [String(total), tr(plural(total, ["объект", "объекта", "объектов"]) + " в каталоге", "properties listed"), R.sale],
                [tr("2 офиса", "2 offices"), tr("Алания и Анталия", "Alanya and Antalya"), `${R.contacts}#offices`],
              ] as const).map(([a, b, href]) => (
                <li key={href}>
                  <Link href={href} className="group block h-full rounded-[16px] px-2 py-2.5 ring-1 ring-transparent transition-[background-color,box-shadow,scale] duration-200 ease-out hover:bg-white/15 hover:ring-white/30 focus-visible:bg-white/15 focus-visible:outline-2 focus-visible:outline-white active:scale-[0.98] sm:px-3">
                    <span className="flex items-center gap-1">
                      <b className="whitespace-nowrap text-lg leading-none tabular-nums min-[360px]:text-xl sm:text-[28px]">{a}</b>
                      <ArrowDot className="h-3.5 w-3.5 shrink-0 max-[359px]:hidden opacity-70 transition-[translate,opacity] duration-200 ease-out group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:opacity-100 sm:h-5 sm:w-5" />
                    </span>{" "}
                    <span className="mt-1 block text-xs leading-snug text-white/80 transition-colors duration-200 group-hover:text-white sm:text-[13px]">{b}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative z-10 -mt-16 px-2 sm:px-6 lg:mt-10 lg:px-0 animate-rise [animation-delay:240ms]">
            <HeroSearch options={options} vocab={vocab} />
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
                  {l.label}<span className="text-xs tabular-nums opacity-90">{l.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* ───────────── Best offers of the week (managers pick them in the admin) ───────────── */}
      {best.length > 0 && (
        <Section title={tr("Лучшие предложения недели", "Best offers of the week")} sub={tr("Объекты, которые эксперты AZPO советуют посмотреть первыми", "Properties AZPO experts suggest you see first")}>
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {best.map((p, i) => <li key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><PropertyCard p={p} priority={i === 0} sizes={CAROUSEL} /></li>)}
          </ul>
          <MoreLink href={R.sale}>{tr("Весь каталог", "The whole catalogue")} · {total}</MoreLink>
        </Section>
      )}

      {/* ───────────── Collections by purpose ───────────── */}
      {goals.length > 0 && (
        <Section title={tr("Подборки под вашу цель", "Collections for your goal")} sub={tr("Начните с того, зачем вы покупаете", "Start with why you are buying")}>
          <GoalCollections goals={goals} />
        </Section>
      )}

      {/* ───────────── Cities and areas with prices ───────────── */}
      {areas.length > 0 && (
        <Section title={tr("Районы и цены", "Areas and prices")} sub={tr("Сколько стоит жильё в популярных районах Алании и Анталии", "What homes cost in the popular areas of Alanya and Antalya")}>
          <AreaPrices cities={cityPills} areas={areas} compareHref={en ? undefined : `${blogPath("area-guides")}#compare`} />
        </Section>
      )}

      {/* ───────────── New builds from developers ───────────── */}
      {projects.length > 0 && (
        <section className={sec}>
          <SectionHead title={tr("Новостройки от застройщиков", "New builds from developers")} sub={tr("Проекты турецких застройщиков с рассрочкой до сдачи дома", "Projects by Turkish developers, often with instalments until completion")} />
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {projects.map((p) => <li key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><PropertyCard p={p} sizes={CAROUSEL} /></li>)}
          </ul>
          <div className="mt-8 flex justify-center">
            <Link href={R.complexes} className="arrow-link"><span className="dot"><ArrowDot size={20} /></span>{tr("Все новостройки", "All new builds")}{projectsTotal ? ` · ${projectsTotal}` : ""}</Link>
          </div>
        </section>
      )}

      {/* ───────────── How a purchase goes ───────────── */}
      <Section title={tr("Как проходит покупка", "How the purchase goes")} sub={tr("Шесть шагов от заявки до ключей, на каждом с вами эксперт AZPO", "Six steps from the request to the keys, with an AZPO expert at each")}>
        <BuySteps />
      </Section>

      {/* ───────────── Citizenship ───────────── */}
      <section className="px-2 pt-16 sm:px-5 sm:pt-24">
        <div className="relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[40px] bg-brand-500 px-5 py-12 text-white sm:px-10 sm:py-16">
          <div aria-hidden className="absolute -end-40 -top-40 -z-10 h-[560px] w-[560px] animate-orbit opacity-30 sm:opacity-50">
            <Image src="/citizenship/earth.webp" alt="" fill sizes="560px" className="object-contain" />
          </div>
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-center">
            <div>
              <h2 className="text-balance text-2xl font-bold sm:text-3xl">{tr("Гражданство Турции за инвестиции в недвижимость", "Turkish citizenship by investing in property")}</h2>
              <p className="mt-4 max-w-md text-pretty text-white/85">{tr("Паспорт для всей семьи при покупке недвижимости от $400 000. Подберём объект, проверим документы и проведём через все этапы.", "A passport for the whole family when you buy property worth $400,000 or more. We will find the property, check the documents and guide you through every step.")}</p>
              <Link href={R.service("citizenship")} className="btn group mt-6 bg-white text-brand-700 shadow-[0_12px_28px_-14px_rgb(0_0_0/0.6)] hover:bg-brand-50">
                {tr("Как получить гражданство", "How to get citizenship")}
                <ArrowDot className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {citizenship.map((c) => (
                <Link key={c.t} href={c.href} className="reveal group relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[40px] p-6">
                  <Image src={c.img} alt="" fill sizes="(max-width: 640px) 100vw, 360px" className="-z-20 object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="mb-auto w-fit rounded-full bg-white px-3 py-1 text-xs font-bold tabular-nums text-brand-500">{c.n ? tr(`${objects(c.n)} под гражданство`, `${objects(c.n)} for citizenship`, { fa: `${objects(c.n)} برای شهروندی`, de: `${objects(c.n)} für die Staatsbürgerschaft` }) : tr("Подбор под гражданство", "Selection for citizenship")}</span>
                  <h3 className="text-2xl font-bold leading-tight">{c.t}</h3>
                  <p className="mt-2 text-pretty text-sm text-white/85">{c.d}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Safe deal ───────────── */}
      <section className={sec}>
        <SafeDeal facts={facts} />
      </section>

      {/* ───────────── Personal selection (the lead form of the home page) ───────────── */}
      <section id="consult" className="scroll-mt-24 px-2 pt-14 sm:px-5 sm:pt-24">
        <div className="mx-auto max-w-[1600px]"><SelectionForm /></div>
      </section>

      {/* ───────────── Team ───────────── */}
      {team.length > 0 && (
        <Section title={tr("Эксперты AZPO", "AZPO experts")} sub={tr("Работаем в Турции с 2003 года, офисы в Алании и Анталии", "In Turkey since 2003, offices in Alanya and Antalya")}>
          <TeamStrip people={team} />
        </Section>
      )}

      {/* ───────────── Reviews ───────────── */}
      <section className={sec}>
        <SectionHead title={tr("Отзывы клиентов", "Client reviews")} />
        <div className="grid items-center gap-6 lg:grid-cols-[1.6fr_1fr]">
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 lg:mx-0 lg:px-0">
            {REVIEWS.map((r) => (
              <li key={r.name} className="reveal w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[46%]">
                <figure className="flex h-full flex-col rounded-[20px] bg-white p-5 shadow-[0_1px_4px_rgb(0_0_0/0.12)]">
                  <blockquote className="line-clamp-[8] flex-1 text-pretty text-[13px] leading-relaxed text-brand-700">{tr(r.text, r.textEn)}</blockquote>
                  <figcaption className="mt-4 flex items-center justify-between rounded-[10px] bg-white px-3 py-2 shadow-[0_1px_4px_rgb(0_0_0/0.25)]">
                    <span>
                      <span className="block text-xs font-bold text-brand-500">{tr(r.name, r.nameEn)}</span>
                      <span className="text-sm tracking-widest text-[#f5b301]" role="img" aria-label={tr("Оценка 5 из 5", "Rated 5 out of 5")}>★★★★★</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <Link href={R.reviews} className="group relative isolate mx-auto flex aspect-[4/3] w-full max-w-[420px] items-end justify-end overflow-hidden rounded-[40px] p-5">
            <Image src="/img/types/pop2.webp" alt="" fill sizes="420px" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
            <span className="flex items-center gap-2 rounded-[14px] bg-white/95 px-4 py-2 text-lg font-bold text-ink backdrop-blur"><span className="text-[#f5b301]" aria-hidden>★</span>{tr("4,7–5,0", "4.7–5.0")} <span className="text-sm font-normal text-muted-ink">{tr("на Google Картах", "on Google Maps")}</span></span>
          </Link>
        </div>
      </section>

      {/* ───────────── AZPO Blog ───────────── */}
      {posts.length > 0 && (
        <section className={sec}>
          <SectionHead title={tr("Новости и статьи", "News and articles")} />
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <Link href={blogPath(posts[0].category, posts[0].slug)} tabIndex={-1} aria-hidden className="group relative block aspect-[4/3] overflow-hidden rounded-[40px] ring-[6px] ring-white">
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
                        <span className="mt-1 block text-xs text-muted-ink">{articleDate(a.published_at)}</span>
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
          ) : curLang() === "de" ? (
          <div className="space-y-4 text-pretty leading-relaxed text-ink/80">
            <p>
              Für ausländische Käufer gehört die Türkei zu den übersichtlichsten Märkten: Das Eigentum wird im staatlichen Grundbuchamt eingetragen, und kaufen kann man sowohl im Bau als auch am Zweitmarkt. Im AZPO-Katalog stehen {objects(st.n)}{st.min ? `, Preise ab ${priceOf(st.min)}` : ""}. Die meisten Angebote liegen an der Mittelmeerküste: <Link href={listingPath({ city: "alanya" })} className={L}>Immobilien in Alanya</Link>, <Link href={listingPath({ city: "antalya" })} className={L}>Antalya</Link> und Belek, außerdem in <Link href={listingPath({ city: "istanbul" })} className={L}>Istanbul</Link>.
            </p>
            <p>
              Alanya ist ein Badeort mit langer Küste und vielen Neubauten. {alaStats.min ? `Hier beginnen die Preise bei ${priceOf(alaStats.min)}. ` : ""}Beliebte Stadtteile sind {topDistricts.map((d, i) => (
                <span key={d.href}>{i > 0 && (i === topDistricts.length - 1 ? " und " : ", ")}<Link href={d.href} className={L}>{districtName(d.slug, d.label)}</Link></span>
              ))}: Jeder hat seine eigene Infrastruktur, Entfernung zum Meer und Preislage. Für Urlaub und Vermietung nehmen Käufer meist <Link href={listingPath({ city: "alanya", deal: "sale", type: "apartments", feature: "1-bedroom" })} className={L}>Wohnungen 1+1 (2 Zimmer)</Link>, für das Leben mit der Familie 2+1 und <Link href={listingPath({ city: "alanya", deal: "sale", type: "villas" })} className={L}>Villen</Link>.
            </p>
            <p>
              Neubauten verkaufen Bauträger meist mit Ratenzahlung bis zur Fertigstellung, und zu Baubeginn ist der Preis niedriger als in einer fertigen Wohnanlage. Eine Bestandsimmobilie können Sie vor Ort ansehen und sofort beziehen oder vermieten. Sehen Sie sich <Link href={R.complexes} className={L}>Neubauten vom Bauträger</Link> und <Link href={listingPath({ deal: "sale", type: "apartments", feature: "sea-view" })} className={L}>Wohnungen mit Meerblick</Link> an: Danach suchen unsere Kunden am häufigsten.
            </p>
            <p>
              Vor der Anzahlung müssen die Tapu, die Nutzungsgenehmigung (İskan) und mögliche Schulden und Belastungen geprüft werden, bei Neubauten auch der Bauträger und der Vertrag. Das übernimmt die eigene <Link href={R.service("due-diligence")} className={L}>Rechtsabteilung von AZPO</Link>. Ein Kauf ab 400.000&nbsp;$ berechtigt zum Antrag auf die <Link href={R.service("citizenship")} className={L}>türkische Staatsbürgerschaft</Link>, und eine eigene Wohnung kann die Grundlage für eine <Link href={R.service("residence-permit")} className={L}>Aufenthaltserlaubnis</Link> sein. Nach dem Kauf helfen wir bei Renovierung, Möbeln, Vermietung und Nebenkosten.
            </p>
          </div>
          ) : curLang() === "fa" ? (
          <div className="space-y-4 text-pretty leading-relaxed text-ink/80">
            <p>
              بازار املاک ترکیه برای خریدار خارجی یکی از شفاف‌ترین بازارهاست: مالکیت در ادارهٔ ثبت دولتی به ثبت می‌رسد و می‌توان ملک را هم در مرحلهٔ ساخت و هم به‌صورت آماده خرید. در فهرست املاک AZPO {objects(st.n)}{st.min ? ` با قیمت از ${priceOf(st.min)}` : ""} وجود دارد. بیشتر املاک در سواحل مدیترانه قرار دارند: <Link href={listingPath({ city: "alanya" })} className={L}>خرید ملک در آلانیا</Link>، <Link href={listingPath({ city: "antalya" })} className={L}>آنتالیا</Link> و بلک، و همچنین در <Link href={listingPath({ city: "istanbul" })} className={L}>استانبول</Link>.
            </p>
            <p>
              آلانیا شهری در کنار دریا با نوار ساحلی طولانی و پروژه‌های نوساز فراوان است. {alaStats.min ? `قیمت املاک در این شهر از ${priceOf(alaStats.min)} شروع می‌شود. ` : ""}محله‌های پرطرفدار {topDistricts.map((d, i) => (
                <span key={d.href}>{i > 0 && (i === topDistricts.length - 1 ? " و " : "، ")}<Link href={d.href} className={L}>{districtName(d.slug, d.label)}</Link></span>
              ))} هستند و هر کدام امکانات، فاصله تا دریا و سطح قیمت خود را دارد. برای تعطیلات و اجاره دادن، بیشتر <Link href={listingPath({ city: "alanya", deal: "sale", type: "apartments", feature: "1-bedroom" })} className={L}>آپارتمان یک‌خوابه</Link> می‌خرند و برای زندگی خانوادگی، آپارتمان دوخوابه یا <Link href={listingPath({ city: "alanya", deal: "sale", type: "villas" })} className={L}>ویلا</Link>.
            </p>
            <p>
              سازندگان معمولاً واحدهای نوساز را با شرایط اقساطی تا زمان تحویل می‌فروشند و قیمت در آغاز ساخت پایین‌تر از مجتمع آماده است. ملک دست‌دوم را می‌توان از نزدیک دید و بلافاصله در آن ساکن شد یا آن را اجاره داد. <Link href={R.complexes} className={L}>پروژه‌های نوساز سازندگان</Link> و <Link href={listingPath({ deal: "sale", type: "apartments", feature: "sea-view" })} className={L}>آپارتمان با چشم‌انداز دریا</Link> پرطرفدارترین جست‌وجوهای مشتریان ما هستند.
            </p>
            <p>
              پیش از پرداخت بیعانه باید سند مالکیت (تاپو)، مجوز بهره‌برداری از ساختمان (اسکان)، نبود بدهی و محدودیت‌های حقوقی و در پروژه‌های نوساز، سازنده و قرارداد نیز بررسی شود. این کار را <Link href={R.service("due-diligence")} className={L}>بخش حقوقی AZPO</Link> انجام می‌دهد. خرید ملک از 400,000 دلار حق درخواست <Link href={R.service("citizenship")} className={L}>شهروندی ترکیه</Link> را می‌دهد و مالکیت خانه می‌تواند مبنای <Link href={R.service("residence-permit")} className={L}>اقامت ترکیه</Link> باشد. پس از معامله نیز در بازسازی، خرید مبلمان، اجاره دادن و پرداخت قبض‌ها به شما کمک می‌کنیم.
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

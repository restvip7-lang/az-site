// Blog sections (spec: laws, area guides, news) and article URLs. Shared by the site and the admin.
import { curLang, tr } from "./lang";

export interface BlogCategory {
  slug: "laws" | "area-guides" | "news";
  readonly name: string; // menu and breadcrumbs
  readonly h1: string;
  readonly title: string; // <title>
  readonly description: string;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    slug: "laws",
    get name() { return tr("Законы и оформление", "Law and paperwork"); },
    get h1() { return tr("Законы и оформление недвижимости в Турции", "Property law and paperwork in Turkey"); },
    get title() { return tr("Законы, налоги и документы при покупке недвижимости в Турции", "Laws, taxes and documents when buying property in Turkey"); },
    get description() { return tr("Как купить недвижимость в Турции по закону: ТАПУ, налоги, ВНЖ и гражданство, проверка объекта и изменения правил. Статьи юристов и специалистов AZPO.", "How to buy property in Turkey by the law: title deed, taxes, residence permit and citizenship, checking a property and changes in the rules. Articles by AZPO lawyers and specialists."); },
  },
  {
    slug: "area-guides",
    get name() { return tr("Гайды по районам", "Area guides"); },
    get h1() { return tr("Гайды по городам и районам Турции", "Guides to the cities and areas of Turkey"); },
    get title() { return tr("Гайды по районам Алании, Анталии, Стамбула и других городов Турции", "Area guides to Alanya, Antalya, Istanbul and other cities of Turkey"); },
    get description() { return tr("Где купить недвижимость в Турции: обзоры городов и районов, инфраструктура, пляжи, цены и для кого подходит каждый район. Гайды AZPO Estate.", "Where to buy property in Turkey: cities and areas, infrastructure, beaches, prices and who each area suits. Guides by AZPO Estate."); },
  },
  {
    slug: "news",
    get name() { return tr("Новости", "News"); },
    get h1() { return tr("Новости рынка недвижимости Турции", "News of the Turkish property market"); },
    get title() { return tr("Новости недвижимости Турции и компании AZPO", "Turkish property news and AZPO company news"); },
    get description() { return tr("Новости рынка недвижимости Турции: цены, новые проекты застройщиков, изменения законов, события компании AZPO Estate.", "News of the Turkish property market: prices, new projects, changes in the law and AZPO Estate events."); },
  },
];

export const CATEGORY_BY_SLUG: Record<string, BlogCategory> = Object.fromEntries(BLOG_CATEGORIES.map((c) => [c.slug, c]));
export const isCategory = (v: string): v is BlogCategory["slug"] => v in CATEGORY_BY_SLUG;

export const blogPath = (category?: string, slug?: string) =>
  `/${curLang()}/blog/${category ? `${category}/` : ""}${category && slug ? `${slug}/` : ""}`;

const RU: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ı: "i", ş: "s", ğ: "g", ü: "u", ö: "o", ç: "c",
};

/** URL slug from a Russian or Turkish title: "Налог на имущество в 2026" → "nalog-na-imuschestvo-v-2026". */
export function slugFromTitle(title: string, max = 80) {
  const s = [...title.toLowerCase()].map((c) => RU[c] ?? c).join("")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return s.length > max ? s.slice(0, max).replace(/-[^-]*$/, "") : s;
}

export const isSlug = (v: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);

/** Reading time in minutes, ~180 words a minute for Russian text. */
export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 180));

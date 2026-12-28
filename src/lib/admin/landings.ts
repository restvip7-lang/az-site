// The pages of the site an SEO specialist works with: sections, services and every catalogue landing that is indexed,
// with the texts the site writes for them by itself (shown as hints in the editor).
import { getAllProperties } from "@/lib/api";
import { hasCityPage } from "@/lib/city-pages";
import { allListings, geoIndex, h1, indexMin, isIndexable, kindOf, listingPath, metaDescription, metaTitle, select, stats, type Kind } from "@/lib/catalog";
import { routes } from "@/lib/routes";
import { SERVICES } from "@/lib/services";
import { BLOG_CATEGORIES, blogPath } from "@/lib/blog";
import { LEADER_SLUG } from "@/lib/leader";
import { guideMenu } from "@/lib/guide/menu";

export type LandingGroup = "pages" | "geo" | "types" | "picks" | "complexes";

export const LANDING_GROUPS: [LandingGroup, string][] = [
  ["pages", "Разделы и услуги"],
  ["geo", "Города и районы"],
  ["types", "Типы недвижимости"],
  ["picks", "Подборки"],
  ["complexes", "Новостройки"],
];

export interface Landing {
  path: string;
  group: LandingGroup;
  /** What the page is called: its H1 as the site builds it. */
  name: string;
  /** Objects on a catalogue page. */
  count?: number;
  /** Texts the site writes by itself, when it builds them from the catalogue. */
  auto?: { title: string; description: string; h1: string };
}

const GROUP_OF: Record<Kind, LandingGroup> = { country: "geo", city: "geo", district: "geo", deal: "geo", type: "types", feature: "picks", complexes: "complexes" };

function sitePages(): Landing[] {
  const r = routes("ru");
  const page = (path: string, name: string): Landing => ({ path, group: "pages", name });
  return [
    page(r.home, "Главная"),
    page(r.catalog, "Каталог: недвижимость в Турции"),
    page(r.services, "Услуги"),
    ...SERVICES.map((s) => page(s.slug === "transfer" ? r.transfer : r.service(s.slug), s.name)),
    ...guideMenu().map((g) => page(r.guidePage(g.slug), `Справочник: ${g.label}`)),
    page(r.prices, "Цены на недвижимость в Турции"),
    page(r.pricesCity("alanya"), "Цены в Алании"),
    page(r.pricesCity("antalya"), "Цены в Анталии"),
    page(r.faq, "Вопросы и ответы"),
    page(r.about, "О компании"),
    page(r.team, "Команда"),
    page(r.member(LEADER_SLUG), "Руководитель компании"),
    page(r.careers, "Вакансии"),
    page(r.reviews, "Отзывы"),
    page(r.contacts, "Контакты"),
    page(r.office("alanya"), "Офис в Алании"),
    page(r.office("antalya"), "Офис в Анталии"),
    page(blogPath(), "Блог"),
    ...BLOG_CATEGORIES.map((c) => page(blogPath(c.slug), `Блог: ${c.name}`)),
  ];
}

/** Every page in the sitemap except single objects and articles (those have their own editors). */
export async function landings(): Promise<Landing[]> {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  const seen = new Set<string>();
  const catalogue: Landing[] = [];
  for (const l of allListings(all, geo)) {
    const kind = kindOf(l.q);
    if (!l.count || !isIndexable(kind, l.count, l.parentCount, hasCityPage(l.q), indexMin(l.q))) continue;
    const path = listingPath(l.q, "ru");
    if (seen.has(path)) continue;
    seen.add(path);
    const st = stats(select(all, l.q));
    catalogue.push({ path, group: GROUP_OF[kind], name: h1(l.q, geo), count: l.count, auto: { title: metaTitle(l.q, st, geo), description: metaDescription(l.q, st, geo), h1: h1(l.q, geo) } });
  }
  const pages = sitePages().filter((p) => !seen.has(p.path));
  return [...pages, ...catalogue];
}

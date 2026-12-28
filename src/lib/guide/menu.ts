// The pages of the buyer's guide for menus and lists, without their texts.
import { tr } from "../lang";
import { R } from "../routes";

export const GUIDE_SLUGS = ["", "costs", "taxes", "tapu", "aidat", "mortgage"] as const;
export type GuideSlug = (typeof GUIDE_SLUGS)[number];

/** Built per request: names and addresses follow the language of the page. */
export const guideMenu = () => [
  { slug: "", icon: "guide", href: R.guide, label: tr("Как купить: по шагам", "How to buy, step by step"), hint: tr("Порядок, документы, частые ошибки", "The order, the papers, common mistakes") },
  { slug: "costs", icon: "calc", href: R.guidePage("costs"), label: tr("Расходы и калькулятор", "Costs and calculator"), hint: tr("Сколько заплатить сверх цены", "What you pay on top of the price") },
  { slug: "taxes", icon: "taxes", href: R.guidePage("taxes"), label: tr("Налоги", "Taxes"), hint: tr("На недвижимость, аренду и продажу", "On property, rent and resale") },
  { slug: "tapu", icon: "tapu", href: R.guidePage("tapu"), label: tr("ТАПУ", "Title deed (TAPU)"), hint: tr("Документ о собственности и его виды", "The ownership document and its types") },
  { slug: "aidat", icon: "aidat", href: R.guidePage("aidat"), label: tr("Айдат и коммунальные", "Aidat and utilities"), hint: tr("Сколько стоит содержать квартиру", "What it costs to run a flat") },
  { slug: "mortgage", icon: "mortgage", href: R.guidePage("mortgage"), label: tr("Ипотека", "Mortgage"), hint: tr("Ставки, условия и чем заменить", "Rates, terms and what to use instead") },
] satisfies { slug: GuideSlug; icon: string; href: string; label: string; hint: string }[];

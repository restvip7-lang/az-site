// The buyer's guide (/guide/): the purchase step by step, its costs, taxes, the title deed, monthly fees and mortgages.
// The texts are in ru.ts and en.ts; lira amounts are shown with their value in euros at today's rate.
import { getRubRates } from "../fx";
import { curLang, locale, dayLocale } from "../lang";
import { COSTS_CHECKED, PER_EUR_FALLBACK, type PerEur } from "./costs";
import type { Source } from "../legal";
import { EN_GUIDE } from "./en";
import { FA_GUIDE } from "../fa/guide";
import { DE_GUIDE } from "../de/guide";
import { RU_GUIDE } from "./ru";
import { faGuidePage } from "../fa/guide-live";
import { isFaSlug, type FaSlug } from "./fa-slugs";
import type { GuideSlug } from "./menu";
import type { Query } from "../catalog";
import { withCur } from "@/lib/format";

export { GUIDE_SLUGS, guideMenu, type GuideSlug } from "./menu";

export interface GuideCtx {
  /** "27 549 ₺ (≈ 500 €)" */
  lira: (n: number, to?: number) => string;
  /** The euro part alone: "≈ 500 €". */
  eur: (n: number, to?: number) => string;
}

export interface GuidePage {
  /** <title> without the brand. */
  title: string;
  description: string;
  h1: string;
  lead: string;
  facts: [value: string, label: string][];
  /** Numbered steps (the first page of the guide). */
  steps?: { h: string; p: string }[];
  /** Markdown; every «## » starts a section of its own. */
  body: string;
  faq: { q: string; a: string }[];
  sources: Source[];
  links: [label: string, href: string][];
  /** A picture beside the short answer. */
  image?: { src: string; alt: string };
  /** Objects of the catalogue under the text. */
  objects?: { h: string; q: Omit<Query, "page"> };
  /** Heading and line above the form, when it isn't about the costs. */
  ask?: { h: string; p: string };
}

/** Pages of every language and those that exist in Persian only. */
export type AnyGuideSlug = GuideSlug | FaSlug;

export type GuideTexts = Record<GuideSlug, (c: GuideCtx) => GuidePage>;

/** What one euro is worth today, by the Bank of Russia; `live` is false when the stored rates are used. */
export async function perEur(): Promise<{ rates: PerEur; live: boolean }> {
  const r = await getRubRates();
  return r ? { rates: { EUR: 1, USD: r.EUR / r.USD, RUB: r.EUR, TRY: r.EUR / r.TRY }, live: true } : { rates: PER_EUR_FALLBACK, live: false };
}

export function guideCtx(tryPerEur: number): GuideCtx {
  const lang = curLang();
  const num = (v: number, digits = 0) => v.toLocaleString(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const one = (n: number) => {
    const v = n / tryPerEur;
    if (v < 1) return num(v, 2);
    const step = v < 100 ? 1 : v < 1000 ? 10 : 100;
    return num(Math.round(v / step) * step);
  };
  const range = (f: (n: number) => string, a: number, b?: number) => (b === undefined ? f(a) : `${f(a)}–${f(b)}`);
  const eur = (a: number, b?: number) => `≈ ${withCur(range(one, a, b))}`;
  const price = (n: number) => num(n, Number.isInteger(n) ? 0 : 2);
  return { eur, lira: (a, b) => `${lang === "en" ? `TRY ${range(price, a, b)}` : withCur(range(price, a, b), "TRY")} (${eur(a, b)})` };
}

/** Amounts stay on one line: "$200 000", "5 млн ₺", "≈ 500 €". */
export const glue = (s: string) =>
  s.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\d) (?=[₺€₽%]|млн|м²|м³|кВт)/g, "$1\u00a0").replace(/(≈|№|TRY) (?=[\d€])/g, "$1\u00a0");

/** The same for every string of a page's texts. */
export function glueAll<T>(v: T): T {
  if (typeof v === "string") return glue(v) as T;
  if (Array.isArray(v)) return v.map(glueAll) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, glueAll(x)])) as T;
  return v;
}

export async function guidePage(slug: AnyGuideSlug): Promise<GuidePage> {
  const { rates } = await perEur();
  const p = isFaSlug(slug) ? await faGuidePage(slug, guideCtx(rates.TRY), rates) : { ru: RU_GUIDE, en: EN_GUIDE, fa: FA_GUIDE, de: DE_GUIDE }[curLang()][slug](guideCtx(rates.TRY));
  return {
    ...p,
    lead: glue(p.lead),
    facts: p.facts.map(([v, l]) => [glue(v), glue(l)]),
    steps: p.steps?.map((s) => ({ ...s, p: glue(s.p) })),
    body: glue(p.body),
    faq: p.faq.map(({ q, a }) => ({ q: glue(q), a: glue(a) })),
  };
}

/** "28 декабря 2026 г." */
export const guideChecked = (day = COSTS_CHECKED) =>
  new Date(day).toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/ г\.$/, "");

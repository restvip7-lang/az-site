import type { Lang } from "./lang";

export type BadgeIcon = "fire" | "star" | "up" | "dot";

export interface BadgeDef {
  key: string;
  ru: string;
  en: string;
  /** Classes of the pill: only the hot offer is filled, the rest are white with a coloured mark. */
  cls: string;
  /** Colour of the dot, for badges without an icon. */
  dot?: string;
  icon: BadgeIcon;
  test: (p: { tags: string[]; isProject: boolean; exclusive?: string | null }) => boolean;
}

const has = (...t: string[]) => (p: { tags: string[] }) => t.some((x) => p.tags.includes(x));

/**
 * Marks on object photos, most important first. "Горячее предложение" and the exclusives are ticked by managers
 * in the admin; the others come from the object's tags. A card shows the first three that apply.
 */
export const BADGES: BadgeDef[] = [
  { key: "exclusive", ru: "Эксклюзив AZPO", en: "AZPO exclusive", cls: "bg-brand-900 text-white", icon: "star", test: (p) => !!p.exclusive },
  { key: "hot", ru: "Горячее предложение", en: "Hot offer", cls: "bg-[#f2600c] text-white", icon: "fire", test: has("Горячее предложение") },
  { key: "citizenship", ru: "Под гражданство", en: "Citizenship", cls: "bg-white text-alert", dot: "bg-alert", icon: "dot", test: has("Под Гражданство") },
  { key: "permit", ru: "Под ВНЖ", en: "Residence permit", cls: "bg-white text-permit", dot: "bg-permit", icon: "dot", test: has("Под ВНЖ") },
  { key: "investment", ru: "Для инвестиций", en: "Investment", cls: "bg-white text-brand-700", icon: "up", test: has("Инвестиции") },
  { key: "premium", ru: "Премиум", en: "Premium", cls: "bg-white text-ink", icon: "star", test: has("Элитное", "Премиум класс") },
  { key: "new", ru: "Новостройка", en: "New build", cls: "bg-white text-brand-700", dot: "bg-sky", icon: "dot", test: (p) => p.isProject || p.tags.includes("Новостройка") },
];

export function badgesOf(p: { tags: string[]; isProject: boolean; exclusive?: string | null }, max = 3, skip: string[] = []) {
  return BADGES.filter((b) => !skip.includes(b.key) && b.test(p)).slice(0, max);
}

export const badgeLabel = (b: BadgeDef, lang: Lang) => (lang === "en" ? b.en : b.ru);

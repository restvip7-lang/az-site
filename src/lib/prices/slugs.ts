// The pages of /prices/: all of Turkey and the two cities with enough flats to count districts. No imports, so the sitemap can use it.
export const PRICE_CITIES = ["alanya", "antalya"] as const;
export type PriceCity = (typeof PRICE_CITIES)[number];
export type PriceSlug = "" | PriceCity;
export const PRICE_SLUGS: PriceSlug[] = ["", ...PRICE_CITIES];
export const isPriceCity = (s: string): s is PriceCity => (PRICE_CITIES as readonly string[]).includes(s);

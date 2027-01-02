// Guide pages that exist in Persian only. Without texts, so that client code can use the list.
export const FA_BUYING = ["iranians", "installment", "risks", "power-of-attorney", "tax-number-bank", "land", "closed-districts"] as const;
export const FA_LIVING = ["moving-to-turkey", "where-to-buy", "alanya-or-antalya", "living-in-alanya", "alanya-areas", "living-in-antalya"] as const;
export const FA_SLUGS = [...FA_BUYING, ...FA_LIVING] as const;
export type FaSlug = (typeof FA_SLUGS)[number];
export const isFaSlug = (s: string): s is FaSlug => (FA_SLUGS as readonly string[]).includes(s);

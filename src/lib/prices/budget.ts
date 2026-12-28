// "What can I buy for my budget": the catalogue as short rows, so the visitor's browser counts for any sum at once.
// The rules are those of the catalogue's own filters (lib/listing), so the number here is the number on the page it opens.
import type { Property } from "../api";

/** Price in euros, the place (-1: not named), bedrooms from and to, what it is (KIND, added up). */
export type BudgetItem = [eur: number, place: number, bedMin: number, bedMax: number, kind: number];
export const KIND = { flat: 1, house: 2 } as const;
export type Kind = "all" | keyof typeof KIND;

export interface BudgetPlace {
  key: string;
  name: string;
  /** Pages of the catalogue for everything, flats and houses. */
  href: Record<Kind, string>;
}

/** A city with its typical prices by layout: the scale the budget is laid against. */
export interface Ladder {
  key: string;
  in: string;
  /** The number of the place, or null when the whole block is about this city. */
  place: number | null;
  href: Record<Kind, string>;
  layouts: { beds: number; layout: string; typical: number }[];
}

export function budgetItems(items: Property[], placeOf: (p: Property) => number): BudgetItem[] {
  return items.flatMap((p) => {
    if (!p.priceEur) return [];
    const kind = (p.types.includes("Квартиры") ? KIND.flat : 0) + (p.types.includes("Виллы") ? KIND.house : 0);
    return [[Math.ceil(p.priceEur), placeOf(p), p.bedMin, p.bedMax, kind] as BudgetItem];
  });
}

export const fits = ([eur, , bedMin, bedMax, k]: BudgetItem, budget: number, kind: Kind, beds: number | null) =>
  eur <= budget && (kind === "all" || (k & KIND[kind]) > 0) && (beds === null || (bedMin <= beds && bedMax >= beds));

/** The page of the catalogue with the same objects. */
export const budgetHref = (p: { href: Record<Kind, string> }, budget: number, kind: Kind, beds: number | null) =>
  `${p.href[kind]}?price_to=${Math.floor(budget)}${beds === null ? "" : `&rooms=${beds}`}`;

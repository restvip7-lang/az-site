// «Лучшие предложения недели» on the home page: object numbers picked in the admin (settings key "home_best"),
// read through a cache tagged "home-best", which every change in the admin revalidates.
import "server-only";
import { unstable_cache } from "next/cache";
import { db, hasDb } from "@/lib/db";

export const BEST_MAX = 8;

export const normaliseBest = (v: unknown): number[] => {
  const ids = (v && typeof v === "object" && Array.isArray((v as { ids?: unknown }).ids) ? (v as { ids: unknown[] }).ids : []);
  return [...new Set(ids.filter((x): x is number => Number.isInteger(x) && (x as number) > 0))].slice(0, BEST_MAX);
};

export const homeBestIds = unstable_cache(
  async (): Promise<number[]> => {
    if (!hasDb()) return [];
    try {
      const sql = await db();
      const [row] = await sql<{ value: unknown }[]>`select value from settings where key = 'home_best'`;
      return normaliseBest(row?.value);
    } catch (err) {
      console.error("Home picks are not available", err);
      return [];
    }
  },
  ["home-best-v1"],
  { revalidate: 600, tags: ["home-best"] },
);

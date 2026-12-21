"use client";
import { seedRates } from "@/lib/currency";

/** Hands the server's dollar/euro rate to the prices before they render, so the page shows euros right away. */
export default function RatesSeed({ eurPerUsd }: { eurPerUsd: number }) {
  seedRates(eurPerUsd);
  return null;
}

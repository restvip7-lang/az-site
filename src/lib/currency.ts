"use client";
// The visitor's display currency: euros by default, another one if chosen (stored in the browser).
// Dollars ↔ euros use the ECB rate that the server passes with the page; roubles, tenge and lira
// use the Bank of Russia rates, loaded from /api/fx/ only when one of them is chosen.
import { useEffect, useSyncExternalStore } from "react";
import type { RubRates } from "./fx";

export type Cur = "EUR" | "USD" | "RUB" | "KZT" | "TRY";
export const CURS: [Cur, string][] = [["EUR", "€"], ["USD", "$"], ["RUB", "₽"], ["KZT", "₸"], ["TRY", "₺"]];
export const DEFAULT_CUR: Cur = "EUR";
const KEY = "azpo_cur";
const EVENT = "azpo:cur";

function read(): Cur {
  try {
    const v = localStorage.getItem(KEY);
    return CURS.some(([c]) => c === v) ? (v as Cur) : DEFAULT_CUR;
  } catch {
    return DEFAULT_CUR;
  }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
/** The currency prices are shown in: euros unless the visitor chose another. */
export const useCur = () => useSyncExternalStore(subscribe, read, () => DEFAULT_CUR);
export function setCur(c: Cur) {
  try {
    if (c === DEFAULT_CUR) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, c);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export type Rates = { eurPerUsd: number; rub: RubRates | null };
let rates: Rates | null = null;
let loading: Promise<void> | null = null;
const RATES = "azpo:rates";
const ratesSnap = () => rates;
function subscribeRates(cb: () => void) {
  window.addEventListener(RATES, cb);
  return () => window.removeEventListener(RATES, cb);
}

/** Called by the layout before any price renders, on the server and in the browser, so both show the same price. */
export function seedRates(eurPerUsd: number) {
  rates = { eurPerUsd, rub: rates?.rub ?? null };
}

/** The rates; the Bank of Russia ones are fetched once per visit when a rouble, tenge or lira price is needed. */
export function useRates(needRub: boolean) {
  const r = useSyncExternalStore(subscribeRates, ratesSnap, ratesSnap);
  useEffect(() => {
    if (!needRub || rates?.rub || loading) return;
    loading = fetch("/api/fx/")
      .then((res) => (res.ok ? res.json() : null))
      .then((v: RubRates | null) => {
        rates = { eurPerUsd: rates?.eurPerUsd ?? 0, rub: v };
        window.dispatchEvent(new Event(RATES));
      })
      .catch(() => {})
      .finally(() => { loading = null; });
  }, [needRub]);
  return r;
}

const EU_US = (c: Cur) => c === "EUR" || c === "USD";

/** A price in another currency, rounded so it doesn't pretend to be exact; null while the rate is unknown. */
export function convert(value: number, from: "EUR" | "USD", to: Cur, r: Rates | null): number | null {
  if (from === to) return value;
  let v: number;
  if (EU_US(to) && r?.eurPerUsd) v = from === "USD" ? value * r.eurPerUsd : value / r.eurPerUsd;
  else if (r?.rub) v = to === "RUB" ? value * r.rub[from] : (value * r.rub[from]) / r.rub[to as keyof RubRates];
  else return null;
  const step = v >= 1e6 ? 10_000 : v >= 1e5 ? 1_000 : v >= 1e3 ? 100 : 1;
  return Math.round(v / step) * step;
}

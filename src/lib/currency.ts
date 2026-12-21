"use client";
// The visitor's display currency: stored in the browser, prices converted by the Bank of Russia rates (/api/fx/).
import { useEffect, useSyncExternalStore } from "react";
import type { RubRates } from "./fx";

export type Cur = "EUR" | "USD" | "RUB" | "KZT" | "TRY";
export const CURS: [Cur, string][] = [["EUR", "€"], ["USD", "$"], ["RUB", "₽"], ["KZT", "₸"], ["TRY", "₺"]];
const KEY = "azpo_cur";
const EVENT = "azpo:cur";

function read(): Cur | null {
  try {
    const v = localStorage.getItem(KEY);
    return CURS.some(([c]) => c === v) ? (v as Cur) : null;
  } catch {
    return null;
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
/** The chosen currency, or null: prices as listed (euros or dollars). */
export const useCur = () => useSyncExternalStore(subscribe, read, () => null);
export function setCur(c: Cur | null) {
  try {
    if (c) localStorage.setItem(KEY, c);
    else localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

let rates: RubRates | null = null;
let loading: Promise<void> | null = null;
const RATES = "azpo:rates";
const ratesSnap = () => rates;
function subscribeRates(cb: () => void) {
  window.addEventListener(RATES, cb);
  return () => window.removeEventListener(RATES, cb);
}
/** Bank of Russia rates, loaded once per page when a currency is chosen. */
export function useRates(need: boolean) {
  const r = useSyncExternalStore(subscribeRates, ratesSnap, () => null);
  useEffect(() => {
    if (!need || rates || loading) return;
    loading = fetch("/api/fx/")
      .then((res) => (res.ok ? res.json() : null))
      .then((v: RubRates | null) => {
        rates = v;
        window.dispatchEvent(new Event(RATES));
      })
      .catch(() => {})
      .finally(() => { loading = null; });
  }, [need]);
  return r;
}

/** A price in the chosen currency, rounded so it doesn't pretend to be exact. */
export function convert(value: number, from: "EUR" | "USD", to: Cur, r: RubRates) {
  const rub = value * r[from];
  const v = to === "RUB" ? rub : rub / r[to];
  const step = v >= 1e6 ? 10_000 : v >= 1e5 ? 1_000 : 100;
  return Math.round(v / step) * step;
}

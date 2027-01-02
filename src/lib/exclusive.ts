// AZPO exclusives: the rules shared by the site and the admin. An object is exclusive when AZPO has a contract with
// the owner ("contract", until its last day) or has bought it ("own"). Its page may compare the price with similar
// listings of the open market, entered by staff.

export type ExclusiveKind = "" | "contract" | "own";
export const isKind = (v: string): v is ExclusiveKind => v === "" || v === "contract" || v === "own";

/** A similar listing of the open market, priced in the object's currency. url is for staff: the site never names the seller. */
export interface MarketRow {
  area: number;
  floor: number | null;
  furnished: boolean;
  sea: boolean;
  price: number;
  url?: string;
}

/** The comparison needs at least this many listings, checked at most this many days ago, and a real difference. */
export const MARKET_MIN = 3;
export const MARKET_DAYS = 45;
const MARKET_GAIN = 0.03;
/** Days before the end of a contract when the admin starts to warn. */
export const CONTRACT_WARN = 14;
const DAY = 86_400_000;

type When = Date | string | null;
const time = (d: When) => (d ? new Date(d).getTime() : null);

/** Whole days since the market was checked. */
export function marketAge(at: When, now = Date.now()) {
  const t = time(at);
  return t === null ? null : Math.max(0, Math.floor((now - t) / DAY));
}

/** Days the contract still runs, its last day included; negative when it is over, null without a date. */
export function contractDays(until: When, now = Date.now()) {
  const t = time(until);
  return t === null ? null : Math.floor((t + DAY - now) / DAY);
}

/** The status shown on the site: a contract past its last day gives none. */
export function exclusiveNow(o: { exclusive?: string | null; exclusive_until?: When }, now = Date.now()): "contract" | "own" | null {
  if (o.exclusive === "own") return "own";
  if (o.exclusive !== "contract") return null;
  const left = contractDays(o.exclusive_until ?? null, now);
  return left !== null && left < 0 ? null : "contract";
}

/** How much the object costs less than the cheapest similar listing, or 0. */
export function gainOf(price: number, rows: MarketRow[]) {
  if (!price || rows.length < MARKET_MIN) return 0;
  const d = Math.min(...rows.map((r) => r.price)) - price;
  return d >= price * MARKET_GAIN ? Math.floor(d / 100) * 100 : 0;
}

/** The same for the site: only for a single exclusive object with a fresh comparison. */
export function savingOf(
  o: { exclusive?: string | null; exclusive_until?: When; is_project: boolean; price: string | number | null; market?: MarketRow[] | null; market_at?: When },
  now = Date.now(),
) {
  if (!exclusiveNow(o, now) || o.is_project || !o.price) return null;
  const age = marketAge(o.market_at ?? null, now);
  if (age === null || age > MARKET_DAYS) return null;
  return gainOf(Number(o.price), o.market ?? []) || null;
}

/** The exclusives to show first: a proven saving, then the lower price. */
export const topExclusives = <T extends { saving?: number | null; priceEur: number | null }>(items: T[], n = 3): T[] =>
  [...items].sort((a, b) => (b.saving ?? 0) - (a.saving ?? 0) || (a.priceEur ?? Infinity) - (b.priceEur ?? Infinity)).slice(0, n);

/** The rows sent by the object form: only complete ones, with plausible numbers. */
export function parseMarket(json: string): MarketRow[] {
  let list: unknown;
  try {
    list = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const rows: MarketRow[] = [];
  for (const x of list as Partial<Record<keyof MarketRow, unknown>>[]) {
    const area = Math.round(Number(x?.area));
    const price = Math.round(Number(x?.price));
    const floor = Math.round(Number(x?.floor));
    if (!(area >= 10 && area <= 5000) || !(price >= 1000 && price <= 100_000_000)) continue;
    const url = String(x.url ?? "").trim().slice(0, 500);
    rows.push({ area, price, floor: floor >= 1 && floor <= 80 ? floor : null, furnished: x.furnished === true, sea: x.sea === true, ...(/^https?:\/\/\S+$/.test(url) ? { url } : {}) });
  }
  return rows.slice(0, 12);
}

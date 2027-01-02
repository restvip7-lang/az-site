import { describe, expect, it } from "vitest";
import { MARKET_DAYS, contractDays, exclusiveNow, gainOf, parseMarket, savingOf, topExclusives, type MarketRow } from "@/lib/exclusive";

const DAY = 86_400_000;
const now = Date.parse("2026-12-28T12:00:00Z");
const ago = (d: number) => new Date(now - d * DAY);
const row = (price: number): MarketRow => ({ area: 60, floor: 2, furnished: true, sea: false, price });
const market = [row(120_000), row(110_000), row(130_000)];
const o = { exclusive: "contract", exclusive_until: null, is_project: false, price: "100000", market, market_at: ago(1) };

describe("exclusive objects", () => {
  it("a contract works through its last day, AZPO's own objects have no date", () => {
    expect(exclusiveNow({ exclusive: "contract", exclusive_until: "2026-12-28" }, now)).toBe("contract");
    expect(exclusiveNow({ exclusive: "contract", exclusive_until: "2026-12-27" }, now)).toBeNull();
    expect(exclusiveNow({ exclusive: "contract", exclusive_until: null }, now)).toBe("contract");
    expect(exclusiveNow({ exclusive: "own", exclusive_until: "2020-01-01" }, now)).toBe("own");
    expect(exclusiveNow({ exclusive: "" }, now)).toBeNull();
    expect(contractDays("2027-01-07", now)).toBe(10);
    expect(contractDays(null, now)).toBeNull();
  });

  it("the saving is counted from the cheapest similar listing", () => {
    expect(savingOf(o, now)).toBe(10_000);
    expect(gainOf(109_000, market)).toBe(0);
    expect(gainOf(100_000, market.slice(0, 2))).toBe(0);
  });

  it("no saving without the mark, for projects, or with an old or missing check", () => {
    expect(savingOf({ ...o, exclusive: "" }, now)).toBeNull();
    expect(savingOf({ ...o, is_project: true }, now)).toBeNull();
    expect(savingOf({ ...o, market_at: ago(MARKET_DAYS + 1) }, now)).toBeNull();
    expect(savingOf({ ...o, market_at: null }, now)).toBeNull();
    expect(savingOf({ ...o, price: null }, now)).toBeNull();
  });

  it("the form's rows are cleaned", () => {
    expect(parseMarket("not json")).toEqual([]);
    expect(parseMarket('{"a":1}')).toEqual([]);
    expect(parseMarket(JSON.stringify([
      { price: 120000, area: 60, floor: 0, furnished: true, sea: "yes", url: "javascript:alert(1)" },
      { price: 5, area: 60 },
      null,
      { price: 99000, area: 55, floor: 3, url: "https://example.com/1" },
    ]))).toEqual([
      { price: 120000, area: 60, floor: null, furnished: true, sea: false },
      { price: 99000, area: 55, floor: 3, furnished: false, sea: false, url: "https://example.com/1" },
    ]);
  });
  it("the first to show: a saving, then the lower price, without a price last", () => {
    const p = (id: number, priceEur: number | null, saving?: number) => ({ id, priceEur, saving });
    expect(topExclusives([p(1, null), p(2, 550_000), p(3, 160_000), p(4, 285_000, 9_000), p(5, 135_000, 28_000)]).map((x) => x.id)).toEqual([5, 4, 3]);
    expect(topExclusives([p(1, null), p(2, 10)]).map((x) => x.id)).toEqual([2, 1]);
  });
});

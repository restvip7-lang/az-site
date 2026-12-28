import { describe, expect, it } from "vitest";
import { DEED_FEE, FOREIGN_FEE, OFFICE_FEE, PER_EUR_FALLBACK, purchaseCosts, roundEstimate } from "@/lib/guide/costs";
import { EN_GUIDE } from "@/lib/guide/en";
import { GUIDE_SLUGS } from "@/lib/guide/menu";
import { RU_GUIDE } from "@/lib/guide/ru";
import { oldUrlTarget } from "@/lib/old-urls";

const TRY = PER_EUR_FALLBACK.TRY;
const base = { price: 100_000, area: 60, isNew: false, wholeFee: true, remote: false, citizenship: false };
const row = (c: ReturnType<typeof purchaseCosts>, key: string) => c.rows.find((r) => r.key === key);

describe("cost of a purchase", () => {
  it("takes 4% or the buyer's half of the title deed fee", () => {
    expect(row(purchaseCosts(base, TRY), "deed")?.min).toBeCloseTo(100_000 * DEED_FEE);
    expect(row(purchaseCosts({ ...base, wholeFee: false }, TRY), "deed")?.max).toBeCloseTo((100_000 * DEED_FEE) / 2);
  });
  it("counts the land registry by the tariff of a deal with a foreigner", () => {
    const office = row(purchaseCosts(base, TRY), "office");
    expect(office?.min).toBeCloseTo((OFFICE_FEE + FOREIGN_FEE) / TRY);
    expect(office?.max).toBe(office?.min);
  });
  it("adds iskan, a proxy and a valuation only where they apply", () => {
    const keys = (o: Partial<typeof base>) => purchaseCosts({ ...base, ...o }, TRY).rows.map((r) => r.key);
    expect(keys({})).not.toEqual(expect.arrayContaining(["iskan"]));
    expect(keys({ isNew: true })).toContain("iskan");
    expect(keys({ remote: true })).toContain("proxy");
    expect(keys({ citizenship: true })).toContain("valuation");
    expect(keys({})).not.toContain("proxy");
    expect(keys({})).not.toContain("valuation");
  });
  it("adds the rows up", () => {
    const c = purchaseCosts({ ...base, isNew: true, remote: true, citizenship: true }, TRY);
    expect(c.min).toBeCloseTo(c.rows.reduce((s, r) => s + r.min, 0));
    expect(c.max).toBeCloseTo(c.rows.reduce((s, r) => s + r.max, 0));
    expect(c.max).toBeGreaterThan(c.min);
  });
  it("rounds an estimate to what can be read", () => {
    expect(roundEstimate(0)).toBe(0);
    expect(roundEstimate(501.4) % 1).toBe(0);
  });
});

describe("texts of the guide", () => {
  const ctx = { lira: (a: number, b = a) => `${a}–${b}`, eur: (a: number, b = a) => `${a}–${b}` } as never;
  const parts = (md: string) => md.match(/^## /gm)?.length ?? 0;
  it.each(GUIDE_SLUGS.map((s) => [s]))("«%s» has the same shape in both languages", (slug) => {
    const [ru, en] = [RU_GUIDE[slug](ctx), EN_GUIDE[slug](ctx)];
    expect(parts(en.body)).toBe(parts(ru.body));
    expect(en.facts.length).toBe(ru.facts.length);
    expect(en.steps?.length).toBe(ru.steps?.length);
    for (const p of [ru, en]) {
      expect(p.title.length).toBeLessThanOrEqual(62);
      expect(p.description.length).toBeGreaterThan(110);
      expect(p.description.length).toBeLessThanOrEqual(160);
      expect(p.faq.length).toBeGreaterThan(2);
      expect(p.sources.length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(ru)).not.toMatch(/\]\(\/en\//);
    expect(JSON.stringify(en)).not.toMatch(/\]\(\/ru\//);
  });
});

describe("old addresses about the purchase", () => {
  it.each([
    ["/oformlenie-nedvizhimosti-v-turczii/", "/ru/guide/"],
    ["/blog/protsedura-pokupki-nedvizhimosti-v-turtsii/", "/ru/guide/"],
    ["/tapu-tapu-svidetelstvo-o-prave-sobstvennosti/", "/ru/guide/tapu/"],
    ["/kommunalnye-platezhi-v-turczii/", "/ru/guide/aidat/"],
    ["/nalogi-na-nedvizhimost-v-turczii/", "/ru/guide/taxes/"],
  ])("%s → %s", async (from, to) => {
    expect(await oldUrlTarget(from)).toBe(to);
  });
});

import { describe, expect, it } from "vitest";
import { CITIZENSHIP, citizenshipExample, usdRange } from "@/lib/citizenship";
import { PER_EUR_FALLBACK } from "@/lib/guide/costs";
import { SERVICES_EN } from "@/lib/services-en";
import { SERVICE_BY_SLUG } from "@/lib/services";
import { setLang } from "@/lib/lang";

describe("citizenship example", () => {
  const e = citizenshipExample(PER_EUR_FALLBACK);
  it("takes 2–4% of $400,000 as the deed fee", () => {
    const deed = e.rows.find((r) => r.key === "deed")!;
    expect(usdRange(deed.min, deed.max, true)).toBe("$8,000–16,000");
  });
  it("adds up its rows", () => {
    expect(e.min).toBeCloseTo(e.rows.reduce((s, r) => s + r.min, 0));
    expect(e.max).toBeCloseTo(e.rows.reduce((s, r) => s + r.max, 0));
    expect(e.min / 400_000).toBeGreaterThan(0.02);
    expect(e.max / 400_000).toBeLessThan(0.05);
  });
  it("puts every row into one group of the drawing", () => {
    for (const t of [CITIZENSHIP.ru, CITIZENSHIP.en]) expect(t.COST_GROUPS.flatMap(([, keys]) => keys).sort()).toEqual(e.rows.map((r) => r.key).sort());
  });
  it("names every row in both languages", () => {
    for (const { key } of e.rows) for (const t of [CITIZENSHIP.ru, CITIZENSHIP.en]) expect(t.COSTS[key][0]).toBeTruthy();
  });
});

describe("Russian and English texts match", () => {
  const { ru, en } = CITIZENSHIP;
  it("citizenship", () => {
    for (const k of ["GIVES", "WAYS", "INVEST", "STEPS", "DOCS", "FAQ"] as const) expect(en[k].length, k).toBe(ru[k].length);
    expect([en.FIT.yes.length, en.FIT.no.length]).toEqual([ru.FIT.yes.length, ru.FIT.no.length]);
  });
  it("residence permit", () => {
    setLang("ru");
    const r = SERVICE_BY_SLUG["residence-permit"];
    const e = SERVICES_EN["residence-permit"];
    expect(e.faq!.length).toBe(r.faq.length);
    expect(e.docs!.items.length).toBe(r.docs!.items.length);
    expect(e.tables!.map((t) => [t.id, t.rows.length, t.head?.length])).toEqual(r.tables!.map((t) => [t.id, t.rows.length, t.head?.length]));
    for (const t of [...r.tables!, ...e.tables!]) for (const row of t.rows) expect(row.length).toBe(t.head?.length ?? 2);
  });
});

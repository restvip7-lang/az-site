import { describe, expect, it } from "vitest";
import { langHref } from "@/lib/i18n";
import { KZ_BUYERS, KZ_CITIES, KZ_CHECKED, TRANSFER_STEPS, kzFaq, kzSources } from "@/lib/kazakhstan";
import { routes } from "@/lib/routes";

describe("page for citizens of Kazakhstan", () => {
  it("exists in Russian only", () => {
    expect(langHref(routes("ru").kazakhstan, "en")).toBe("/en/");
  });
  it("adds up the homes bought", () => {
    expect(KZ_BUYERS.places.reduce((n, p) => n + p.n, 0)).toBe(KZ_BUYERS.total);
  });
  it("lists the flights from the shortest and the transfers from the smallest", () => {
    const hours = KZ_CITIES.map((c) => c.h[1]);
    expect(hours).toEqual([...hours].sort((a, b) => a - b));
    expect(KZ_CITIES.every((c) => c.h[0] <= c.h[1])).toBe(true);
    const sums = TRANSFER_STEPS.map((s) => s.usd);
    expect(sums).toEqual([...sums].sort((a, b) => a - b));
  });
  it("answers without empty places when the catalogue has no typical price", () => {
    const faq = kzFaq({ one: "", two: "", permit: "91 млн ₸" });
    for (const { q, a } of faq) {
      expect(q.endsWith("?")).toBe(true);
      expect(a.trim().length).toBeGreaterThan(40);
      expect(a).not.toMatch(/undefined|NaN|смет/);
    }
  });
  it("names a source for every rule and the day they were checked", () => {
    expect(kzSources.every((s) => s.url?.startsWith("https://"))).toBe(true);
    expect(KZ_CHECKED).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});

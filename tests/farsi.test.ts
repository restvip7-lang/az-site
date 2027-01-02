import { describe, expect, it } from "vitest";
import { onlyDigits } from "@/lib/digits";
import { parseRequest, requestHref } from "@/lib/ai-search";
import { EMPTY, classicHref } from "@/lib/hero-search";
import { trIn } from "@/lib/lang";
import fa from "@/lib/words/fa.json";
import faClient from "@/lib/words/fa-client.json";

const all: Record<string, string> = fa;

describe("Farsi", () => {
  it("has a Persian text for every entry of the dictionary, without Cyrillic", () => {
    for (const [en, text] of Object.entries(all)) {
      expect(text.trim(), en).not.toBe("");
      expect(text, en).not.toMatch(/[а-яё]/i);
    }
  });
  it("keeps the browser's part of the dictionary equal to the whole one", () => {
    expect(Object.entries(faClient as Record<string, string>).filter(([en, text]) => all[en] !== text)).toEqual([]);
  });
  it("falls back to English and keeps 2+1 in order", () => {
    expect(trIn("fa", "Нет перевода", "No such text in the dictionary")).toBe("No such text in the dictionary");
    expect(trIn("fa", "", "", { fa: "آپارتمان 2+1" })).toBe("آپارتمان \u200e2+1");
  });
  it("reads numbers typed on a Persian or Arabic keyboard", () => {
    expect(onlyDigits("۱۵۰٬۰۰۰ €")).toBe("150000");
    expect(onlyDigits("٢٠٠")).toBe("200");
    const types = [{ value: "apartments", residential: true }];
    expect(classicHref({ ...EMPTY, city: "alanya", type: "apartments", max: "۱۵۰۰۰۰" }, types, "fa")).toBe("/fa/turkey/alanya/sale/apartments/price-to-150000/");
  });
  it("understands a request in Persian", () => {
    const v = {
      cities: [{ slug: "alanya", label: "آلانیا", forms: ["Алания", "آلانیا"] }],
      districts: [{ slug: "mahmutlar", city: "alanya", label: "محمودلار", forms: ["Махмутлар", "محمودلار"] }],
      types: [{ slug: "apartments", label: "آپارتمان", residential: true }],
      features: [{ slug: "sea-view", label: "ویو دریا" }],
    };
    const r = parseRequest("آپارتمان دو خوابه در محمودلار با ویو دریا تا ۲۰۰ هزار یورو", v, "fa");
    expect(requestHref(r, v, "fa")).toBe("/fa/turkey/alanya/mahmutlar/sale/apartments/sea-view/?rooms=2&price_to=200000");
    expect(requestHref(parseRequest("آلانیا تا ۱۲۰ هزار یورو", v, "fa"), v, "fa")).toBe("/fa/turkey/alanya/sale/apartments/?price_to=120000");
  });
});

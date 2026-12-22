import { describe, expect, it } from "vitest";
import { GOALS, LEAD_FORMS } from "@/lib/goals";
import { channel, parseSource, sourceLine } from "@/lib/lead-source";

describe("goals", () => {
  it("have ids the counters accept and a lead goal for every form", () => {
    for (const id of Object.keys(GOALS)) expect(id).toMatch(/^[a-z][a-z0-9_]{1,39}$/);
    for (const k of Object.keys(LEAD_FORMS)) expect(GOALS).toHaveProperty(`lead_${k}`);
  });
});

describe("parseSource", () => {
  it("keeps known fields only, trimmed", () => {
    const s = parseSource({
      first: { utm_source: "yandex", utm_medium: "cpc", yclid: "123", evil: "x", landing: "/ru/" },
      last: { ref: "google.com", at: "2026-12-22T10:00:00Z" },
      ym_uid: "1700000000123456789",
      ga_cid: "123456789.1700000000",
      extra: { a: 1 },
    });
    expect(s).toEqual({
      first: { utm_source: "yandex", utm_medium: "cpc", yclid: "123", landing: "/ru/" },
      last: { ref: "google.com", at: "2026-12-22T10:00:00Z" },
      ym_uid: "1700000000123456789",
      ga_cid: "123456789.1700000000",
    });
  });
  it("drops markup, bad ids and empty input", () => {
    expect(parseSource({ last: { utm_campaign: "<b>x</b>" } })).toEqual({ last: { utm_campaign: "bx/b" } });
    expect(parseSource({ ym_uid: "abc", ga_cid: "1.2.3" })).toBeNull();
    expect(parseSource("x")).toBeNull();
    expect(parseSource({ last: { utm_source: "a".repeat(500) } })?.last?.utm_source).toHaveLength(200);
  });
});

describe("channel", () => {
  it("names the source", () => {
    expect(channel({ yclid: "1" }).label).toBe("Яндекс Директ");
    expect(channel({ utm_source: "yandex", utm_medium: "cpc" }).label).toBe("Яндекс Директ");
    expect(channel({ gclid: "x" }).label).toBe("Google Ads");
    expect(channel({ utm_source: "newsletter", utm_medium: "email" })).toEqual({ label: "Метка: {0}", arg: "newsletter / email" });
    expect(channel({ ref: "yandex.ru" }).label).toBe("Яндекс, поиск");
    expect(channel({ ref: "www.google.com.tr" }).label).toBe("Google, поиск");
    expect(channel({ ref: "restproperty.ru" })).toEqual({ label: "Переход с сайта {0}", arg: "restproperty.ru" });
    expect(channel(undefined).label).toBe("Прямой заход");
  });
  it("writes one line for the notification", () => {
    expect(sourceLine({ last: { yclid: "1", utm_campaign: "antalya" }, first: { ref: "google.com" } })).toBe("Яндекс Директ, кампания antalya; первый раз: Google, поиск");
    expect(sourceLine(null)).toBe("Прямой заход");
  });
});

import { describe, expect, it } from "vitest";
import { ipHash, parseLead } from "@/lib/leads";
import { linkGoals } from "@/lib/track";

describe("parseLead", () => {
  const ok = { name: "Анна", phone: "+7 (999) 123-45-67", consent: true };
  it("accepts a normal lead and tidies spaces", () => {
    const r = parseLead({ ...ok, name: "  Анна   Петрова ", context: "объект ID 1046" });
    expect(r).toEqual({ lead: { name: "Анна Петрова", phone: "+7 (999) 123-45-67", context: "объект ID 1046", message: undefined, page: undefined, lang: undefined, source: null } });
  });
  it("needs a name, a real phone number and consent", () => {
    expect(parseLead({ ...ok, name: "A" })).toHaveProperty("error");
    expect(parseLead({ ...ok, phone: "12345" })).toHaveProperty("error");
    expect(parseLead({ ...ok, phone: "call me +7 999 123 45 67" })).toHaveProperty("error");
    expect(parseLead({ ...ok, consent: false })).toHaveProperty("error");
    expect(parseLead({ ...ok, consent: "true" })).toHaveProperty("error");
  });
  it("cuts overly long fields", () => {
    const r = parseLead({ ...ok, message: "x".repeat(5000) });
    expect("lead" in r && r.lead.message?.length).toBe(1000);
  });
});

describe("ipHash", () => {
  it("is stable within a day, differs between days and never contains the IP", () => {
    expect(ipHash("1.2.3.4", "2026-11-28")).toBe(ipHash("1.2.3.4", "2026-11-28"));
    expect(ipHash("1.2.3.4", "2026-11-28")).not.toBe(ipHash("1.2.3.4", "2026-11-29"));
    expect(ipHash("1.2.3.4", "2026-11-28")).not.toContain("1.2.3.4");
  });
});

describe("linkGoals", () => {
  it("maps contact and map links to goals", () => {
    expect(linkGoals("https://wa.me/905455550555?text=hi")).toEqual(["contact", "whatsapp_click"]);
    expect(linkGoals("https://t.me/AZPOproperties")).toEqual(["contact", "telegram_click"]);
    expect(linkGoals("tel:+905455550555")).toEqual(["contact", "phone_click"]);
    expect(linkGoals("mailto:info@azpo.ru")).toEqual(["contact", "email_click"]);
    expect(linkGoals("https://maps.app.goo.gl/abc")).toEqual(["map_open"]);
    expect(linkGoals("https://yandex.ru/maps/-/CDabc")).toEqual(["map_open"]);
    expect(linkGoals("/ru/turkey/")).toEqual([]);
  });
});

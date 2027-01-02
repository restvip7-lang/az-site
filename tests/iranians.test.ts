import { describe, expect, it } from "vitest";
import { OFFICE_HOURS } from "@/lib/contacts";
import { IR_AHEAD, IR_CALL_HOURS, IR_TOPICS, IR_VIA, clock, irAsk } from "@/lib/fa/iran-form";
import { TOMAN, liveCtx } from "@/lib/fa/guide-live";
import { IR_BUYERS, IR_WORDS, START_TOMAN, irTexts } from "@/lib/fa/iranians";
import { guideCtx } from "@/lib/guide";
import { setLang } from "@/lib/lang";
import type { PriceCtx } from "@/lib/prices";

setLang("fa");
const rates = { EUR: 1, USD: 1.17, TRY: 50, RUB: 92 };
const city = { one: { eur: 98_000, from: false }, two: null, three: null, house: null };
const prices = { city: { alanya: city, antalya: city }, costs: null } as unknown as PriceCtx;
const none = { city: { alanya: { ...city, one: null }, antalya: city }, costs: null } as unknown as PriceCtx;
const texts = (all: PriceCtx) => irTexts(liveCtx(guideCtx(rates.TRY), rates, { all, alanya: all, antalya: all, projects: { all: 0, alanya: 0, antalya: 0 } }));

describe("page for Iranian buyers", () => {
  it("adds up the homes bought", () => {
    expect(IR_BUYERS.places.reduce((n, p) => n + p.n, 0)).toBe(IR_BUYERS.total);
  });
  it("offers calls within the office hours", () => {
    const week = OFFICE_HOURS[0];
    expect(clock(IR_CALL_HOURS[0][0] - IR_AHEAD).padStart(5, "0")).toBe(week.opens);
    expect(clock(IR_CALL_HOURS[IR_CALL_HOURS.length - 1][1] - IR_AHEAD)).toBe(week.closes);
  });
  it("tells the manager what to answer, how and when", () => {
    const [ru, own] = irAsk(["مالیات", "خرید و پرداخت"], IR_VIA[0], [570, 750]).split(" // ");
    expect(ru).toBe("Консультация для иранцев; вопросы: покупка и оплата, налоги; звонок с 9:30 до 12:30 по Ирану (в Турции с 9:00 до 12:00)");
    expect(own).toBe("مشاوره برای ایرانیان؛ دربارهٔ خرید و پرداخت، مالیات؛ تماس از 9:30 تا 12:30 به وقت ایران (در ترکیه 9:00 تا 12:00)");
    expect(irAsk([], "واتساپ")).toBe("Консультация для иранцев; ответить в WhatsApp // مشاوره برای ایرانیان؛ پاسخ در واتساپ");
    for (const part of irAsk(IR_TOPICS, IR_VIA[0], [930, 1110]).split(" // ")) expect(part.length).toBeLessThanOrEqual(200);
  });
  it("counts toman by one rate", () => {
    const t = texts(prices);
    expect(t.facts[0][0]).toBe(`≈ ${Math.round((98_000 * 1.17 * TOMAN.perUsd) / 1e9)} میلیارد تومان`);
    expect(t.prices.lead).toContain(TOMAN.day);
    expect(START_TOMAN).toBeLessThan(200_000 * TOMAN.perUsd);
  });
  it("has no empty places when the catalogue has no typical price", () => {
    const t = texts(none);
    expect(t.facts).toHaveLength(3);
    expect(JSON.stringify(t)).not.toMatch(/undefined|null|NaN/);
  });
  it("links only to Persian pages and keeps the promises out", () => {
    const text = JSON.stringify(texts(prices));
    for (const [, href] of text.matchAll(/\]\((\S+?)\)/g)) expect(href).toMatch(/^\/fa\//);
    expect(text).toContain("AZPO پول را از ایران منتقل نمی‌کند");
    expect(text).not.toMatch(/تضمین|گارانتی/);
  });
  it("writes the shared words in both alphabets", () => {
    for (const [fa, tr] of IR_WORDS) {
      expect(fa).toMatch(/^[\u0600-\u06ff]+$/);
      expect(tr).toMatch(/^[a-zçğıöşü]+$/);
    }
  });
});

import { describe, expect, it, vi } from "vitest";
import { readStart, startUrl } from "@/lib/alert-bot";
import { confirmLetter, newsLetter, newsMessage, startedMessage } from "@/lib/alert-letters";
import { findFor, readWhat, sayWhat, whatPath } from "@/lib/alert-query";
import { alertToken, readAlertToken, type AlertRow } from "@/lib/alerts";
import type { Property } from "@/lib/api";
import { geoIndex } from "@/lib/catalog";
import { withLang } from "@/lib/lang";

// Next.js puts it on globalThis; without it withLang() can't switch the language.
await vi.hoisted(async () => {
  Object.assign(globalThis, { AsyncLocalStorage: (await import("node:async_hooks")).AsyncLocalStorage });
});

const obj = (id: number, over: Partial<Property> = {}) => ({
  id, title: "Квартира 2+1", city: "alanya", district: "Махмутлар", districtSlug: "mahmutlar", price: 120000, priceEur: 120000, priceMax: null, currency: "EUR", area: 95,
  bedMin: 2, bedMax: 2, bedKnown: true, studio: false, types: ["Квартиры"], tags: ["Вторичное жилье"], photoCount: 0, images: [], isProject: false, bathrooms: 1, bathroomsMax: null, exclusive: null, ...over,
}) as unknown as Property;
const all = [obj(1), obj(2, { bedMin: 1, bedMax: 1, priceEur: 80000, price: 80000 }), obj(3, { districtSlug: "oba", district: "Оба" })];
const geo = geoIndex(all);
const what = (path: string, filters = "") => readWhat(path, new URLSearchParams(filters), geo);

describe("what a subscription looks for", () => {
  it("reads a catalogue page with its filters and leads back to it", () => {
    const w = what("/ru/turkey/alanya/mahmutlar/sale/apartments/", "price_to=150000&rooms=2&sort=price&q=x")!;
    expect(w).toEqual({ q: { city: "alanya", district: "mahmutlar", type: "apartments" }, f: { price_to: 150000, rooms: 2 } });
    expect(findFor(all, w).map((p) => p.id)).toEqual([1]);
    const back = whatPath(w, "ru").split("?");
    expect(what(back[0], back[1])).toEqual(w);
  });
  it("does not take other pages and unknown conditions", () => {
    expect(what("/ru/about/")).toBeNull();
    expect(what("/ru/turkey/nowhere/")).toBeNull();
    expect(what("/ru/turkey/alanya/sale/id1/")).toBeNull();
    expect(what("/ru/turkey/", "tags=nonsense")!.f.tags).toBeUndefined();
  });
  it("names the search in words", () => {
    const w = what("/ru/turkey/alanya/mahmutlar/sale/apartments/", "price_from=50000&price_to=150000&rooms=2")!;
    expect(withLang("ru", () => sayWhat(w))).toMatch(/Махмутлар.*, 2\+1, от 50.000 до 150.000.€$/);
    expect(withLang("en", () => sayWhat(w))).toMatch(/Mahmutlar.*, 2\+1, €50.000 to €150.000$/);
  });
});

describe("the link in a letter", () => {
  const key = "abcdefghijklmnopqrstuv";
  it("holds the subscription and its key", () => {
    expect(readAlertToken(alertToken({ id: 12, key }))).toEqual({ id: 12, key });
    for (const bad of [null, "", "12", `12.${key}x`, `x.${key}`, `12.${key.slice(1)}'`]) expect(readAlertToken(bad)).toBeNull();
  });
});

describe("the bot", () => {
  it("knows the subscription by the link that opened it", () => {
    const key = "ab-_efghijklmnopqrstuv";
    const url = new URL(startUrl("azpo_new_bot", { id: 7, key } as AlertRow));
    expect(url.searchParams.get("start")).toMatch(/^[\w-]{1,64}$/); // what Telegram lets through
    expect(readStart(`/start ${url.searchParams.get("start")}`)).toEqual({ id: 7, key });
    expect(readStart("/start")).toBeNull();
  });
  it("sends the objects with link buttons, within Telegram's limit", () => {
    withLang("ru", () => {
      const m = newsMessage(Array.from({ length: 9 }, (_, i) => obj(i + 1)), "Квартиры <в> Алании", "https://azpo.ru/a", "https://azpo.ru/b");
      expect(m.html).toMatch(/^<b>9 новых объектов<\/b>\nКвартиры &lt;в&gt; Алании/);
      expect(m.html.length).toBeLessThan(4096);
      expect(m.html).toContain("utm_medium=telegram");
      expect(m.buttons).toEqual([["Ещё 3 и все подходящие", "https://azpo.ru/a"], ["Отписаться или изменить", "https://azpo.ru/b"]]);
      expect(startedMessage("Виллы", 0, "https://azpo.ru/a", "https://azpo.ru/b").buttons).toHaveLength(1);
    });
  });
});

describe("letters", () => {
  const manage = "https://azpo.ru/ru/alerts/?t=1.k";
  it("asks to confirm, and says so when there is nothing to confirm", () => {
    withLang("ru", () => {
      expect(confirmLetter("Квартиры", manage, false).html).toContain("Подтвердить подписку");
      expect(confirmLetter("Квартиры", manage, true).html).not.toContain("Подтвердить подписку");
    });
  });
  it("lists the objects, marks the links as the letter's and lets unsubscribe", () => {
    const { subject, html } = withLang("ru", () => newsLetter(Array.from({ length: 8 }, (_, i) => obj(i + 1)), "Квартиры <в> Алании", "https://azpo.ru/ru/turkey/alanya/", manage));
    expect(subject).toMatch(/^8 новых объектов: /);
    expect(html.match(/<br>ID \d+/g)).toHaveLength(6);
    expect(html).toContain("Ещё 2 и все подходящие");
    expect(html).toContain("utm_source=alerts&amp;utm_medium=email");
    expect(html).toContain("Квартиры &lt;в&gt; Алании");
    expect(html).toContain(`href="${manage}"`);
    expect(withLang("en", () => newsLetter([obj(1)], "x", "/", manage)).html).not.toMatch(/[а-яё]/i);
  });
});

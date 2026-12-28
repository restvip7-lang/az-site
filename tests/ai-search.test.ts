import { describe, expect, it } from "vitest";
import { parseRequest, requestHref, withoutChips, type AiVocab } from "@/lib/ai-search";

const v: AiVocab = {
  cities: [
    { slug: "alanya", label: "Алания", forms: ["Алания", "Алании", "Alanya"] },
    { slug: "antalya", label: "Анталия", forms: ["Анталия", "Анталии", "Antalya"] },
    { slug: "istanbul", label: "Стамбул", forms: ["Стамбул", "Стамбуле", "Istanbul"] },
  ],
  districts: [
    { slug: "mahmutlar", city: "alanya", label: "Махмутлар", forms: ["Махмутлар", "Махмутларе", "Mahmutlar"] },
    { slug: "oba", city: "alanya", label: "Оба", forms: ["Оба", "Оба", "Oba"] },
    { slug: "konyaalti", city: "antalya", label: "Коньяалты", forms: ["Коньяалты", "Коньяалты", "Konyaalti"] },
  ],
  types: [
    { slug: "apartments", label: "Квартиры", residential: true },
    { slug: "villas", label: "Виллы", residential: true },
    { slug: "penthouses", label: "Пентхаусы", residential: true },
  ],
  features: [
    { slug: "sea-view", label: "С видом на море" },
    { slug: "first-line", label: "На первой линии" },
    { slug: "citizenship", label: "Под гражданство" },
    { slug: "residence-permit", label: "Под ВНЖ" },
    { slug: "new", label: "Новостройки" },
    { slug: "investment", label: "Для инвестиций" },
    { slug: "exclusive", label: "Эксклюзив AZPO" },
  ],
};

const href = (q: string) => requestHref(parseRequest(q, v), v);

describe("exclusives", () => {
  it("go to their own landing, or stay a condition next to a type", () => {
    expect(href("эксклюзивы в Алании")).toBe("/ru/turkey/alanya/sale/exclusive/");
    expect(href("эксклюзивная квартира в Алании до 120000 евро")).toBe("/ru/turkey/alanya/sale/apartments/?price_to=120000&tags=exclusive");
  });
});

describe("AI search rules", () => {
  it("reads city, rooms, budget and a feature", () => {
    const r = parseRequest("Двушка в Аланье до 150 тысяч с видом на море", v);
    expect(r).toMatchObject({ city: "alanya", rooms: 2, priceTo: 150_000, features: ["sea-view"] });
    expect(href("Двушка в Аланье до 150 тысяч с видом на море")).toBe("/ru/turkey/alanya/sale/apartments/sea-view/?rooms=2&price_to=150000");
  });

  it("uses a district and its city", () => {
    expect(href("квартира 1+1 в Махмутларе")).toBe("/ru/turkey/alanya/mahmutlar/sale/apartments/1-bedroom/");
  });

  it("reads Оба only as a capitalised whole word", () => {
    expect(parseRequest("квартира в Обе", v).district).toBeUndefined();
    expect(parseRequest("квартира Оба", v).district).toBe("oba");
    expect(parseRequest("нравятся оба района в Алании", v).district).toBeUndefined();
  });

  it("budget landings and ranges", () => {
    expect(href("квартира до 100 000 евро")).toBe("/ru/turkey/sale/apartments/price-to-100000/");
    expect(parseRequest("вилла от 300 до 500 тыс", v)).toMatchObject({ type: "villas", priceFrom: 300_000, priceTo: 500_000 });
    expect(parseRequest("до 1,2 млн", v).priceTo).toBe(1_200_000);
    expect(parseRequest("до 150к", v).priceTo).toBe(150_000);
  });

  it("does not take rooms or years for a price", () => {
    const r = parseRequest("2+1 под гражданство, сдача через 2 года", v);
    expect(r.priceTo).toBeUndefined();
    expect(r.rooms).toBe(2);
  });

  it("puts extra features into tags", () => {
    expect(href("пентхаус под гражданство с видом на море в Анталии")).toBe("/ru/turkey/antalya/sale/penthouses/sea-view/?tags=citizenship");
  });

  it("removing chips changes the address", () => {
    const r = parseRequest("вилла в Махмутларе до 400 000", v);
    expect(requestHref(withoutChips(r, new Set(["district"])), v)).toBe("/ru/turkey/alanya/sale/villas/?price_to=400000");
    expect(requestHref(withoutChips(r, new Set(["city"])), v)).toBe("/ru/turkey/sale/villas/?price_to=400000");
  });

  it("English", () => {
    expect(requestHref(parseRequest("2 bedroom flat in Alanya under 200k sea view", v, "en"), v, "en")).toBe("/en/turkey/alanya/sale/apartments/sea-view/?rooms=2&price_to=200000");
  });

  it("nothing understood", () => {
    expect(parseRequest("хочу что-нибудь красивое", v).chips).toEqual([]);
  });
});

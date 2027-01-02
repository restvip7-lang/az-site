import { describe, expect, it } from "vitest";
import { EMPTY, classicHref, fromAi } from "@/lib/hero-search";

const types = [{ value: "apartments", residential: true }, { value: "villas", residential: true }, { value: "commercial", residential: false }];

describe("classicHref", () => {
  it("whole catalogue when nothing is chosen", () => {
    expect(classicHref(EMPTY, types, "ru")).toBe("/ru/turkey/");
  });
  it("rooms of a residential type go to the rooms landing", () => {
    expect(classicHref({ ...EMPTY, city: "alanya", type: "apartments", rooms: "2" }, types, "ru")).toBe("/ru/turkey/alanya/sale/apartments/2-bedrooms/");
  });
  it("a landing budget becomes the price landing, any other price stays a parameter", () => {
    expect(classicHref({ ...EMPTY, city: "alanya", type: "apartments", max: "150 000" }, types, "ru")).toBe("/ru/turkey/alanya/sale/apartments/price-to-150000/");
    expect(classicHref({ ...EMPTY, city: "alanya", type: "apartments", max: "120000" }, types, "ru")).toBe("/ru/turkey/alanya/sale/apartments/?price_to=120000");
  });
  it("the new-builds tab goes to the developers' projects", () => {
    expect(classicHref({ ...EMPTY, city: "alanya", complexes: "1", type: "villas", max: "200000" }, types, "ru")).toBe("/ru/turkey/alanya/sale/complexes/?price_to=200000");
  });
  it("citizenship without a type has its own landing", () => {
    expect(classicHref({ ...EMPTY, city: "alanya", feature: "citizenship" }, types, "ru")).toBe("/ru/turkey/alanya/sale/citizenship/");
  });
  it("exclusives have their own landing, and with a type they are one more condition", () => {
    expect(classicHref({ ...EMPTY, city: "alanya", feature: "exclusive" }, types, "ru")).toBe("/ru/turkey/alanya/sale/exclusive/");
    expect(classicHref({ ...EMPTY, type: "villas", feature: "exclusive" }, types, "en")).toBe("/en/turkey/sale/villas/?tags=exclusive");
  });
  it("a feature without a type lands under apartments, rooms then go to a parameter", () => {
    expect(classicHref({ ...EMPTY, city: "antalya", feature: "sea-view", rooms: "3" }, types, "en")).toBe("/en/turkey/antalya/sale/apartments/sea-view/?rooms=3");
  });
  it("rooms without a type stay a parameter of the hub, which does not redirect", () => {
    expect(classicHref({ ...EMPTY, rooms: "0", min: "50000" }, types, "ru")).toBe("/ru/turkey/?rooms=0&price_from=50000");
  });
});

describe("fromAi", () => {
  it("fills the classic fields from the AI result", () => {
    const s = fromAi({ city: "alanya", district: "mahmutlar", rooms: 7, priceTo: 200000, features: ["sea-view", "pool"], chips: [] });
    expect(s).toEqual({ ...EMPTY, city: "alanya", district: "mahmutlar", rooms: "5", max: "200000", feature: "sea-view" });
  });
});

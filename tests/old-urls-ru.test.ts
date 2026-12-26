import { describe, expect, it } from "vitest";
import { oldListing } from "@/lib/old-urls";
import type { GeoIndex } from "@/lib/catalog";

const geo = {
  cities: new Map([
    ["alanya", { count: 3, districts: new Map([["mahmutlar", { count: 1, name: "Mahmutlar" }], ["kestel", { count: 1, name: "Kestel" }]]) }],
    ["antalya", { count: 1, districts: new Map([["konyaalti", { count: 1, name: "Konyaaltı" }], ["kas", { count: 1, name: "Kaş" }]]) }],
    ["istanbul", { count: 1, districts: new Map([["beyoglu", { count: 1, name: "Beyoğlu" }]]) }],
  ]),
} as unknown as GeoIndex;

describe("old catalogue addresses", () => {
  it("reads a type, a place and a selection in any order", () => {
    expect(oldListing(["apartments"], geo)).toEqual({ type: "apartments" });
    expect(oldListing(["villas"], geo)).toEqual({ type: "villas" });
    expect(oldListing(["alaniya"], geo)).toEqual({ city: "alanya" });
    expect(oldListing(["mahmutlar"], geo)).toEqual({ city: "alanya", district: "mahmutlar" });
    expect(oldListing(["apartments", "alaniya"], geo)).toEqual({ city: "alanya", type: "apartments" });
    expect(oldListing(["alaniya", "apartments"], geo)).toEqual({ city: "alanya", type: "apartments" });
    expect(oldListing(["apartments", "kestel"], geo)).toEqual({ city: "alanya", district: "kestel", type: "apartments" });
    expect(oldListing(["villas", "vid-na-more"], geo)).toEqual({ type: "villas", feature: "sea-view" });
    expect(oldListing(["vtorichnaya"], geo)).toEqual({ type: "apartments", feature: "resale" });
    expect(oldListing(["antaliya", "page", "2"], geo)).toEqual({ city: "antalya" });
  });
  it("returns null when nothing is recognised", () => {
    expect(oldListing([], geo)).toBeNull();
    expect(oldListing(["something"], geo)).toBeNull();
  });
  it("knows old place words and old type words", () => {
    expect(oldListing(["stambul"], geo)).toEqual({ city: "istanbul" });
    expect(oldListing(["apartments", "stambul"], geo)).toEqual({ city: "istanbul", type: "apartments" });
    expect(oldListing(["bejoglu"], geo)).toEqual({ city: "istanbul", district: "beyoglu" });
    expect(oldListing(["esenyurt"], geo)).toEqual({ city: "istanbul" });
    expect(oldListing(["konyaalty"], geo)).toEqual({ city: "antalya", district: "konyaalti" });
    expect(oldListing(["kalkan"], geo)).toEqual({ city: "antalya", district: "kas" });
    expect(oldListing(["lara"], geo)).toEqual({ city: "antalya" }); // no such district in the catalogue → the city
    expect(oldListing(["fethie"], geo)).toEqual({}); // no objects in Fethiye now → the catalogue
    expect(oldListing(["izmir"], geo)).toEqual({});
    expect(oldListing(["antaliya", "konyaalty"], geo)).toEqual({ city: "antalya", district: "konyaalti" });
    expect(oldListing(["commercial"], geo)).toEqual({ type: "commercial" });
    expect(oldListing(["hotels", "alaniya"], geo)).toEqual({ city: "alanya", type: "hotels" });
    expect(oldListing(["duplex"], geo)).toEqual({ type: "duplexes" });
    expect(oldListing(["new-buildings", "stambul"], geo)).toEqual({ city: "istanbul", type: "apartments", feature: "new" });
    expect(oldListing(["commercial", "vtorichnaya"], geo)).toEqual({ type: "commercial" });
    expect(oldListing(["zemlya"], geo)).toEqual({});
    expect(oldListing(["villas", "page", "3"], geo)).toEqual({ type: "villas" });
  });
});

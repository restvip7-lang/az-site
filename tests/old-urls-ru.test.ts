import { describe, expect, it } from "vitest";
import { oldListing } from "@/lib/old-urls";
import type { GeoIndex } from "@/lib/catalog";

const geo = {
  cities: new Map([
    ["alanya", { count: 3, districts: new Map([["mahmutlar", { count: 1, name: "Mahmutlar" }], ["kestel", { count: 1, name: "Kestel" }]]) }],
    ["antalya", { count: 1, districts: new Map() }],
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
});

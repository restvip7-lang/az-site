import { describe, expect, it } from "vitest";
import { oldUrlTarget } from "@/lib/old-urls";

describe("old English blog", () => {
  it("leads each post to the closest English page", async () => {
    expect(await oldUrlTarget("/en/blog/turkish-citizenship-by-investment-in-2025/")).toBe("/en/services/citizenship/");
    expect(await oldUrlTarget("/en/blog/conditions-for-permanent-residence-in-turkey/")).toBe("/en/services/residence-permit/");
    expect(await oldUrlTarget("/en/blog/how-far-is-alanya-from-antalya-airport/")).toBe("/en/transfer/");
    expect(await oldUrlTarget("/en/blog/cullinan-belek-review-2025-an-in-depth-personal-experience/")).toBe("/en/turkey/antalya/");
    expect(await oldUrlTarget("/en/blog/shopping-in-alanya/")).toBe("/en/turkey/alanya/");
    expect(await oldUrlTarget("/en/blog/can-foreigners-buy-property-in-turkey/")).toBe("/en/services/due-diligence/");
    expect(await oldUrlTarget("/en/blog/cost-of-living-in-turkey-in-2025/")).toBe("/en/services/after-sales/");
    expect(await oldUrlTarget("/en/blog/do-you-pay-tourist-tax-in-turkey/")).toBe("/en/services/after-sales/");
    expect(await oldUrlTarget("/en/blog/understanding-property-tax-in-turkey-in-2025/")).toBe("/en/services/due-diligence/");
    expect(await oldUrlTarget("/en/en/blog/where-to-buy-property-in-turkey/")).toBe("/en/turkey/");
    expect(await oldUrlTarget("/en/blog/")).toBe("/en/");
    expect(await oldUrlTarget("/en/unknown-page/")).toBeNull();
  });
});

describe("old Russian sections without a page of their own", () => {
  it("leads amenity lists to the catalogue and news to the news section", async () => {
    expect(await oldUrlTarget("/infrastructure/zakrytyj-bassejn/page/7/")).toBe("/ru/turkey/");
    expect(await oldUrlTarget("/infrastructure/konserzh/")).toBe("/ru/turkey/");
    expect(await oldUrlTarget("/property-feature/dzhakuzi/")).toBe("/ru/turkey/");
    expect(await oldUrlTarget("/news/")).toBe("/ru/blog/news/");
    expect(await oldUrlTarget("/news/v-alane-projdut-sorevnovaniya-po-velosportu/")).toBe("/ru/blog/news/");
    expect(await oldUrlTarget("/news/wp-login.php")).toBeNull();
  });
});

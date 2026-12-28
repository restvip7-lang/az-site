import { describe, expect, it, vi } from "vitest";
import { AIDAT, upkeep } from "@/lib/guide/costs";
import { findPoint, pointOfUrl } from "@/lib/map-point";
import { shorten } from "@/lib/pdf/object-pdf";

describe("coordinates of a map link", () => {
  it("takes the place, not the middle of the view", () => {
    expect(pointOfUrl("https://www.google.com/maps/place/X/@36.50,32.10,15z/data=!3m1!4b1!4m6!3m5!1s0x0!8m2!3d36.5552!4d32.0331!16s")).toEqual({ lat: 36.5552, lng: 32.0331 });
    expect(pointOfUrl("https://www.google.com/maps/@36.50,32.10,15z")).toEqual({ lat: 36.5, lng: 32.1 });
  });
  it("reads queries and searches by coordinates", () => {
    expect(pointOfUrl("https://maps.google.com/?q=36.5552,32.0331")).toEqual({ lat: 36.5552, lng: 32.0331 });
    expect(pointOfUrl("https://www.google.com/maps/search/36.5552,+32.0331?entry=tts")).toEqual({ lat: 36.5552, lng: 32.0331 });
    expect(pointOfUrl("https://www.google.com/maps/place/36.5552%2C32.0331")).toEqual({ lat: 36.5552, lng: 32.0331 });
  });
  it("knows that Yandex writes the longitude first", () => {
    expect(pointOfUrl("https://yandex.ru/maps/?ll=32.10%2C36.50&pt=32.0331%2C36.5552&z=16")).not.toBeNull();
    expect(pointOfUrl("https://yandex.com.tr/maps/?pt=32.0331,36.5552&z=16")).toEqual({ lat: 36.5552, lng: 32.0331 });
  });
  it("ignores points outside of Turkey and links without a place", () => {
    expect(pointOfUrl("https://www.google.com/maps/@55.75,37.61,15z")).toBeNull();
    expect(pointOfUrl("https://maps.app.goo.gl/abc")).toBeNull();
  });
});

describe("short map links", () => {
  const to = (location: string | null, status = 302) => new Response(null, { status, headers: location ? { location } : {} });
  it("follows a short link and the consent page", async () => {
    const get = vi.fn().mockResolvedValue(to("https://consent.google.com/m?continue=https%3A%2F%2Fmaps.google.com%2F%3Fq%3D36.5552%2C32.0331"));
    expect(await findPoint("https://maps.app.goo.gl/abc", get)).toEqual({ lat: 36.5552, lng: 32.0331 });
    expect(get).toHaveBeenCalledTimes(1);
  });
  it("opens map hosts only", async () => {
    const get = vi.fn().mockResolvedValue(to("http://127.0.0.1:5432/"));
    expect(await findPoint("https://example.com/?a=1", get)).toBeNull();
    expect(get).not.toHaveBeenCalled();
    expect(await findPoint("https://goo.gl/maps/abc", get)).toBeNull();
    expect(get).toHaveBeenCalledTimes(1);
  });
  it("leaves a link for later when the service does not answer", async () => {
    await expect(findPoint("https://maps.app.goo.gl/abc", vi.fn().mockResolvedValue(to(null, 429)))).rejects.toThrow();
  });
});

describe("cost of keeping a home", () => {
  it("shows the usual range until the fee of the building is known", () => {
    const usual = upkeep({ area: 75, aidat: null }, 50);
    expect(usual).toMatchObject({ known: false, aidat: { min: AIDAT[0] / 50, max: AIDAT[1] / 50 } });
    expect(upkeep({ area: 75, aidat: 2800 }, 50)).toMatchObject({ known: true, aidat: { min: 56, max: 56 } });
  });
});

describe("description in the presentation", () => {
  it("ends with a whole sentence", () => {
    expect(shorten("Первое предложение. Второе предложение длиннее первого.", 30)).toBe("Первое предложение.");
    expect(shorten("Короткий текст", 30)).toBe("Короткий текст");
    expect(shorten("слово ".repeat(20), 30)).toMatch(/^(слово ?)+…$/);
  });
});

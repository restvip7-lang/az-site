import sharp from "sharp";
import { expect, test, vi } from "vitest";

// Next.js sets it on the server; @/lib/lang keeps the language of a route handler in it.
await vi.hoisted(async () => {
  (globalThis as { AsyncLocalStorage?: unknown }).AsyncLocalStorage = (await import("node:async_hooks")).AsyncLocalStorage;
});

const object = { id: 916, city: "istanbul", district: "Бакыркёй", districtSlug: "bakirkoy", types: ["apartment"], bedMin: 3, bedMax: 3, living: 1, area: 150, price: 1650000, currency: "USD", isProject: false, tags: [], images: [], photoCount: 0 };
vi.mock("@/lib/api", () => ({ getAllProperties: async () => [object] }));

import { GET } from "@/app/api/og/[file]/route";
import { ogCard } from "@/lib/og";
import { landingOg, objectOg, photoOg } from "@/lib/og-default";

const get = (file: string, query = "") => GET(new Request(`https://azpo.ru/api/og/${file}${query}`), { params: Promise.resolve({ file }) });
const bytes = async (r: Response) => Buffer.from(await r.arrayBuffer());

test("everything written stays inside the middle square, which small previews keep", async () => {
  const card = { photo: null, kicker: "Гюзельоба (Лара), Анталия · ID 1041", title: "Двухкомнатные квартиры в Махмутларе с видом на море и бассейном", badge: "429 объектов · от 1 055 000 €" };
  const { data, info } = await sharp(Buffer.from(await ogCard(card))).greyscale().raw().toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([1200, 630]);
  let off = 0;
  for (let y = 0; y < info.height; y++) {
    const row = y * info.width;
    for (let x = 0; x < info.width; x++) if ((x < 285 || x >= 915) && Math.abs(data[row + x] - data[row + 8]) > 12) off++;
  }
  expect(off).toBe(0);
});

test("object pictures: Russian and English, JPEG up to 300 KB", async () => {
  const [ru, en] = await Promise.all([get("916.jpg").then(bytes), get("en-916.jpg").then(bytes)]);
  expect((await sharp(ru).metadata()).format).toBe("jpeg");
  expect(ru.equals(en)).toBe(false);
  expect(ru.length).toBeLessThan(300_000);
  for (const file of ["1.jpg", "de-916.jpg", "916.png"]) expect((await get(file)).status).toBe(404);
});

test("landing pictures follow the language of the page", async () => {
  const [ru, en] = await Promise.all(["ru", "en"].map((l) => get("landing.jpg", `?p=/${l}/turkey/istanbul/`).then(bytes)));
  expect(ru.equals(en)).toBe(false);
  expect((await get("landing.jpg", "?p=/ru/about/")).status).toBe(404);
  expect((await get("landing.jpg")).status).toBe(404);
});

test("an Unsplash photo that can't be loaded here is left to Unsplash", async () => {
  vi.stubGlobal("fetch", async () => { throw new Error("offline"); });
  const r = await get("photo-1593201357902-a707a6c672a4.jpg");
  vi.unstubAllGlobals();
  expect([r.status, r.headers.get("location")]).toEqual([302, "https://images.unsplash.com/photo-1593201357902-a707a6c672a4?fm=jpg&fit=crop&w=1200&h=630&q=75"]);
});

test("picture addresses", () => {
  expect(objectOg(916, "ru", "").url).toBe("/api/og/916.jpg?v=2");
  expect(objectOg(916, "en", "").url).toBe("/api/og/en-916.jpg?v=2");
  expect(landingOg("/en/turkey/alanya/", "").url).toBe("/api/og/landing.jpg?p=%2Fen%2Fturkey%2Falanya%2F&v=2");
  expect(photoOg("https://images.unsplash.com/photo-1?auto=format&fit=crop&w=1800&q=80")).toBe("/api/og/photo-1.jpg");
  expect(photoOg("/img/blog/a/cover.webp")).toBe("/img/blog/a/cover.webp");
});

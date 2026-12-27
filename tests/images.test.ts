import { describe, expect, it } from "vitest";
import imageLoader from "@/lib/image-loader";
import { allowedLocal, allowedSource } from "@/lib/image-sizes";

describe("image loader", () => {
  it("sends photos through our own route with a fixed width and quality", () => {
    const url = imageLoader({ src: "https://azpo.ru/media/property-images/a b.webp", width: 700, quality: 72 });
    expect(url).toBe("/api/img/?u=https%3A%2F%2Fazpo.ru%2Fmedia%2Fproperty-images%2Fa%20b.webp&w=828&q=70");
  });
  it("caps the width at the largest allowed size", () => {
    expect(imageLoader({ src: "/img/dest/alanya.webp", width: 4000 })).toContain("&w=1920&q=75");
  });
  it("leaves SVG and data URLs alone", () => {
    expect(imageLoader({ src: "/logo.svg", width: 96 })).toBe("/logo.svg");
    expect(imageLoader({ src: "data:image/png;base64,AA", width: 96 })).toBe("data:image/png;base64,AA");
  });
});

describe("image sources", () => {
  it("allows our own media folder, Supabase storage and Unsplash", () => {
    expect(allowedSource("https://azpo.ru/media/objects/x.webp")).not.toBeNull();
    expect(allowedSource("https://abc.supabase.co/storage/v1/object/public/media/x.webp")).not.toBeNull();
    expect(allowedSource("https://images.unsplash.com/photo-1?w=1")).not.toBeNull();
  });
  it("refuses other hosts, paths, http and look-alike hosts (no open proxy)", () => {
    for (const u of [
      "http://azpo.ru/media/x.webp",
      "https://azpo.ru/admin/api/diag/",
      "https://api.azpo.ru/api/files/property-images/x.webp",
      "https://evil.com/api/files/x.webp",
      "https://azpo.ru.evil.com/media/x.webp",
      "https://supabase.co/storage/v1/object/public/x",
      "https://abc.supabase.co/storage/v1/object/sign/x",
      "https://user:pw@azpo.ru/media/x.webp",
      "https://azpo.ru:8443/media/x.webp",
      "not a url",
    ]) expect(allowedSource(u), u).toBeNull();
  });
  it("allows only our public image folders for local paths", () => {
    expect(allowedLocal("/img/dest/alanya.webp")).toBe(true);
    expect(allowedLocal("/brand/azpo-mark.png")).toBe(true);
    expect(allowedLocal("/img/../admin/x.png")).toBe(false);
    expect(allowedLocal("/admin/api/diag/")).toBe(false);
    expect(allowedLocal("/img/x.svg")).toBe(false);
  });
});

describe("Unsplash copies on our own server", () => {
  it("maps a free Unsplash photo to MEDIA_DIR/unsplash/<id>.jpg only when MEDIA_DIR is set", async () => {
    const { unsplashFile } = await import("@/lib/admin/storage");
    const url = "https://images.unsplash.com/photo-1605581810011-c6d684e7ca22?auto=format&fit=crop&w=1800&q=80";
    delete process.env.MEDIA_DIR;
    expect(unsplashFile(url)).toBeNull();
    process.env.MEDIA_DIR = "/media";
    expect(unsplashFile(url)).toBe("/media/unsplash/photo-1605581810011-c6d684e7ca22.jpg");
    expect(unsplashFile("https://images.unsplash.com/photo-1605581810011-c6d684e7ca22")).toBe("/media/unsplash/photo-1605581810011-c6d684e7ca22.jpg");
    for (const bad of ["https://images.unsplash.com/photo-../../etc/passwd", "https://plus.unsplash.com/premium_photo-1", "http://images.unsplash.com/photo-1", "https://images.unsplash.com.evil/photo-1"])
      expect(unsplashFile(bad)).toBeNull();
    delete process.env.MEDIA_DIR;
  });
});

describe("photos in the media folder", () => {
  it("finds the file by its address, old catalogue addresses included, and never leaves the folder", async () => {
    const { mediaFile } = await import("@/lib/admin/storage");
    delete process.env.MEDIA_DIR;
    expect(mediaFile("https://azpo.ru/media/property-images/x.webp")).toBeNull();
    process.env.MEDIA_DIR = "/media";
    process.env.MEDIA_URL = "https://azpo.ru/media/";
    const file = "/media/property-images/дом 1 (2).webp";
    const name = encodeURIComponent("дом 1 (2).webp");
    for (const u of [
      `/media/property-images/${name}`,
      `https://azpo.ru/media/property-images/${name}`,
      `https://api.azpo.ru/api/files/property-images/${name}`,
      `https://api.azpo.com/api/files/property-images/${name}`,
    ]) expect(mediaFile(u), u).toBe(file);
    for (const u of [
      "/media/../etc/passwd",
      "/media/%2e%2e/etc/passwd",
      "/media/objects/..%2f..%2fetc%2fpasswd",
      "/media/objects/%5c..%5cx",
      "/media/objects/a%00.webp",
      "/media/objects/%",
      "/media/",
      "https://api.azpo.ru/api/files/other/x.webp",
      "https://api.azpo.ru/api/dashboard/admin",
      "https://api.azpo.ru.evil.com/api/files/property-images/x.webp",
    ]) expect(mediaFile(u), u).toBeNull();
    delete process.env.MEDIA_DIR;
    delete process.env.MEDIA_URL;
  });
});

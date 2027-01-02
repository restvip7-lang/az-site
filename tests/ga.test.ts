import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gaHost, gaId } from "@/lib/ga";

describe("Google Analytics", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://azpo.ru");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_INTL", "https://azpo.com");
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("is on azpo.com only, never on the Russian site", () => {
    expect(gaId("en")).toBe("G-TEST");
    expect(gaId("ru")).toBeUndefined();
    expect(gaHost("azpo.com")).toBe(true);
    expect(gaHost("azpo.ru")).toBe(false);
    expect(gaHost("localhost")).toBe(false);
  });
  it("is off while all languages live on one domain or no counter is set", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "");
    expect(gaId("en")).toBeUndefined();
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "G-TEST");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_INTL", "");
    expect(gaId("en")).toBeUndefined();
    expect(gaHost("azpo.ru")).toBe(false);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { leadSubject } from "@/lib/lead-card";

describe("the heading of a lead notification", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://azpo.ru"));
  afterEach(() => vi.unstubAllEnvs());

  it("names the site of the page the form was sent from", () => {
    expect(leadSubject(158, { page: "/ru/turkey/", lang: "ru" })).toBe("Новая заявка №158 с azpo.ru");
    expect(leadSubject(157, { page: "/en/contacts/", lang: "en" })).toBe("Новая заявка №157 с azpo.ru/en");
  });

  it("names azpo.com once the other languages live there", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL_INTL", "https://azpo.com");
    expect(leadSubject(158, { page: "/ru/turkey/", lang: "ru" })).toBe("Новая заявка №158 с azpo.ru");
    expect(leadSubject(157, { page: "/en/contacts/", lang: "en" })).toBe("Новая заявка №157 с azpo.com");
  });

  it("falls back to the form's language, then to the Russian site", () => {
    expect(leadSubject(1, { lang: "en-GB" })).toBe("Новая заявка №1 с azpo.ru/en");
    expect(leadSubject(2, { page: "/xx/", lang: "zz" })).toBe("Новая заявка №2 с azpo.ru");
    expect(leadSubject(3, {})).toBe("Новая заявка №3 с azpo.ru");
  });
});

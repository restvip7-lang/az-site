import { describe, expect, it } from "vitest";
import { leadSubject } from "@/lib/lead-card";

describe("the heading of a lead notification", () => {
  it("names the language of the page the form was sent from", () => {
    expect(leadSubject(157, { page: "/en/contacts/", lang: "en" })).toBe("Новая заявка №157 с английского сайта");
    expect(leadSubject(158, { page: "/ru/turkey/", lang: "ru" })).toBe("Новая заявка №158 с русского сайта");
  });

  it("falls back to the form's language, then to no language", () => {
    expect(leadSubject(1, { lang: "en-GB" })).toBe("Новая заявка №1 с английского сайта");
    expect(leadSubject(2, {})).toBe("Новая заявка №2 с сайта");
  });
});

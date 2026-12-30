import { describe, expect, it } from "vitest";
import { RESET_MINUTES, issueReset, readReset, resetFits } from "@/lib/admin/reset-token";
import { askOwnerLetter, changedLetter, resetLetter } from "@/lib/admin/reset-letters";

const key = Buffer.alloc(32, 7);
const staff = { id: 12, email: "anna@azpo.com", password_hash: "scrypt$16384$8$1$salt$hash" };
const now = 1_800_000_000_000;

describe("link of a forgotten password", () => {
  const link = issueReset(key, staff, now);
  it("works for its account until its time is over", () => {
    expect(readReset(link)?.id).toBe(12);
    expect(resetFits(key, staff, link, now)).toBe(true);
    expect(resetFits(key, staff, link, now + RESET_MINUTES * 60_000)).toBe(true);
    expect(resetFits(key, staff, link, now + RESET_MINUTES * 60_000 + 1)).toBe(false);
  });
  it("stops working once the password or the e-mail has changed", () => {
    expect(resetFits(key, { ...staff, password_hash: "scrypt$16384$8$1$salt$other" }, link, now)).toBe(false);
    expect(resetFits(key, { ...staff, email: "other@azpo.com" }, link, now)).toBe(false);
  });
  it("cannot be moved to another account, prolonged or signed with another key", () => {
    const [id, until, mac] = [link.split("-")[0], link.split("-")[1], link.split("-").slice(2).join("-")];
    expect(resetFits(key, { ...staff, id: 13 }, `${(13).toString(36)}-${until}-${mac}`, now)).toBe(false);
    expect(resetFits(key, staff, `${id}-${(now + 86_400_000).toString(36)}-${mac}`, now)).toBe(false);
    expect(resetFits(Buffer.alloc(32, 8), staff, link, now)).toBe(false);
  });
  it("refuses anything that is not a link", () => {
    for (const bad of [undefined, "", "x", "1-2-3", `${link}x`, `${link}/..`]) expect(readReset(bad)).toBeNull();
  });
});

describe("letters of a forgotten password", () => {
  it("speak the language of the person and carry the link", () => {
    const url = "https://azpo.ru/admin/reset/abc/";
    for (const lang of ["ru", "tr", "en"] as const) {
      const l = resetLetter(lang, "Anna Lee", url);
      expect(l.html).toContain(`href="${url}"`);
      expect(l.html).toContain(String(RESET_MINUTES));
      for (const x of [l, askOwnerLetter(lang, "Anna"), changedLetter(lang, "Anna")]) {
        expect(/[А-Яа-яЁё]/.test(x.subject + x.html)).toBe(lang === "ru");
        expect(x.subject + x.html).not.toMatch(/\{\w+\}/);
      }
    }
  });
  it("have no link when there is no second step, and escape the name", () => {
    expect(askOwnerLetter("ru", "Анна").html).not.toContain("href=");
    expect(resetLetter("ru", "<b>x", "https://azpo.ru/").html).not.toContain("<b>x");
  });
});

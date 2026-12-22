import { describe, expect, it } from "vitest";
import { FORM_MAX_MS, issueFormToken, readFormToken } from "@/lib/form-token";
import { spamReason } from "@/lib/leads";

const key = Buffer.alloc(32, 7);

describe("form ticket", () => {
  it("is accepted with its age, and each one has its own number", () => {
    const t = issueFormToken(key, 1_000_000);
    const r = readFormToken(key, t, 1_004_000);
    expect(r).toMatchObject({ age: 4000 });
    expect("nonce" in r && r.nonce.length).toBeGreaterThan(10);
    expect(issueFormToken(key, 1_000_000)).not.toBe(t);
  });
  it("is refused when missing, forged, signed with another key or too old", () => {
    const t = issueFormToken(key, 1_000_000);
    expect(readFormToken(key, undefined)).toEqual({ problem: "missing" });
    expect(readFormToken(key, t.replace(/^\w+/, "zz"), 1_004_000)).toEqual({ problem: "forged" });
    expect(readFormToken(Buffer.alloc(32, 8), t, 1_004_000)).toEqual({ problem: "forged" });
    expect(readFormToken(key, t, 1_000_000 + FORM_MAX_MS + 1)).toEqual({ problem: "stale" });
  });
});

describe("spamReason", () => {
  const lead = { name: "Анна", phone: "+7 999 123-45-67" };
  it("lets ordinary leads through, e-mail and one link included", () => {
    expect(spamReason(lead)).toBeNull();
    expect(spamReason({ ...lead, message: "Пишите на anna@mail.ru, смотрела этот объект https://azpo.ru/ru/turkey/1046/" })).toBeNull();
    expect(spamReason({ ...lead, message: "Можно оплатить криптовалютой?" })).toBeNull();
  });
  it("flags links in the name, several links, markup and adverts", () => {
    expect(spamReason({ ...lead, name: "Best offer www.cheap.xyz" })).toBeTruthy();
    expect(spamReason({ ...lead, message: "http://a.com http://b.com" })).toBeTruthy();
    expect(spamReason({ ...lead, message: "<a href=x>click</a>" })).toBeTruthy();
    expect(spamReason({ ...lead, message: "Продвижение сайтов в топ Яндекса" })).toBeTruthy();
    expect(spamReason({ ...lead, name: "'); drop table leads; --" })).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { inRange } from "@/lib/admin/auth";

describe("leaked-password range answer", () => {
  const body = "0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n00D4F6E8FA6EECAD2A3AA415EEC418D38EC:2\r\n011053FD0102E94D6AE2F8B83D76FAF94F6:0\r\n";
  it("finds a listed suffix", () => expect(inRange(body, "00D4F6E8FA6EECAD2A3AA415EEC418D38EC")).toBe(true));
  it("ignores padding lines with count 0", () => expect(inRange(body, "011053FD0102E94D6AE2F8B83D76FAF94F6")).toBe(false));
  it("misses an unlisted suffix", () => expect(inRange(body, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF")).toBe(false));
});

import { fromBase32, hotp, toBase32, totpStep } from "@/lib/admin/totp";

describe("authenticator codes (RFC 6238)", () => {
  const key = Buffer.from("12345678901234567890");
  it("matches the RFC test vectors", () => {
    expect(hotp(key, Math.floor(59 / 30), 8)).toBe("94287082");
    expect(hotp(key, Math.floor(1111111109 / 30), 8)).toBe("07081804");
  });
  it("round-trips base32", () => expect(fromBase32(toBase32(key)).equals(key)).toBe(true));
  it("accepts the current and neighbouring step only", () => {
    const secret = toBase32(key);
    const now = 1_700_000_000_000;
    const t = Math.floor(now / 30_000);
    expect(totpStep(secret, hotp(key, t), now)).toBe(t);
    expect(totpStep(secret, hotp(key, t + 1), now)).toBe(t + 1);
    expect(totpStep(secret, hotp(key, t - 3), now)).toBeNull();
    expect(totpStep(secret, "12345", now)).toBeNull();
  });
});

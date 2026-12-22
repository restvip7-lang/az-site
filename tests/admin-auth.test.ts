import { describe, expect, it } from "vitest";
import { inRange } from "@/lib/admin/auth";

describe("leaked-password range answer", () => {
  const body = "0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n00D4F6E8FA6EECAD2A3AA415EEC418D38EC:2\r\n011053FD0102E94D6AE2F8B83D76FAF94F6:0\r\n";
  it("finds a listed suffix", () => expect(inRange(body, "00D4F6E8FA6EECAD2A3AA415EEC418D38EC")).toBe(true));
  it("ignores padding lines with count 0", () => expect(inRange(body, "011053FD0102E94D6AE2F8B83D76FAF94F6")).toBe(false));
  it("misses an unlisted suffix", () => expect(inRange(body, "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF")).toBe(false));
});

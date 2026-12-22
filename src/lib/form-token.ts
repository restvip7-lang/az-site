// A signed ticket a lead form gets when it appears on the page, and sends back with the request.
// A bot that posts straight to the API has none; one that fills the form instantly is caught by the
// minimum time; one ticket counts once. People notice nothing.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
export { FORM_MIN_MS } from "./form-token-time";
/** A page left open longer asks for a new ticket (the form does it by itself). */
export const FORM_MAX_MS = 24 * 3600_000;

const b64 = (b: Buffer) => b.toString("base64url");
const sign = (key: Buffer, body: string) => createHmac("sha256", key).update(body).digest().subarray(0, 16);

export function issueFormToken(key: Buffer, now = Date.now()): string {
  const body = `${now.toString(36)}.${b64(randomBytes(12))}`;
  return `${body}.${b64(sign(key, body))}`;
}

/** The ticket's one-time number and age, or why it is not accepted. */
export function readFormToken(key: Buffer, token: unknown, now = Date.now()): { nonce: string; age: number } | { problem: "missing" | "forged" | "stale" } {
  if (typeof token !== "string" || token.length > 120) return { problem: "missing" };
  const parts = token.split(".");
  if (parts.length !== 3) return { problem: "forged" };
  const [at, nonce, mac] = parts;
  const want = sign(key, `${at}.${nonce}`);
  const got = Buffer.from(mac, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return { problem: "forged" };
  const age = now - parseInt(at, 36);
  if (!Number.isFinite(age) || age < -60_000 || age > FORM_MAX_MS) return { problem: "stale" };
  return { nonce, age };
}

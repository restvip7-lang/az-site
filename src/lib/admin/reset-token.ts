// The link of «Забыли пароль?». It is signed over the current password hash and e-mail, so it stops working by itself
// once the password is changed (it counts once), and nothing about it has to be stored.
import { createHmac, timingSafeEqual } from "node:crypto";

export const RESET_MINUTES = 30;

export interface ResetOwner { id: number; email: string; password_hash: string }

const sign = (key: Buffer, s: ResetOwner, until: number) => createHmac("sha256", key).update(JSON.stringify([s.id, until, s.email, s.password_hash])).digest();

export function issueReset(key: Buffer, s: ResetOwner, now = Date.now()): string {
  const until = now + RESET_MINUTES * 60_000;
  return `${s.id.toString(36)}-${until.toString(36)}-${sign(key, s, until).toString("base64url")}`;
}

/** What a link says before it is checked: whose it is and until when. */
export function readReset(token: unknown): { id: number; until: number; mac: Buffer } | null {
  const m = typeof token === "string" ? /^([0-9a-z]{1,6})-([0-9a-z]{6,10})-([\w-]{43})$/.exec(token) : null;
  return m && { id: parseInt(m[1], 36), until: parseInt(m[2], 36), mac: Buffer.from(m[3], "base64url") };
}

/** Whether the link was made for this account as it is now and is still in time. */
export function resetFits(key: Buffer, s: ResetOwner, token: unknown, now = Date.now()): boolean {
  const r = readReset(token);
  if (!r || r.id !== s.id || r.until < now) return false;
  const want = sign(key, s, r.until);
  return r.mac.length === want.length && timingSafeEqual(r.mac, want);
}

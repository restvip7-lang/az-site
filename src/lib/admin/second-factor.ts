// The second step of signing in: a code from an authenticator app or a passkey (fingerprint, face,
// Windows Hello PIN, or a phone via QR code). Between the password and the second step the browser holds
// only a short "pending" cookie, which opens nothing but the second-step page.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import QRCode from "qrcode";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransportFuture,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { db } from "@/lib/db";
import { newTotpSecret, otpauthUri, totpStep } from "@/lib/admin/totp";

const PENDING = "azpo_admin_2fa";
const PENDING_MINUTES = 10;
const MAX_TRIES = 5;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export interface Pending { staff_id: number; email: string; name: string; tries: number; challenge: string | null; new_secret: string | null }
export interface Passkey { id: string; name: string | null; created_at: Date; last_used: Date | null }

/** After a correct password (or an invitation, setup or recovery): the second step is next. */
export async function startPending(staffId: number) {
  const token = randomBytes(32).toString("base64url");
  const sql = await db();
  await sql`delete from login_pending where expires_at < now() or staff_id = ${staffId}`;
  await sql`insert into login_pending (token_hash, staff_id, expires_at) values (${hash(token)}, ${staffId}, now() + make_interval(mins => ${PENDING_MINUTES}))`;
  (await cookies()).set(PENDING, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: PENDING_MINUTES * 60 });
}

const pendingHash = async () => {
  const token = (await cookies()).get(PENDING)?.value;
  return token ? hash(token) : null;
};

export async function pending(): Promise<Pending | null> {
  const h = await pendingHash();
  if (!h) return null;
  const sql = await db();
  const [row] = await sql<Pending[]>`
    select p.staff_id, s.email, s.name, p.tries, p.challenge, p.new_secret from login_pending p join staff s on s.id = p.staff_id
    where p.token_hash = ${h} and p.expires_at > now() and p.tries < ${MAX_TRIES}`;
  return row ?? null;
}

export async function endPending() {
  const h = await pendingHash();
  if (h) {
    const sql = await db();
    await sql`delete from login_pending where token_hash = ${h}`;
  }
  (await cookies()).delete({ name: PENDING, path: "/admin" });
}

/** Counts a wrong code; after several the pending sign-in is closed. Returns the error text to show. */
export async function failPending() {
  const h = await pendingHash();
  const sql = await db();
  const [row] = h ? await sql<{ tries: number }[]>`update login_pending set tries = tries + 1 where token_hash = ${h} returning tries` : [];
  if (!row || row.tries >= MAX_TRIES) {
    await endPending();
    return "Слишком много неверных попыток. Войдите заново с паролем.";
  }
  return "Код не подходит. Проверьте время на телефоне и введите код ещё раз.";
}

/** Where the challenge and an unconfirmed app secret are kept: the pending sign-in, or the signed-in session. */
export type Holder = { table: "login_pending" | "sessions"; hash: string };
export async function holderOf(sessionHash: string | null): Promise<Holder | null> {
  const p = await pendingHash();
  if (p) return { table: "login_pending", hash: p };
  return sessionHash ? { table: "sessions", hash: sessionHash } : null;
}
async function keep(h: Holder, values: { challenge?: string | null; new_secret?: string | null }) {
  const sql = await db();
  await sql`update ${sql(h.table)} set ${sql(values)} where token_hash = ${h.hash}`;
}
async function held(h: Holder) {
  const sql = await db();
  const [row] = await sql<{ challenge: string | null; new_secret: string | null }[]>`select challenge, new_secret from ${sql(h.table)} where token_hash = ${h.hash}`;
  return row ?? { challenge: null, new_secret: null };
}

/* ───────────── What a staff member has ───────────── */

export async function factors(staffId: number) {
  const sql = await db();
  const [s] = await sql<{ totp: boolean }[]>`select totp_secret is not null as totp from staff where id = ${staffId}`;
  const keys = await sql<Passkey[]>`select id, name, created_at, last_used from passkeys where staff_id = ${staffId} order by created_at`;
  return { totp: Boolean(s?.totp), passkeys: keys };
}

/** Removes the app and all passkeys: the next sign-in sets the second step up again. */
export async function resetFactors(staffId: number) {
  const sql = await db();
  await sql`update staff set totp_secret = null, totp_last = 0 where id = ${staffId}`;
  await sql`delete from passkeys where staff_id = ${staffId}`;
}

/* ───────────── Authenticator app ───────────── */

/** The secret to show while the app is being added (the same one until it is confirmed), with its QR code. */
export async function totpDraft(h: Holder, email: string) {
  let secret = (await held(h)).new_secret;
  if (!secret) {
    secret = newTotpSecret();
    await keep(h, { new_secret: secret });
  }
  const uri = otpauthUri(email, secret);
  return { secret, qr: await QRCode.toDataURL(uri, { margin: 1, width: 220, errorCorrectionLevel: "M" }) };
}

/** Confirms the app with its first code and saves it. Returns an error text or null. */
export async function totpConfirm(h: Holder, staffId: number, code: string) {
  const secret = (await held(h)).new_secret;
  if (!secret) return "Обновите страницу и отсканируйте QR-код ещё раз.";
  const step = totpStep(secret, code);
  if (step === null) return "Код не подходит. Проверьте, что отсканировали этот QR-код, и введите свежий код.";
  const sql = await db();
  await sql`update staff set totp_secret = ${secret}, totp_last = ${step} where id = ${staffId}`;
  await keep(h, { new_secret: null });
  return null;
}

/** Checks a code at sign-in; a code is accepted once. */
export async function totpCheck(staffId: number, code: string) {
  const sql = await db();
  const [s] = await sql<{ totp_secret: string | null; totp_last: string }[]>`select totp_secret, totp_last from staff where id = ${staffId}`;
  if (!s?.totp_secret) return false;
  const step = totpStep(s.totp_secret, code);
  if (step === null || step <= Number(s.totp_last)) return false;
  const res = await sql`update staff set totp_last = ${step} where id = ${staffId} and totp_last < ${step}`;
  return res.count === 1;
}

/* ───────────── Passkeys ───────────── */

/** This site as passkeys see it: the host name, and the address of the page. */
async function site() {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
  const proto = (h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https")).split(",")[0].trim();
  return { rpID: host.replace(/:\d+$/, ""), origin: `${proto}://${host}` };
}

export async function passkeyRegisterOptions(h: Holder, staff: { id: number; email: string; name: string }) {
  const sql = await db();
  const existing = await sql<{ id: string; transports: string | null }[]>`select id, transports from passkeys where staff_id = ${staff.id}`;
  const options = await generateRegistrationOptions({
    rpName: "AZPO admin",
    rpID: (await site()).rpID,
    userName: staff.email,
    userDisplayName: staff.name,
    userID: new TextEncoder().encode(`azpo-staff-${staff.id}`),
    attestationType: "none",
    excludeCredentials: existing.map((k) => ({ id: k.id, transports: (k.transports?.split(",") ?? []) as AuthenticatorTransportFuture[] })),
    authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
  });
  await keep(h, { challenge: options.challenge });
  return options;
}

/** Saves a new passkey. Returns an error text or null. */
export async function passkeyRegister(h: Holder, staffId: number, response: RegistrationResponseJSON, name: string) {
  const challenge = (await held(h)).challenge;
  if (!challenge) return "Начните добавление ключа ещё раз.";
  const { rpID, origin } = await site();
  try {
    const v = await verifyRegistrationResponse({ response, expectedChallenge: challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: false });
    if (!v.verified) return "Ключ не подтвердился. Попробуйте ещё раз.";
    const c = v.registrationInfo.credential;
    const sql = await db();
    await sql`insert into passkeys (id, staff_id, public_key, counter, transports, name)
      values (${c.id}, ${staffId}, ${Buffer.from(c.publicKey)}, ${c.counter}, ${c.transports?.join(",") ?? null}, ${name.slice(0, 60) || null})`;
    return null;
  } catch (err) {
    console.error("passkey register", err);
    return "Ключ не подтвердился. Попробуйте ещё раз.";
  } finally {
    await keep(h, { challenge: null });
  }
}

export async function passkeyLoginOptions(h: Holder, staffId: number) {
  const sql = await db();
  const keys = await sql<{ id: string; transports: string | null }[]>`select id, transports from passkeys where staff_id = ${staffId}`;
  const options = await generateAuthenticationOptions({
    rpID: (await site()).rpID,
    allowCredentials: keys.map((k) => ({ id: k.id, transports: (k.transports?.split(",") ?? []) as AuthenticatorTransportFuture[] })),
    userVerification: "preferred",
  });
  await keep(h, { challenge: options.challenge });
  return options;
}

/** Checks a passkey at sign-in. */
export async function passkeyCheck(h: Holder, staffId: number, response: AuthenticationResponseJSON) {
  const challenge = (await held(h)).challenge;
  if (!challenge) return false;
  const sql = await db();
  const [key] = await sql<{ id: string; public_key: Buffer; counter: string; transports: string | null }[]>`
    select id, public_key, counter, transports from passkeys where id = ${response.id} and staff_id = ${staffId}`;
  if (!key) return false;
  const { rpID, origin } = await site();
  try {
    const v = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: { id: key.id, publicKey: new Uint8Array(key.public_key), counter: Number(key.counter), transports: (key.transports?.split(",") ?? []) as AuthenticatorTransportFuture[] },
      requireUserVerification: false,
    });
    if (!v.verified) return false;
    await sql`update passkeys set counter = ${v.authenticationInfo.newCounter}, last_used = now() where id = ${key.id}`;
    return true;
  } catch (err) {
    console.error("passkey check", err);
    return false;
  } finally {
    await keep(h, { challenge: null });
  }
}

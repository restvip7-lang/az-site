// Staff login for /admin: scrypt password hashes, random session tokens stored hashed in the DB,
// an httpOnly cookie. No third-party auth, so it moves to the VPS unchanged.
import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { db } from "@/lib/db";
import { ACTIONS, NOTIFY_SECURITY } from "@/lib/admin/audit-names";
import { notify } from "@/lib/notify/send";
import { isEmail } from "@/lib/notify/types";
import { resetFactors, startPending } from "@/lib/admin/second-factor";
import { LANG_COOKIE, LANG_COOKIE_OPTIONS, isLang } from "@/lib/admin/i18n";

const scrypt = promisify(scryptCb) as (pw: string, salt: string, len: number, opts: object) => Promise<Buffer>;
const COOKIE = "azpo_admin";
const SESSION_DAYS = 7; // the longest one sign-in lasts
export const IDLE_HOURS = 72; // a sign-in ends after this long without activity (3 days)
const CONFIRM_MINUTES = 15; // staff changes need the password again after this long

/** Hash of the one-time code that creates the first (owner) account; useless once any staff account exists. */
const SETUP_CODE_HASH = "scrypt$16384$8$1$kTqAXVS-8P0_vQVeNP8GxA$e3takMZlYA0TXWaNAWbaD3Dy8ab-Aw9GCg5AOrMTORE";

export async function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("base64url");
  const hash = (await scrypt(pw, salt, 32, { N: 16384, r: 8, p: 1 })).toString("base64url");
  return ["scrypt", 16384, 8, 1, salt, hash].join("$");
}

export async function verifyPassword(pw: string, stored: string) {
  const [alg, N, r, p, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const got = await scrypt(pw, salt, 32, { N: Number(N), r: Number(r), p: Number(p) });
  const want = Buffer.from(hash, "base64url");
  return got.length === want.length && timingSafeEqual(got, want);
}

const SETUP_KEY = "#setup"; // login_failures row for wrong setup codes (no e-mail can start with "#")
const SETUP_MAX_FAILURES = 5; // for everyone together, per 15 minutes

/** Checks the one-time setup code, with a shared limit on wrong guesses. Returns an error text or null. */
export async function checkSetupCode(code: string): Promise<string | null> {
  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where email = ${SETUP_KEY} and at > now() - interval '15 minutes'`;
  if (n >= SETUP_MAX_FAILURES) return "Слишком много попыток. Подождите 15 минут.";
  if (await verifyPassword(code.trim().toUpperCase(), SETUP_CODE_HASH)) return null;
  await sql`insert into login_failures (email) values (${SETUP_KEY})`;
  return "Код не подходит.";
}

const tokenHash = (t: string) => createHash("sha256").update(t).digest("hex");

/* ───────────── Owner recovery ───────────── */

const RECOVER_KEY = "#recover";
const RECOVERY_MIN = 16;
/** A code the owner puts into the hosting settings (ADMIN_RECOVERY_CODE): whoever runs the hosting may restore access. */
const recoveryCode = () => (process.env.ADMIN_RECOVERY_CODE ?? "").trim();
export const recoveryOn = () => recoveryCode().length >= RECOVERY_MIN;

/** Accepts the hosting's recovery code or the first-run code, with a shared limit on wrong guesses. Returns an error text or null. */
export async function checkRecoveryCode(code: string): Promise<string | null> {
  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where email = ${RECOVER_KEY} and at > now() - interval '15 minutes'`;
  if (n >= SETUP_MAX_FAILURES) return "Слишком много попыток. Подождите 15 минут.";
  const got = code.trim();
  const env = recoveryCode();
  if (env.length >= RECOVERY_MIN && timingSafeEqual(createHash("sha256").update(got).digest(), createHash("sha256").update(env).digest())) return null;
  await sql`insert into login_failures (email) values (${RECOVER_KEY})`;
  return "Код не подходит.";
}

/** Makes this e-mail an owner with the new password (adds the account if there is none), ends its sessions; the second step comes next. */
export async function recoverOwner(email: string, name: string, password: string) {
  const sql = await db();
  const [row] = await sql<{ id: number }[]>`
    insert into staff (email, name, password_hash, role) values (${email}, ${name}, ${await hashPassword(password)}, 'owner')
    on conflict (email) do update set password_hash = excluded.password_hash, role = 'owner', invite_hash = null, invite_expires = null
    returning id`;
  await sql`delete from sessions where staff_id = ${row.id}`;
  await sql`delete from login_failures where email = ${email}`;
  await resetFactors(row.id); // the phone may be lost too: the second step is set up again
  await startPending(row.id);
  await audit({ id: row.id, email }, "recover");
}

export type Role = "owner" | "editor" | "manager" | "viewer";
export interface Staff { id: number; email: string; name: string; role: Role }

/** The roles as staff see them, from the most rights to the least. */
export const ROLES: { value: Role; label: string; hint: string }[] = [
  { value: "owner", label: "Владелец", hint: "Всё, что может редактор, и управляет сотрудниками." },
  { value: "editor", label: "Редактор", hint: "Добавляет и меняет объекты, статьи, команду на сайте, вакансии, SEO-тексты и редиректы, видит заявки и отклики." },
  { value: "manager", label: "Менеджер", hint: "Только объекты: добавляет и меняет их и фото. Заявки и другие разделы не видит." },
  { value: "viewer", label: "Просмотр", hint: "Видит всю админку, но ничего не меняет." },
];
export const roleName = (r: Role) => ROLES.find((x) => x.value === r)?.label ?? r;
export const isRole = (v: unknown): v is Role => ROLES.some((x) => x.value === v);
const RANK: Record<Role, number> = { viewer: 0, manager: 1, editor: 2, owner: 3 };

/** Sections of the admin, apart from the overview and the staff page. */
export type Area = "leads" | "objects" | "articles" | "team" | "careers" | "seo" | "redirects";
const AREAS: Area[] = ["leads", "objects", "articles", "team", "careers", "seo", "redirects"];
const SEES: Record<Role, Area[]> = { owner: AREAS, editor: AREAS, manager: ["objects"], viewer: AREAS };
const CHANGES: Record<Role, Area[]> = { owner: AREAS, editor: AREAS, manager: ["objects"], viewer: [] };
export const canSee = (s: Pick<Staff, "role">, a: Area) => SEES[s.role].includes(a);
export const canChange = (s: Pick<Staff, "role">, a: Area) => CHANGES[s.role].includes(a);
/** Whether this staff member may change anything at all (everyone but "Просмотр"). */
export const canEdit = (s: Pick<Staff, "role">) => CHANGES[s.role].length > 0;
/** Addresses of the sections this staff member sees, for the menu. */
export const visibleAreas = (s: Pick<Staff, "role">) => SEES[s.role];
export const VIEW_ONLY = "У вас нет прав менять этот раздел: это может сделать редактор или владелец.";

/** Who is asking: the address (set by the host or the proxy in front of the site) and the browser. */
export async function client() {
  const h = await headers();
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim().slice(0, 64);
  return { ip: ip || null, agent: (h.get("user-agent") ?? "").slice(0, 300) || null };
}

/** Writes one line into the admin's journal. Never breaks the action it records. */
export async function audit(by: Pick<Staff, "id" | "email"> | null, action: string, target?: string | null, email?: string) {
  try {
    const sql = await db();
    const { ip } = await client();
    await sql`insert into audit_log (staff_id, who, action, target, ip) values (${by?.id ?? null}, ${by?.email ?? email ?? "—"}, ${action}, ${target ?? null}, ${ip})`;
    if (NOTIFY_SECURITY.has(action)) {
      const h = await headers();
      const host = h.get("x-forwarded-host") ?? h.get("host");
      const text = [
        `Кто: ${by?.email ?? email ?? "—"}`,
        target && `Что: ${target}`,
        `IP: ${ip ?? "—"}`,
        `Время: ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Istanbul" })} (Турция)`,
        host && `\nЖурнал: https://${host}/admin/log/?action=g:security`,
        "\nЕсли это были не вы или не ваш коллега, смените пароль и завершите все входы в журнале.",
      ].filter(Boolean).join("\n");
      after(() => notify("security", `Админка AZPO: ${ACTIONS[action] ?? action}`, text));
    }
  } catch (err) {
    console.error("audit", err);
  }
}

/** The stored hash of this device's sign-in (never the cookie itself). */
export const sessionHash = async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? tokenHash(token) : null;
};

export async function startSession(staffId: number) {
  const token = randomBytes(32).toString("base64url");
  const sql = await db();
  const { ip, agent } = await client();
  await sql`delete from sessions where expires_at < now() or last_seen < now() - make_interval(hours => ${IDLE_HOURS})`;
  await sql`insert into sessions (token_hash, staff_id, expires_at, ip, agent, confirmed_at)
    values (${tokenHash(token)}, ${staffId}, now() + make_interval(days => ${SESSION_DAYS}), ${ip}, ${agent}, now())`;
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: SESSION_DAYS * 86400 });
  // The admin opens in the language this person chose last time, on any device; a first choice made on the sign-in page is kept.
  const [s] = await sql<{ lang: string | null }[]>`select lang from staff where id = ${staffId}`;
  const chosen = jar.get(LANG_COOKIE)?.value;
  if (isLang(s?.lang)) jar.set(LANG_COOKIE, s.lang, LANG_COOKIE_OPTIONS);
  else if (isLang(chosen)) await sql`update staff set lang = ${chosen} where id = ${staffId}`;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const sql = await db();
    await sql`delete from sessions where token_hash = ${tokenHash(token)}`;
  }
  jar.delete({ name: COOKIE, path: "/admin" });
}

export async function currentStaff(): Promise<Staff | null> {
  const hash = await sessionHash();
  if (!hash) return null;
  const sql = await db();
  const [row] = await sql<(Staff & { stale: boolean })[]>`
    select s.id, s.email, s.name, s.role, x.last_seen < now() - interval '5 minutes' as stale
    from sessions x join staff s on s.id = x.staff_id
    where x.token_hash = ${hash} and x.expires_at > now() and x.last_seen > now() - make_interval(hours => ${IDLE_HOURS})`;
  if (!row) return null;
  if (row.stale) await sql`update sessions set last_seen = now() where token_hash = ${hash}`;
  const { stale: _, ...me } = row;
  return me;
}

/** Whether this sign-in confirmed the password in the last minutes (needed to change staff). */
export async function isConfirmed() {
  const hash = await sessionHash();
  if (!hash) return false;
  const sql = await db();
  const [row] = await sql`select 1 from sessions where token_hash = ${hash} and confirmed_at > now() - make_interval(mins => ${CONFIRM_MINUTES})`;
  return Boolean(row);
}

/** Checks the password of the signed-in staff member again and marks the sign-in as confirmed. Returns an error text or null. */
export async function confirmPassword(me: Staff, password: string): Promise<string | null> {
  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where email = ${me.email} and at > now() - interval '15 minutes'`;
  if (n >= MAX_FAILURES) return "Слишком много попыток. Подождите 15 минут.";
  const [row] = await sql<{ password_hash: string }[]>`select password_hash from staff where id = ${me.id}`;
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    await sql`insert into login_failures (email) values (${me.email})`;
    await audit(me, "confirm_failed");
    return "Пароль не подходит.";
  }
  await sql`update sessions set confirmed_at = now() where token_hash = ${await sessionHash()}`;
  return null;
}

/** Ends every sign-in of a staff member, or all but the current one. */
export async function endSessions(staffId: number, keepCurrent = false) {
  const sql = await db();
  const keep = keepCurrent ? await sessionHash() : null;
  const res = keep
    ? await sql`delete from sessions where staff_id = ${staffId} and token_hash <> ${keep}`
    : await sql`delete from sessions where staff_id = ${staffId}`;
  return res.count;
}

/**
 * For admin pages and actions: the signed-in staff member, or a redirect to the login page.
 * With a role, staff with fewer rights are sent to the start page of the admin.
 */
export async function requireStaff(role?: "owner"): Promise<Staff> {
  const me = await currentStaff();
  if (!me) redirect("/admin/login/");
  if (role && RANK[me.role] < RANK[role]) redirect("/admin/");
  return me;
}

/** A section page or action: staff who may not see (or, with edit, change) it go to the start page. */
export async function requireArea(area: Area, edit = false): Promise<Staff> {
  const me = await requireStaff();
  if (!(edit ? canChange : canSee)(me, area)) redirect("/admin/");
  return me;
}

export async function staffCount() {
  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from staff`;
  return n as number;
}

const MAX_FAILURES = 8; // per e-mail in 15 minutes
const IP_MAX_FAILURES = 30; // per address in 15 minutes, for any e-mails

/** Checks e-mail and password; the second step comes next. Returns an error text or null. */
export async function signIn(emailRaw: string, password: string): Promise<string | null> {
  const email = emailRaw.trim().toLowerCase();
  if (!isEmail(email)) return "Неверный e-mail или пароль."; // login_failures also holds keys that are not e-mails: they are not for typing in
  const sql = await db();
  const { ip } = await client();
  const ipKey = `ip:${ip ?? "?"}`; // "ip:" rows count wrong passwords from one address for any e-mail
  const [{ n, m }] = await sql`select count(*) filter (where email = ${email})::int as n, count(*) filter (where email = ${ipKey})::int as m
    from login_failures where email in (${email}, ${ipKey}) and at > now() - interval '15 minutes'`;
  if (n >= MAX_FAILURES || m >= IP_MAX_FAILURES) return "Слишком много попыток. Подождите 15 минут.";
  const [row] = await sql<{ id: number; password_hash: string }[]>`select id, password_hash from staff where email = ${email}`;
  // A dummy hash keeps the timing the same when the e-mail is unknown.
  const ok = await verifyPassword(password, row?.password_hash ?? SETUP_CODE_HASH);
  if (!row || !ok) {
    await sql`delete from login_failures where at < now() - interval '1 day'`;
    await sql`insert into login_failures (email) values (${email}), (${ipKey})`;
    await audit(row ? { id: row.id, email } : null, "login_failed", null, email);
    return "Неверный e-mail или пароль.";
  }
  await sql`delete from login_failures where email = ${email}`;
  await sql`delete from audit_log where at < now() - interval '1 year'`;
  await startPending(row.id); // the session starts after the second step
  return null;
}

export const PASSWORD_MIN = 12;

/** Whether the password is in the public lists of leaked passwords (Have I Been Pwned). Only 5 characters of its SHA-1 leave the server. */
async function leaked(password: string) {
  const sha = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const res = await fetch(`https://api.pwnedpasswords.com/range/${sha.slice(0, 5)}`, { headers: { "Add-Padding": "true" }, cache: "no-store", signal: AbortSignal.timeout(3000) });
    return res.ok && inRange(await res.text(), sha.slice(5));
  } catch {
    return false; // the list is a help, not a gate: an outage must not block passwords
  }
}

/** Whether a range answer of the leaked-password list holds this hash suffix (padding lines have count 0). */
export function inRange(body: string, suffix: string) {
  return body.split("\n").some((line) => {
    const [s, n] = line.trim().split(":");
    return s === suffix && Number(n) > 0;
  });
}

export async function passwordProblem(pw: string) {
  if (pw.length < PASSWORD_MIN) return `Пароль должен быть не короче ${PASSWORD_MIN} символов.`;
  if (await leaked(pw)) return "Этот пароль есть в базах утечек, его подбирают первым. Придумайте другой.";
  return null;
}

/* ───────────── Invitations ───────────── */

const INVITE_DAYS = 7;
/** Marks an account that has no password yet: it signs in only through an invitation link. */
export const NO_PASSWORD = "invite";

/** A new one-time link token for a staff member (the previous one stops working). Valid for a week. */
export async function newInvite(staffId: number) {
  const token = randomBytes(24).toString("base64url");
  const sql = await db();
  await sql`update staff set invite_hash = ${tokenHash(token)}, invite_expires = now() + make_interval(days => ${INVITE_DAYS}) where id = ${staffId}`;
  return token;
}

/** Whose invitation this is, while it is valid. */
export async function invitee(token: string): Promise<Pick<Staff, "name" | "email"> | null> {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const sql = await db();
  const [row] = await sql<Pick<Staff, "name" | "email">[]>`select name, email from staff where invite_hash = ${tokenHash(token)} and invite_expires > now()`;
  return row ?? null;
}

/** Sets the password from an invitation, closes the link and other sessions; the second step comes next. Returns an error text or null. */
export async function acceptInvite(token: string, password: string): Promise<string | null> {
  const weak = await passwordProblem(password);
  if (weak) return weak;
  if (!/^[\w-]{20,64}$/.test(token)) return "Ссылка недействительна.";
  const sql = await db();
  const [row] = await sql<{ id: number; email: string }[]>`
    update staff set password_hash = ${await hashPassword(password)}, invite_hash = null, invite_expires = null
    where invite_hash = ${tokenHash(token)} and invite_expires > now() returning id, email`;
  if (!row) return "Ссылка устарела или уже использована. Попросите владельца админки прислать новую.";
  await sql`delete from sessions where staff_id = ${row.id}`;
  await startPending(row.id);
  await audit(row, "invite_accept");
  return null;
}

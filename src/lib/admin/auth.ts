// Staff login for /admin: scrypt password hashes, random session tokens stored hashed in the DB,
// an httpOnly cookie. No third-party auth, so it moves to the VPS unchanged.
import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const scrypt = promisify(scryptCb) as (pw: string, salt: string, len: number, opts: object) => Promise<Buffer>;
const COOKIE = "azpo_admin";
const DAYS = 30;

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
  if (await verifyPassword(got.toUpperCase(), SETUP_CODE_HASH)) return null;
  await sql`insert into login_failures (email) values (${RECOVER_KEY})`;
  return "Код не подходит.";
}

/** Makes this e-mail an owner with the new password (adds the account if there is none), ends its other sessions and signs in. */
export async function recoverOwner(email: string, name: string, password: string) {
  const sql = await db();
  const [row] = await sql<{ id: number }[]>`
    insert into staff (email, name, password_hash, role) values (${email}, ${name}, ${await hashPassword(password)}, 'owner')
    on conflict (email) do update set password_hash = excluded.password_hash, role = 'owner', invite_hash = null, invite_expires = null
    returning id`;
  await sql`delete from sessions where staff_id = ${row.id}`;
  await sql`delete from login_failures where email = ${email}`;
  await startSession(row.id);
}

export type Role = "owner" | "editor" | "manager" | "viewer";
export interface Staff { id: number; email: string; name: string; role: Role }

/** The roles as staff see them, from the most rights to the least. */
export const ROLES: { value: Role; label: string; hint: string }[] = [
  { value: "owner", label: "Владелец", hint: "Всё, что может редактор, и управляет сотрудниками." },
  { value: "editor", label: "Редактор", hint: "Добавляет и меняет объекты, статьи, SEO-тексты и редиректы, видит заявки." },
  { value: "manager", label: "Менеджер", hint: "Только объекты: добавляет и меняет их и фото. Заявки и другие разделы не видит." },
  { value: "viewer", label: "Просмотр", hint: "Видит всю админку, но ничего не меняет." },
];
export const roleName = (r: Role) => ROLES.find((x) => x.value === r)?.label ?? r;
export const isRole = (v: unknown): v is Role => ROLES.some((x) => x.value === v);
const RANK: Record<Role, number> = { viewer: 0, manager: 1, editor: 2, owner: 3 };

/** Sections of the admin, apart from the overview and the staff page. */
export type Area = "leads" | "objects" | "articles" | "seo" | "redirects";
const AREAS: Area[] = ["leads", "objects", "articles", "seo", "redirects"];
const SEES: Record<Role, Area[]> = { owner: AREAS, editor: AREAS, manager: ["objects"], viewer: AREAS };
const CHANGES: Record<Role, Area[]> = { owner: AREAS, editor: AREAS, manager: ["objects"], viewer: [] };
export const canSee = (s: Pick<Staff, "role">, a: Area) => SEES[s.role].includes(a);
export const canChange = (s: Pick<Staff, "role">, a: Area) => CHANGES[s.role].includes(a);
/** Whether this staff member may change anything at all (everyone but "Просмотр"). */
export const canEdit = (s: Pick<Staff, "role">) => CHANGES[s.role].length > 0;
/** Moving the whole azpo.ru catalogue in: owners and editors, not managers. */
export const canImport = (s: Pick<Staff, "role">) => RANK[s.role] >= RANK.editor;
/** Addresses of the sections this staff member sees, for the menu. */
export const visibleAreas = (s: Pick<Staff, "role">) => SEES[s.role];
export const VIEW_ONLY = "У вас нет прав менять этот раздел: это может сделать редактор или владелец.";

export async function startSession(staffId: number) {
  const token = randomBytes(32).toString("base64url");
  const sql = await db();
  await sql`delete from sessions where expires_at < now()`;
  await sql`insert into sessions (token_hash, staff_id, expires_at) values (${tokenHash(token)}, ${staffId}, now() + make_interval(days => ${DAYS}))`;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: DAYS * 86400 });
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
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const sql = await db();
  const [row] = await sql<Staff[]>`
    select s.id, s.email, s.name, s.role from sessions x join staff s on s.id = x.staff_id
    where x.token_hash = ${tokenHash(token)} and x.expires_at > now()`;
  return row ?? null;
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

/** Checks e-mail and password and starts a session. Returns an error text or null. */
export async function signIn(emailRaw: string, password: string): Promise<string | null> {
  const email = emailRaw.trim().toLowerCase();
  const sql = await db();
  const [{ n }] = await sql`select count(*)::int as n from login_failures where email = ${email} and at > now() - interval '15 minutes'`;
  if (n >= MAX_FAILURES) return "Слишком много попыток. Подождите 15 минут.";
  const [row] = await sql<{ id: number; password_hash: string }[]>`select id, password_hash from staff where email = ${email}`;
  // A dummy hash keeps the timing the same when the e-mail is unknown.
  const ok = await verifyPassword(password, row?.password_hash ?? SETUP_CODE_HASH);
  if (!row || !ok) {
    await sql`delete from login_failures where at < now() - interval '1 day'`;
    await sql`insert into login_failures (email) values (${email})`;
    return "Неверный e-mail или пароль.";
  }
  await sql`delete from login_failures where email = ${email}`;
  await startSession(row.id);
  return null;
}

export const PASSWORD_MIN = 10;
export const passwordProblem = (pw: string) =>
  pw.length < PASSWORD_MIN ? `Пароль должен быть не короче ${PASSWORD_MIN} символов.` : null;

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

/** Sets the password from an invitation, closes the link and other sessions, and signs in. Returns an error text or null. */
export async function acceptInvite(token: string, password: string): Promise<string | null> {
  const weak = passwordProblem(password);
  if (weak) return weak;
  if (!/^[\w-]{20,64}$/.test(token)) return "Ссылка недействительна.";
  const sql = await db();
  const [row] = await sql<{ id: number }[]>`
    update staff set password_hash = ${await hashPassword(password)}, invite_hash = null, invite_expires = null
    where invite_hash = ${tokenHash(token)} and invite_expires > now() returning id`;
  if (!row) return "Ссылка устарела или уже использована. Попросите владельца админки прислать новую.";
  await sql`delete from sessions where staff_id = ${row.id}`;
  await startSession(row.id);
  return null;
}

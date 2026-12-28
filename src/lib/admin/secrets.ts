// Secrets the admin keeps (API keys of the AI, later the Telegram bot token): stored encrypted, never shown again.
// The encryption key comes from the hosting's environment, so a copy of the database alone reveals nothing.
// ADMIN_SECRET wins when it is set; otherwise a secret the hosting already has (the database integration's).
// If that secret changes (another server), stored keys can no longer be read and are entered again.
import "server-only";
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from "node:crypto";
import { db, envByName } from "@/lib/db";

export type SecretName = "anthropic_key" | "openai_key" | "telegram_token" | "client_bot" | "m365_secret" | "bitrix_webhook";

/** Environment variables that can hold the same secret, for a server set up without the admin. */
const ENV_FALLBACK: Record<SecretName, string> = {
  anthropic_key: "ANTHROPIC_API_KEY",
  openai_key: "OPENAI_API_KEY",
  telegram_token: "TELEGRAM_BOT_TOKEN",
  client_bot: "TELEGRAM_CLIENT_BOT_TOKEN",
  m365_secret: "M365_CLIENT_SECRET",
  bitrix_webhook: "BITRIX_WEBHOOK",
};
const MASTER_SOURCES = ["ADMIN_SECRET", "SUPABASE_JWT_SECRET", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "POSTGRES_PASSWORD"];

function master(): { key: Buffer; fp: string } | null {
  for (const name of MASTER_SOURCES) {
    const v = envByName(name);
    if (v && v.length >= 16) {
      const key = Buffer.from(hkdfSync("sha256", v, "azpo-admin", "secrets-v1", 32));
      return { key, fp: createHash("sha256").update(key).digest("hex").slice(0, 12) };
    }
  }
  return null;
}

/** A key for the server's own signatures (form tickets): the same hosting secret, the database address as a last resort. */
export function serverKey(info: string): Buffer {
  const source = MASTER_SOURCES.map((n) => envByName(n)).find((v) => v && v.length >= 16) ?? envByName("POSTGRES_URL", "DATABASE_URL") ?? "azpo-local";
  return Buffer.from(hkdfSync("sha256", source, "azpo-admin", info, 32));
}

/** Whether secrets can be stored on this server at all. */
export const canSeal = () => master() !== null;

function seal(plain: string, key: Buffer) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return `v1:${Buffer.concat([iv, c.getAuthTag(), data]).toString("base64")}`;
}

function unseal(sealed: string, key: Buffer): string | null {
  try {
    const raw = Buffer.from(sealed.replace(/^v1:/, ""), "base64");
    const d = createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export interface SecretInfo {
  /** "admin": entered in the admin; "env": set on the hosting; "broken": stored but unreadable here. */
  source: "admin" | "env" | "broken" | null;
  /** The last characters, to tell keys apart. */
  hint: string | null;
  updatedAt: Date | null;
}

/** What the settings page may show about a secret: never the secret itself. */
export async function secretInfo(name: SecretName): Promise<SecretInfo> {
  const sql = await db();
  const [row] = await sql<{ fp: string; hint: string | null; updated_at: Date }[]>`select fp, hint, updated_at from secrets where name = ${name}`;
  if (row) return { source: row.fp === master()?.fp ? "admin" : "broken", hint: row.hint, updatedAt: row.updated_at };
  const env = process.env[ENV_FALLBACK[name]];
  return env ? { source: "env", hint: env.slice(-4), updatedAt: null } : { source: null, hint: null, updatedAt: null };
}

/** The secret for use on the server: the one entered in the admin, else the hosting's variable. */
export async function getSecret(name: SecretName): Promise<string | null> {
  const sql = await db();
  const [row] = await sql<{ sealed: string; fp: string }[]>`select sealed, fp from secrets where name = ${name}`;
  const m = master();
  if (row && m && row.fp === m.fp) return unseal(row.sealed, m.key);
  if (row) return null;
  return process.env[ENV_FALLBACK[name]] || null;
}

export async function setSecret(name: SecretName, value: string, staffId: number) {
  const m = master();
  if (!m) throw new Error("No encryption key on this server");
  const sql = await db();
  const sealed = seal(value, m.key);
  const hint = value.slice(-4);
  await sql`insert into secrets (name, sealed, fp, hint, updated_by) values (${name}, ${sealed}, ${m.fp}, ${hint}, ${staffId})
    on conflict (name) do update set sealed = excluded.sealed, fp = excluded.fp, hint = excluded.hint, updated_at = now(), updated_by = excluded.updated_by`;
}

export async function deleteSecret(name: SecretName) {
  const sql = await db();
  await sql`delete from secrets where name = ${name}`;
}

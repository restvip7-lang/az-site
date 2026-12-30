// Limits on attempts, counted in login_failures under keys that are not e-mails ("reset:12", "2fa:12").
import "server-only";
import { db } from "@/lib/db";

export interface Limit { key: string; max: number; minutes: number }

/** Takes one place under every limit, or none when any of them is full. One request at a time, so a burst cannot slip through. */
export async function take(limits: Limit[]): Promise<boolean> {
  const sql = await db();
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('azpo-limits'))`;
    await tx`delete from login_failures where at < now() - interval '1 day'`;
    for (const l of limits) {
      const [{ n }] = await tx<{ n: number }[]>`select count(*)::int as n from login_failures where email = ${l.key} and at > now() - make_interval(mins => ${l.minutes})`;
      if (n >= l.max) return false;
    }
    for (const key of new Set(limits.map((l) => l.key))) await tx`insert into login_failures (email) values (${key})`;
    return true;
  });
}

/** Forgets what was counted under a key. */
export async function release(key: string) {
  const sql = await db();
  await sql`delete from login_failures where email = ${key}`;
}

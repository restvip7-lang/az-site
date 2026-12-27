// Health check of the admin back end: which settings are present (names only, never values),
// whether the database answers and which schema version it has, whether photo storage is set up.
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db, hasDb } from "@/lib/db";
import { checkStorage } from "@/lib/admin/storage";
import { currentStaff } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Whether the azpo.ru blog API (source of the import) answers from here, and how many posts it has. */
async function checkBlog() {
  const api = process.env.AZPO_BLOG_API ?? "https://azpo.ru/ru/blog/wp-json/wp/v2";
  try {
    const res = await fetch(`${api}/posts?per_page=1&_fields=id`, { cache: "no-store", headers: { "User-Agent": "Mozilla/5.0 (compatible; AZPO site import)" }, signal: AbortSignal.timeout(8000) });
    return { status: res.status, posts: Number(res.headers.get("x-wp-total") ?? 0) };
  } catch (err) {
    return { error: err instanceof Error ? err.name : "error" };
  }
}

/** Constant-time comparison of the ?token= parameter with DIAG_TOKEN (for checks from scripts, without a login). */
function tokenOk(given: string | null) {
  const want = process.env.DIAG_TOKEN;
  if (!want || !given || want.length < 16) return false;
  const a = Buffer.from(given), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  // The checks below call the database, the storage and other sites, some for up to a minute: only signed-in
  // staff (or a script with DIAG_TOKEN) may start them. Anyone else gets a plain "the site is up" answer.
  const staff = hasDb() ? await currentStaff().catch(() => null) : null;
  if (!staff && !tokenOk(params.get("token"))) {
    return NextResponse.json({ ok: true, details: "sign in to /admin/ to see the checks" }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  }
  const env = staff ? Object.keys(process.env).filter((k) => /POSTGRES|SUPABASE|DATABASE/.test(k)).sort() : undefined;
  const out: Record<string, unknown> = { env, storage: await checkStorage(), blog: await checkBlog(), db: { configured: hasDb() } };
  if (hasDb()) {
    const started = Date.now();
    try {
      const sql = await db();
      const [{ value }] = await sql`select value from schema_meta where key = 'version'`;
      const [{ n }] = await sql`select count(*)::int as n from staff`;
      out.db = { configured: true, connected: true, schema: Number(value), staff: n > 0, ms: Date.now() - started };
      // The objects table on its own, with a time limit: a lock on it shows up here as "timeout".
      const t1 = Date.now();
      const objects = await Promise.race([
        sql`select count(*)::int as n from objects`.then(([r]) => r.n as number),
        new Promise<string>((ok) => setTimeout(() => ok("timeout"), 5000)),
      ]).catch((err: { code?: string }) => `error ${err.code ?? ""}`);
      out.objects = { count: objects, ms: Date.now() - t1 };
      // Database sessions busy right now: a stuck move or a held lock shows up here (no query text).
      out.activity = await Promise.race([
        (async () => {
          const [{ statement_timeout }] = await sql<{ statement_timeout: string }[]>`show statement_timeout`;
          const busy = await sql<{ state: string | null; wait: string | null; secs: number | null }[]>`
            select state, wait_event_type || ':' || wait_event as wait, extract(epoch from now() - coalesce(xact_start, query_start))::int as secs
            from pg_stat_activity
            where datname = current_database() and pid <> pg_backend_pid() and backend_type = 'client backend' and state is distinct from 'idle'
            order by secs desc nulls last limit 10`;
          return { statement_timeout, busy };
        })(),
        new Promise<string>((ok) => setTimeout(() => ok("timeout"), 5000)),
      ]).catch((err: { code?: string }) => `error ${err.code ?? ""}`);
    } catch (err) {
      const e = err as { code?: string; name?: string };
      out.db = { configured: true, connected: false, error: e.code ?? e.name ?? "error" };
    }
  }
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

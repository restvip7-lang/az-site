// Fills in where the objects stand from their map links, a few links at a time (the server's cron calls it).
import "server-only";
import { db } from "@/lib/db";
import { findPoint } from "@/lib/map-point";

/** One link often serves several objects of the same complex: it is opened once for all of them. */
export async function fillMapPoints(max = 30): Promise<{ found: number; empty: number; left: number }> {
  const sql = await db();
  const due = sql`map_url is not null and map_lat is null and (map_checked is null or map_checked < now() - interval '30 days')`;
  const links = await sql<{ map_url: string }[]>`select map_url from objects where ${due} group by map_url order by max(id) desc limit ${max}`;
  let found = 0, empty = 0;
  for (const { map_url } of links) {
    let p;
    try {
      p = await findPoint(map_url);
    } catch (err) {
      // The map service is out of reach or asks to slow down: the rest waits for the next run.
      console.error("map points", err instanceof Error ? err.message : err);
      break;
    }
    await sql`update objects set map_lat = ${p?.lat ?? null}, map_lng = ${p?.lng ?? null}, map_checked = now() where map_url = ${map_url}`;
    if (p) found++;
    else empty++;
  }
  const [{ left }] = await sql<{ left: number }[]>`select count(distinct map_url)::int as left from objects where ${due}`;
  return { found, empty, left };
}

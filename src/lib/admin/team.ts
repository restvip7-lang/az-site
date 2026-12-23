// The team shown on the site, as the admin edits it (all rows, hidden ones too). Public pages: src/lib/team.ts.
import "server-only";
import { db } from "@/lib/db";
import type { TeamRow } from "@/lib/team";

export async function listTeam(): Promise<TeamRow[]> {
  const sql = await db();
  return [...(await sql<TeamRow[]>`select * from team order by sort, id`)];
}

export async function getTeamMember(id: number): Promise<TeamRow | null> {
  const sql = await db();
  const [r] = await sql<TeamRow[]>`select * from team where id = ${id}`;
  return r ?? null;
}

// The team shown on the site (team page, about page, home, consultation form). Edited in the admin's
// «Команда на сайте»; public pages read it through a cache tagged "team", which every save revalidates.
// Without a database (or before step 24) the site shows the starting list from src/lib/content.ts.
import "server-only";
import { unstable_cache } from "next/cache";
import { db, hasDb } from "@/lib/db";
import { langList, seedOffice, teamSeed, type Member, type TeamSeed } from "@/lib/content";
import type { Office } from "@/lib/offices";
import { tr, curLang } from "@/lib/lang";

export interface TeamMember extends Member { id: number; onSite: boolean; onHome: boolean; inForm: boolean; leader: boolean; sort: number; office: TeamOffice }

/** Where a person works; empty while nobody has said. */
export type TeamOffice = Office | "both" | "";

export interface TeamRow extends TeamSeed { id: number; office: TeamOffice }

export const toMember = (r: TeamRow): TeamMember => ({
  id: r.id, name: r.name, nameEn: r.name_en || r.name, role: r.role, roleEn: r.role_en || r.role, photo: r.photo,
  langs: r.langs, phone: r.phone ?? undefined, sort: r.sort, onSite: r.on_site, onHome: r.on_home, inForm: r.in_form, leader: r.leader, office: r.office,
});

const load = unstable_cache(
  async (): Promise<TeamRow[] | null> => {
    if (!hasDb()) return null;
    try {
      const sql = await db();
      return [...(await sql<TeamRow[]>`select * from team where on_site order by sort, id`)];
    } catch (err) {
      console.error("Team is not available", err);
      return null;
    }
  },
  ["team-v2"],
  { revalidate: 600, tags: ["team"] },
);

/** Everyone shown on the site, in the admin's order. */
export async function getTeam(): Promise<TeamMember[]> {
  const rows = (await load()) ?? teamSeed().map((r, i) => ({ ...r, id: -(i + 1), office: seedOffice(r.photo) }));
  return rows.map(toMember);
}

// The order on an office page, by job (from Anuar, 28.12.2026); inside each group it is the admin's order.
const JOB_ORDER = [/директор/i, /руковод/i, /бухгалтер/i, /эксперт|менеджер/i, /экономист/i, /./];
export const jobRank = (m: { role: string; leader: boolean }) => (m.leader ? -1 : JOB_ORDER.findIndex((re) => re.test(m.role)));

/** The people of an office: the owner, the director, heads of departments, the accountant, sales, then everyone else. */
export async function officeTeam(office: Office): Promise<TeamMember[]> {
  return (await getTeam()).filter((m) => m.photo && (m.office === office || m.office === "both")).sort((a, b) => jobRank(a) - jobRank(b));
}

/** Property experts of the consultation form (catalogue and property pages). */
export async function formExperts() {
  return (await getTeam())
    .filter((m) => m.inForm && m.photo)
    .map((m) => ({ name: tr(m.name, m.nameEn), role: tr(m.role, m.roleEn), photo: m.photo, langs: langList(m, curLang()) }));
}

// Vacancies on the site, edited in the admin («Вакансии»). Public pages read them through a cache tagged
// "vacancies", which every save revalidates. Without a database the page opens with no vacancies.
import "server-only";
import { unstable_cache } from "next/cache";
import { db, hasDb } from "@/lib/db";
import { EMPLOYMENT, vacancyIn, type Vacancy, type VacancyRow } from "./careers";
import type { Lang } from "./langs";
import { CONTACTS } from "./contacts";
import { SITE_URL, organizationLd } from "./site";
import { LANGS } from "@/lib/lang";

const COLUMNS = [
  "id", "slug", "status", "office", "employment", "title", "title_en", "schedule", "schedule_en", "salary", "salary_en", "intro", "intro_en",
  "duties", "duties_en", "wanted", "wanted_en", "terms", "terms_en",
];

/** Every vacancy, hidden ones too: what is on the site first, the newest first. */
export async function listVacancies(): Promise<VacancyRow[]> {
  const sql = await db();
  return [...(await sql<VacancyRow[]>`
    select ${sql(COLUMNS)}, to_char(published_at at time zone 'Europe/Istanbul', 'YYYY-MM-DD') as posted from vacancies
    order by array_position(array['open', 'draft', 'closed'], status), coalesce(published_at, created_at) desc, id desc`)];
}

export async function getVacancyRow(id: number): Promise<VacancyRow | null> {
  return (await listVacancies()).find((v) => v.id === id) ?? null;
}

const load = unstable_cache(
  async (): Promise<VacancyRow[]> => {
    if (!hasDb()) return [];
    try {
      return (await listVacancies()).filter((v) => v.status !== "draft");
    } catch (err) {
      console.error("Vacancies are not available", err);
      return [];
    }
  },
  ["vacancies-v1"],
  { revalidate: 600, tags: ["vacancies"] },
);

/** Open vacancies that have a text in this language. */
export async function openVacancies(lang: Lang): Promise<Vacancy[]> {
  return (await load()).filter((v) => v.status === "open").flatMap((v) => vacancyIn(v, lang) ?? []);
}

/** English and the languages made from it need the English text. */
const langsOf = (v: VacancyRow): Lang[] => (v.title_en ? [...LANGS] : ["ru"]);

/** A vacancy page: open or closed, and the languages it exists in. */
export async function findVacancy(slug: string, lang: Lang): Promise<{ vacancy: Vacancy | null; langs: Lang[] } | null> {
  const row = (await load()).find((v) => v.slug === slug);
  return row ? { vacancy: vacancyIn(row, lang), langs: langsOf(row) } : null;
}

/** Addresses of the open vacancies for the sitemap. */
export const vacancySlugs = async () => (await load()).filter((v) => v.status === "open").map((v) => ({ slug: v.slug, langs: langsOf(v) }));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (title: string, items: string[]) => (items.length ? `<p>${esc(title)}</p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "");

/** JobPosting for Google: one vacancy, on its own page. The salary is a free text, so it stays in the description. */
export function vacancyLd(v: Vacancy, lang: Lang, names: { duties: string; wanted: string; terms: string }) {
  const at = CONTACTS.offices.flatMap((o, i) => (v.office === "both" || v.office === o.id ? [{ "@type": "Place", address: organizationLd.address[i] }] : []));
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: v.title,
    description: [
      v.intro && `<p>${esc(v.intro)}</p>`,
      list(names.duties, v.duties),
      list(names.wanted, v.wanted),
      list(names.terms, [...[v.schedule, v.salary].filter(Boolean), ...v.terms]),
    ].filter(Boolean).join("") || `<p>${esc(v.title)}</p>`,
    identifier: { "@type": "PropertyValue", name: "AZPO Estate", value: String(v.id) },
    datePosted: v.posted,
    employmentType: EMPLOYMENT.find((e) => e.value === v.employment)!.schema,
    hiringOrganization: { "@type": "Organization", name: "AZPO Estate", sameAs: SITE_URL, logo: `${SITE_URL}/icon-512.png` },
    jobLocation: at.length === 1 ? at[0] : at,
    directApply: true,
    inLanguage: lang,
  };
}


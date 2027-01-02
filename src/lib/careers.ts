// Vacancies and applications: names, limits and checks shared by the public form, the server and the admin.
import { trIn, type Lang } from "./lang";
import type { Office } from "./offices";

export type VacancyStatus = "draft" | "open" | "closed";
export const VACANCY_STATUSES: { value: VacancyStatus; label: string; hint: string }[] = [
  { value: "draft", label: "Черновик", hint: "Видна только в админке." },
  { value: "open", label: "На сайте", hint: "Видна всем, на неё можно откликнуться." },
  { value: "closed", label: "Закрыта", hint: "Из списка убрана. По старой ссылке написано, что место занято." },
];
export const isVacancyStatus = (v: unknown): v is VacancyStatus => VACANCY_STATUSES.some((s) => s.value === v);

export type Employment = "full" | "part" | "contract" | "intern";
/** schema: the value of employmentType in the JobPosting markup. */
export const EMPLOYMENT: { value: Employment; ru: string; en: string; schema: string }[] = [
  { value: "full", ru: "Полная занятость", en: "Full-time", schema: "FULL_TIME" },
  { value: "part", ru: "Частичная занятость", en: "Part-time", schema: "PART_TIME" },
  { value: "contract", ru: "По договору", en: "Contract", schema: "CONTRACTOR" },
  { value: "intern", ru: "Стажировка", en: "Internship", schema: "INTERN" },
];
export const isEmployment = (v: unknown): v is Employment => EMPLOYMENT.some((e) => e.value === v);
export const employmentName = (v: Employment, lang: Lang) => { const e = EMPLOYMENT.find((x) => x.value === v)!; return trIn(lang, e.ru, e.en); };

/** "both": the person may work in either office. */
export type VacancyOffice = Office | "both";
export const VACANCY_OFFICES: { value: VacancyOffice; ru: string; en: string }[] = [
  { value: "alanya", ru: "Алания", en: "Alanya" },
  { value: "antalya", ru: "Анталия", en: "Antalya" },
  { value: "both", ru: "Алания или Анталия", en: "Alanya or Antalya" },
];
export const isVacancyOffice = (v: unknown): v is VacancyOffice => VACANCY_OFFICES.some((o) => o.value === v);
export const officeName = (v: VacancyOffice, lang: Lang) => { const o = VACANCY_OFFICES.find((x) => x.value === v)!; return trIn(lang, o.ru, o.en); };

/** The texts of a vacancy in one language. duties, wanted and terms are lists, one item per line. */
export interface VacancyTexts { title: string; schedule: string; salary: string; intro: string; duties: string; wanted: string; terms: string }
export const VACANCY_TEXTS = ["title", "schedule", "salary", "intro", "duties", "wanted", "terms"] as const;

export interface VacancyRow extends VacancyTexts {
  id: number; slug: string; status: VacancyStatus; office: VacancyOffice; employment: Employment;
  title_en: string; schedule_en: string; salary_en: string; intro_en: string; duties_en: string; wanted_en: string; terms_en: string;
  /** The day it was published, YYYY-MM-DD. */
  posted: string | null;
}

/** A vacancy as a page of one language shows it. */
export interface Vacancy extends Omit<VacancyTexts, "duties" | "wanted" | "terms"> {
  id: number; slug: string; status: VacancyStatus; office: VacancyOffice; employment: Employment; posted: string | null;
  duties: string[]; wanted: string[]; terms: string[];
}

/** Lines of a list field, without the bullets people paste along. */
export const lines = (text: string) => text.split("\n").map((l) => l.replace(/^[\s•·*–—-]+/, "").trim()).filter(Boolean);

/** The vacancy in this language, or null when it has no text in it. */
export function vacancyIn(r: VacancyRow, lang: Lang): Vacancy | null {
  const text = (k: (typeof VACANCY_TEXTS)[number]) => (lang === "ru" ? r[k] : trIn(lang, r[k], r[`${k}_en`]));
  if (!text("title")) return null;
  return {
    id: r.id, slug: r.slug, status: r.status, office: r.office, employment: r.employment, posted: r.posted,
    title: text("title"), schedule: text("schedule"), salary: text("salary"), intro: text("intro"),
    duties: lines(text("duties")), wanted: lines(text("wanted")), terms: lines(text("terms")),
  };
}

/* ───────────── Applications ───────────── */

export type ApplicationStatus = "new" | "in_work" | "hired" | "refused" | "spam";
export const APPLICATION_STATUSES: { value: ApplicationStatus; label: string }[] = [
  { value: "new", label: "Новый" },
  { value: "in_work", label: "Общаемся" },
  { value: "hired", label: "Приняли" },
  { value: "refused", label: "Отказали" },
  { value: "spam", label: "Спам" },
];
export const isApplicationStatus = (v: unknown): v is ApplicationStatus => APPLICATION_STATUSES.some((s) => s.value === v);

/** Who hears about an application while nobody is ticked for it on «Уведомления». */
export const JOBS_EMAIL = "info@azpo.com";
/** Applications and their files are deleted after this; the applicant's consent names the same term. */
export const KEEP_MONTHS = 12;
/** The wording of the consent an applicant agreed to, kept with the application. Change it together with the consent page. */
export const CONSENT_VERSION = "2026-12-28";

export const RESUME_MAX = 10 * 1024 * 1024;
export const RESUME_ACCEPT = ".pdf,.doc,.docx,.rtf,.jpg,.jpeg,.png";
export const RESUME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  rtf: "application/rtf",
  jpg: "image/jpeg",
  png: "image/png",
};
/** "resume.PDF" → "pdf"; null for a kind of file the form does not take. */
export function resumeExt(name: string): string | null {
  const ext = /\.([a-z0-9]+)$/i.exec(name.trim())?.[1].toLowerCase().replace("jpeg", "jpg");
  return ext && ext in RESUME_TYPES ? ext : null;
}
/** "1,4 МБ" / "1.4 MB", "320 КБ". */
export function fileSize(bytes: number, lang: Lang) {
  const mb = bytes / 1024 / 1024;
  if (mb < 0.95) return `${Math.max(1, Math.round(bytes / 1024))} ${trIn(lang, "КБ", "KB")}`;
  return trIn(lang, `${mb.toFixed(1).replace(".", ",")} МБ`, `${mb.toFixed(1)} MB`, { fa: `${mb.toFixed(1)} مگابایت`, de: `${mb.toFixed(1).replace(".", ",")} MB` });
}

// Applications for a job («отклики»): people's personal data, kept apart from the buyers' leads. They do not go to
// Bitrix24 or to the managers' Telegram group; who hears about them is set on «Настройки → Уведомления».
import "server-only";
import { db, hasDb } from "@/lib/db";
import { notify } from "@/lib/notify/send";
import { isEmail } from "@/lib/notify/types";
import { ipHash, spamReason } from "@/lib/leads";
import { CONSENT_VERSION, KEEP_MONTHS, RESUME_MAX, RESUME_TYPES, fileSize, resumeExt, type ApplicationStatus } from "./careers";

export interface ApplicationInput { name: string; phone: string; email?: string; message?: string; lang?: string; vacancyId: number | null }
export interface Resume { name: string; ext: string; data: Buffer }
export interface ApplicationRow {
  id: number; created_at: Date; vacancy_id: number | null; vacancy: string; name: string; phone: string; email: string | null; message: string | null;
  lang: string | null; status: ApplicationStatus; flag: string | null; notified: boolean; file_name: string | null; file_size: number | null;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "");
const oneLine = (v: unknown, max: number) => clip(v, max).replace(/\s+/g, " ");

/** Checks and tidies the text fields. hasFile: a résumé came along; without one the person writes about themselves. */
export function parseApplication(fd: { get(k: string): unknown }, hasFile: boolean): { application: ApplicationInput } | { error: string } {
  const name = oneLine(fd.get("name"), 80);
  const phone = oneLine(fd.get("phone"), 40);
  const email = oneLine(fd.get("email"), 200);
  const message = clip(fd.get("message"), 3000);
  const digits = phone.replace(/\D/g, "");
  const vacancy = Number(fd.get("vacancy"));
  if (name.length < 2) return { error: "Укажите имя." };
  if (digits.length < 7 || digits.length > 15 || !/^[+\d\s()-]+$/.test(phone)) return { error: "Проверьте номер телефона: нужны цифры, можно с +." };
  if (email && !isEmail(email)) return { error: "Проверьте адрес почты." };
  if (!hasFile && message.length < 10) return { error: "Приложите резюме или напишите о себе." };
  if (fd.get("consent") !== "1") return { error: "Нужно согласие на обработку персональных данных." };
  return {
    application: {
      name, phone, email: email || undefined, message: message || undefined, lang: oneLine(fd.get("lang"), 5) || undefined,
      vacancyId: Number.isInteger(vacancy) && vacancy > 0 ? vacancy : null,
    },
  };
}

const starts = (b: Buffer, sig: string) => b.subarray(0, sig.length / 2).toString("hex") === sig;
/** What the file is inside, whatever its name says: a renamed program or page is not taken. */
const LOOKS: Record<string, (b: Buffer) => boolean> = {
  pdf: (b) => b.subarray(0, 1024).includes("%PDF-"),
  doc: (b) => starts(b, "d0cf11e0a1b11ae1"),
  docx: (b) => starts(b, "504b0304") && b.includes("word/document.xml") && !b.includes("vbaProject.bin"),
  rtf: (b) => b.subarray(0, 5).toString("latin1") === "{\\rtf",
  jpg: (b) => starts(b, "ffd8ff"),
  png: (b) => starts(b, "89504e470d0a1a0a"),
};

export function parseResume(name: string, data: Buffer): { resume: Resume } | { error: string } {
  const ext = resumeExt(name);
  if (!ext) return { error: "Нужен файл PDF, DOC, DOCX, RTF, JPG или PNG." };
  if (data.length > RESUME_MAX) return { error: "Файл больше 10 МБ." };
  if (!LOOKS[ext](data)) return { error: "Файл не открывается: он повреждён или это другой формат." };
  // The name is shown to staff and given to the downloaded file: no paths, no control or quote characters.
  const base = name.split(/[/\\]/).pop()!.replace(/\.[^.]+$/, "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069"<>:|?*]/g, "").trim().slice(0, 100);
  return { resume: { name: `${base || "resume"}.${ext}`, ext, data } };
}

const PER_IP_PER_HOUR = 3;
/** More files than this in a day is an attack on the disk: the rest are asked to write by e-mail. */
const DAY_BYTES = 500 * 1024 * 1024;

export type SaveResult = { id: number; spam: boolean; duplicate?: boolean } | { error: string; status: number };

export async function saveApplication(a: ApplicationInput, resume: Resume | null, ip: string, guard: { nonce: string; fast: boolean }): Promise<SaveResult> {
  if (!hasDb()) return { error: "Отклики временно не принимаются. Напишите нам на почту.", status: 503 };
  const sql = await db();
  const hash = ipHash(ip);
  const [same] = await sql<{ id: number; status: string }[]>`select id, status from applications where nonce = ${guard.nonce}`;
  if (same) return { id: same.id, spam: same.status === "spam", duplicate: true };
  const [{ n, bytes }] = await sql<{ n: number; bytes: number }[]>`
    select count(*) filter (where ip_hash = ${hash} and created_at > now() - interval '1 hour')::int as n, coalesce(sum(file_size), 0)::float as bytes
    from applications where created_at > now() - interval '1 day'`;
  if (n >= PER_IP_PER_HOUR) return { error: "Слишком много откликов подряд. Напишите нам на почту.", status: 429 };
  if (resume && bytes + resume.data.length > DAY_BYTES) return { error: "Отклики временно не принимаются. Напишите нам на почту.", status: 503 };
  const [vacancy] = a.vacancyId ? await sql<{ id: number; title: string }[]>`select id, title from vacancies where id = ${a.vacancyId}` : [];
  // Links to a résumé or to works are usual here.
  const flag = guard.fast ? "Отправлена быстрее, чем человек успевает заполнить форму" : spamReason({ name: a.name, phone: a.phone, message: a.message }, 6);
  const [row] = await sql<{ id: number }[]>`
    insert into applications (vacancy_id, vacancy, name, phone, email, message, lang, status, flag, consent, ip_hash, nonce, file_name, file_type, file_size, file)
    values (${vacancy?.id ?? null}, ${vacancy?.title ?? ""}, ${a.name}, ${a.phone}, ${a.email ?? null}, ${a.message ?? null}, ${a.lang ?? null}, ${flag ? "spam" : "new"}, ${flag},
      ${CONSENT_VERSION}, ${hash}, ${guard.nonce}, ${resume?.name ?? null}, ${resume ? RESUME_TYPES[resume.ext] : null}, ${resume?.data.length ?? null}, ${resume?.data ?? null})
    on conflict (nonce) where nonce is not null do nothing
    returning id`;
  return row ? { id: row.id, spam: Boolean(flag) } : { id: 0, spam: false, duplicate: true };
}

const COLUMNS = ["id", "created_at", "vacancy_id", "vacancy", "name", "phone", "email", "message", "lang", "status", "flag", "notified", "file_name", "file_size"];

export async function getApplication(id: number): Promise<ApplicationRow | null> {
  const sql = await db();
  return (await sql<ApplicationRow[]>`select ${sql(COLUMNS)} from applications where id = ${id}`)[0] ?? null;
}

/** Applications of one status, or all but spam; the newest first. */
export async function listApplications(status: ApplicationStatus | null = null, limit = 200): Promise<ApplicationRow[]> {
  const sql = await db();
  return sql<ApplicationRow[]>`
    select ${sql(COLUMNS)} from applications where ${status ? sql`status = ${status}` : sql`status <> 'spam'`} order by created_at desc limit ${limit}`;
}

export async function applicationCounts(): Promise<{ status: Record<ApplicationStatus, number>; vacancy: Map<number, number> }> {
  const sql = await db();
  const rows = await sql<{ status: ApplicationStatus; vacancy_id: number | null; n: number }[]>`
    select status, vacancy_id, count(*)::int as n from applications group by status, vacancy_id`;
  const status: Record<ApplicationStatus, number> = { new: 0, in_work: 0, hired: 0, refused: 0, spam: 0 };
  const vacancy = new Map<number, number>();
  for (const r of rows) {
    status[r.status] += r.n;
    if (r.vacancy_id && r.status !== "spam") vacancy.set(r.vacancy_id, (vacancy.get(r.vacancy_id) ?? 0) + r.n);
  }
  return { status, vacancy };
}

export async function resumeFile(id: number): Promise<{ name: string; type: string; data: Buffer } | null> {
  const sql = await db();
  const [row] = await sql<{ name: string; type: string; data: Buffer }[]>`
    select file_name as name, file_type as type, file as data from applications where id = ${id} and file is not null`;
  return row ?? null;
}

/** Tells whoever is ticked for it. The e-mail has the contacts, Telegram only a name and a link. Never throws: it is already saved. */
export async function notifyApplication(id: number, adminUrl: string) {
  try {
    const a = await getApplication(id);
    if (!a) return;
    const about = a.vacancy ? `Вакансия: ${a.vacancy}` : "Без конкретной вакансии";
    const text = [
      about,
      `Имя: ${a.name}`,
      `Телефон: ${a.phone}`,
      a.email && `Почта: ${a.email}`,
      a.message && `О себе: ${a.message}`,
      a.file_name ? `Резюме: ${a.file_name}, ${fileSize(a.file_size ?? 0, "ru")}. Скачать в админке.` : "Резюме не приложено.",
      `\nОтклик в админке: ${adminUrl}`,
    ].filter(Boolean).join("\n");
    const { sent } = await notify("job", `ВАКАНСИИ: ${a.vacancy ? `отклик №${id}, ${a.vacancy}` : `резюме №${id}`}`, text, { short: `${about}\n${a.name}\n\n${adminUrl}` });
    if (sent) {
      const sql = await db();
      await sql`update applications set notified = true where id = ${id}`;
    }
  } catch (err) {
    console.error("Application not notified", id, err);
  }
}

/** Deletes what has been kept as long as the consent allows. */
export async function dropOldApplications(): Promise<number> {
  const sql = await db();
  return (await sql`delete from applications where created_at < now() - make_interval(months => ${KEEP_MONTHS}) returning id`).length;
}

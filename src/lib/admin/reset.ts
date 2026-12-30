// «Забыли пароль?»: a staff member asks for a link by e-mail and sets a new password without the owner.
// The form always answers the same, so it cannot be used to find out who works here, and what it may send is limited
// per account, per address and in total. The second step stays as it is: the mailbox alone opens nothing.
import "server-only";
import { after } from "next/server";
import { audit, client, hashPassword, passwordProblem } from "@/lib/admin/auth";
import { startPending } from "@/lib/admin/second-factor";
import { serverKey } from "@/lib/admin/secrets";
import { db } from "@/lib/db";
import { ruUrl } from "@/lib/domains";
import { issueFormToken, readFormToken } from "@/lib/form-token";
import { sendMail } from "@/lib/notify/send";
import { isLang, type Lang } from "./i18n";
import { release, take } from "./limits";
import { askOwnerLetter, changedLetter, resetLetter } from "./reset-letters";
import { issueReset, readReset, resetFits, type ResetOwner } from "./reset-token";

export const PER_HOUR = 3; // letters to one staff member
const PER_DAY = 6;
const IP_PER_HOUR = 10; // requests from one address, for any e-mails (an office shares one)
const ALL_PER_HOUR = 20; // letters to everybody together
const MIN_MS = 1000; // nobody opens the page, types an e-mail and presses the button faster

const formKey = () => serverKey("reset-form");
const linkKey = () => serverKey("reset-link");
const DEAD = "Ссылка устарела или уже использована. Запросите новую.";

/** The ticket of the form: a request without it did not come from the page. */
export const resetTicket = () => issueFormToken(formKey());

interface Account extends ResetOwner { name: string; lang: string | null; second: boolean }

async function account(by: { email: string } | { id: number }): Promise<Account | null> {
  const sql = await db();
  const [row] = await sql<Account[]>`
    select id, email, name, lang, password_hash, totp_secret is not null or exists (select 1 from passkeys k where k.staff_id = staff.id) as second
    from staff where ${"email" in by ? sql`email = ${by.email}` : sql`id = ${by.id}`}`;
  return row ?? null;
}

/** Takes a request from the form. Returns an error text or null; whether the e-mail is known is never said. */
export async function askReset(email: string, lang: Lang, form: { ticket: string; trap: string }): Promise<string | null> {
  if (form.trap || email.length > 200) return null;
  const ticket = readFormToken(formKey(), form.ticket);
  if ("problem" in ticket) return "Страница устарела. Обновите её и попробуйте ещё раз.";
  if (ticket.age < MIN_MS) return "Подождите секунду и нажмите ещё раз.";
  const { ip } = await client();
  if (!(await take([{ key: `reset-ip:${ip ?? "?"}`, max: IP_PER_HOUR, minutes: 60 }]))) return "Слишком много запросов. Подождите час.";
  if (!(await take([{ key: `reset-ticket:${ticket.nonce}`, max: 1, minutes: 1440 }]))) return "Страница устарела. Обновите её и попробуйте ещё раз.";
  // After the answer, so that its speed does not tell a known e-mail from an unknown one.
  after(() => send(email, lang).catch((err) => console.error("reset letter", err)));
  return null;
}

async function send(email: string, asked: Lang) {
  const s = await account({ email });
  if (!s) return;
  const mine = `reset:${s.id}`;
  if (!(await take([{ key: mine, max: PER_HOUR, minutes: 60 }, { key: mine, max: PER_DAY, minutes: 1440 }, { key: "#reset", max: ALL_PER_HOUR, minutes: 60 }]))) {
    if (await take([{ key: `reset-note:${s.id}`, max: 1, minutes: 60 }])) await audit(s, "reset_limited");
    return;
  }
  const lang = isLang(s.lang) ? s.lang : asked;
  // The address of the site comes from its settings, never from the request: otherwise a forged one could end up in the letter.
  const letter = s.second ? resetLetter(lang, s.name, `${ruUrl()}/admin/reset/${issueReset(linkKey(), s)}/`) : askOwnerLetter(lang, s.name);
  const sent = await sendMail({ to: s.email, ...letter, log: "reset" });
  await audit(s, "reset_request", sent.ok ? (s.second ? null : "без ссылки: второй шаг не настроен") : `письмо не ушло: ${sent.error}`);
}

/** Whose link this is, while it works. */
export async function resetFor(token: string): Promise<Account | null> {
  const r = readReset(token);
  const s = r && (await account({ id: r.id }));
  return s && s.second && resetFits(linkKey(), s, token) ? s : null;
}

/** Sets the new password, ends all sign-ins of the account; the second step comes next. Returns an error text or null. */
export async function finishReset(token: string, password: string): Promise<string | null> {
  const s = await resetFor(token);
  if (!s) return DEAD;
  const weak = await passwordProblem(password);
  if (weak) return weak;
  const sql = await db();
  // Only over the password the link was made for: two clicks at once count once.
  const res = await sql`
    update staff set password_hash = ${await hashPassword(password)}, invite_hash = null, invite_expires = null
    where id = ${s.id} and password_hash = ${s.password_hash}`;
  if (!res.count) return DEAD;
  await sql`delete from sessions where staff_id = ${s.id}`;
  await release(s.email); // wrong passwords typed before
  await startPending(s.id);
  await audit(s, "reset_done");
  const lang = isLang(s.lang) ? s.lang : "ru";
  after(() => sendMail({ to: s.email, ...changedLetter(lang, s.name), log: "reset" }));
  return null;
}

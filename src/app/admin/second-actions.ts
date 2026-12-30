"use server";
// The second step of signing in, and adding or removing its methods. While a sign-in is pending (password
// done, second step not yet) a new method may be added only if the account has none: otherwise someone who
// knows the password could add their own phone.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthenticationResponseJSON, PublicKeyCredentialCreationOptionsJSON, PublicKeyCredentialRequestOptionsJSON, RegistrationResponseJSON } from "@simplewebauthn/server";
import { audit, currentStaff, endSessions, isConfirmed, requireStaff, sessionHash, startSession } from "@/lib/admin/auth";
import { device } from "@/lib/admin/device";
import { release, take } from "@/lib/admin/limits";
import type { FormState } from "@/lib/admin/forms";
import {
  endPending, factors, failPending, holderOf, passkeyCheck, passkeyLoginOptions, passkeyRegister, passkeyRegisterOptions, pending, resetFactors, totpCheck, totpConfirm,
} from "@/lib/admin/second-factor";
import { db } from "@/lib/db";
import { adminT } from "@/lib/admin/i18n/server";

const CONFIRM_FIRST = "Сначала подтвердите свой пароль на этой странице.";
const ALREADY = "Второй шаг уже настроен: войдите с ним. Если нет доступа к телефону, попросите владельца сбросить второй шаг.";

/** Who may add a method now: the pending sign-in of an account without any, or the signed-in staff member with a fresh password confirmation. */
async function adder(): Promise<{ id: number; email: string; name: string; pending: boolean } | { error: string }> {
  const t = await adminT();
  const p = await pending();
  if (p) {
    const f = await factors(p.staff_id);
    if (f.totp || f.passkeys.length) return { error: (await adminT())(ALREADY) };
    return { id: p.staff_id, email: p.email, name: p.name, pending: true };
  }
  const me = await currentStaff();
  if (!me) return { error: t("Войдите заново.") };
  if (!(await isConfirmed())) return { error: (await adminT())(CONFIRM_FIRST) };
  return { ...me, pending: false };
}

async function finish(staffId: number, email: string, how: string) {
  await endPending();
  await startSession(staffId);
  await audit({ id: staffId, email }, "login", how);
}

/* ───────────── Authenticator app ───────────── */

export async function totpSetupAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: t("Войдите заново.") };
  const err = await totpConfirm(h, w.id, String(fd.get("code") ?? ""));
  if (err) {
    const stop = w.pending ? await failPending() : "";
    return { error: stop.startsWith("Слишком") ? stop : err };
  }
  if (w.pending) {
    await finish(w.id, w.email, t("приложение (первая настройка)"));
    redirect("/admin/");
  }
  await audit(w, "second_add", "приложение-аутентификатор");
  revalidatePath("/admin/staff/");
  return { ok: t("Приложение подключено.") };
}

export async function totpLoginAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const p = await pending();
  if (!p) redirect("/admin/login/");
  // Counted per account, not per sign-in: a new password must not give new tries at the code.
  const tries = `2fa:${p.staff_id}`;
  if (!(await take([{ key: tries, max: 10, minutes: 60 }]))) return { error: t("Слишком много неверных кодов. Подождите час или войдите с ключом.") };
  if (!(await totpCheck(p.staff_id, String(fd.get("code") ?? "")))) {
    await audit({ id: p.staff_id, email: p.email }, "second_failed", "код из приложения");
    return { error: await failPending() };
  }
  await release(tries);
  await finish(p.staff_id, p.email, t("код из приложения"));
  redirect("/admin/");
}

/* ───────────── Passkeys ───────────── */

type Options<T> = { options: T } | { error: string };

export async function passkeyRegisterOptionsAction(): Promise<Options<PublicKeyCredentialCreationOptionsJSON>> {
  const t = await adminT();
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: t("Войдите заново.") };
  return { options: await passkeyRegisterOptions(h, w) };
}

export async function passkeyRegisterAction(response: RegistrationResponseJSON): Promise<{ ok?: string; to?: string; error?: string }> {
  const t = await adminT();
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: t("Войдите заново.") };
  const name = device((await headers()).get("user-agent"));
  const err = await passkeyRegister(h, w.id, response, name);
  if (err) return { error: err };
  if (w.pending) {
    await finish(w.id, w.email, t("ключ входа (первая настройка)"));
    return { to: "/admin/" };
  }
  await audit(w, "second_add", `ключ входа: ${name}`);
  revalidatePath("/admin/staff/");
  return { ok: t("Ключ добавлен.") };
}

export async function passkeyLoginOptionsAction(): Promise<Options<PublicKeyCredentialRequestOptionsJSON>> {
  const t = await adminT();
  const p = await pending();
  if (!p) return { error: t("Время входа истекло. Введите пароль ещё раз.") };
  const h = await holderOf(null);
  if (!h) return { error: t("Время входа истекло. Введите пароль ещё раз.") };
  return { options: await passkeyLoginOptions(h, p.staff_id) };
}

export async function passkeyLoginAction(response: AuthenticationResponseJSON): Promise<{ to?: string; error?: string }> {
  const t = await adminT();
  const p = await pending();
  if (!p) return { error: t("Время входа истекло. Введите пароль ещё раз.") };
  const h = await holderOf(null);
  if (!h || !(await passkeyCheck(h, p.staff_id, response))) {
    await audit({ id: p.staff_id, email: p.email }, "second_failed", "ключ входа");
    return { error: await failPending() };
  }
  await finish(p.staff_id, p.email, t("ключ входа"));
  return { to: "/admin/" };
}

/* ───────────── Removing ───────────── */

export async function removeTotpAction(): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  if (!(await isConfirmed())) return { error: (await adminT())(CONFIRM_FIRST) };
  const f = await factors(me.id);
  if (!f.passkeys.length) return { error: t("Это ваш единственный второй шаг. Сначала добавьте ключ входа.") };
  const sql = await db();
  await sql`update staff set totp_secret = null, totp_last = 0 where id = ${me.id}`;
  await audit(me, "second_remove", "приложение-аутентификатор");
  revalidatePath("/admin/staff/");
  return { ok: t("Приложение отключено.") };
}

export async function removePasskeyAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff();
  if (!(await isConfirmed())) return { error: (await adminT())(CONFIRM_FIRST) };
  const f = await factors(me.id);
  if (!f.totp && f.passkeys.length <= 1) return { error: t("Это ваш единственный второй шаг. Сначала добавьте другой ключ или приложение.") };
  const sql = await db();
  const [row] = await sql<{ name: string | null }[]>`delete from passkeys where id = ${String(fd.get("key") ?? "")} and staff_id = ${me.id} returning name`;
  if (row) await audit(me, "second_remove", `ключ входа: ${row.name ?? ""}`);
  revalidatePath("/admin/staff/");
  return { ok: t("Ключ удалён.") };
}

/** Owner: when a staff member lost the phone. Their sign-ins end; at the next one they set the second step up again. */
export async function resetSecondStepAction(fd: FormData) {
  const me = await requireStaff("owner");
  const id = Number(fd.get("id"));
  if (!(await isConfirmed()) || !id || id === me.id) redirect(`/admin/staff/${id || ""}`);
  const sql = await db();
  const [s] = await sql<{ email: string }[]>`select email from staff where id = ${id}`;
  if (s) {
    await resetFactors(id);
    await endSessions(id);
    await audit(me, "second_reset", s.email);
  }
  revalidatePath("/admin/staff/");
  redirect(`/admin/staff/${id}/`);
}

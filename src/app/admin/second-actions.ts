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
import type { FormState } from "@/lib/admin/forms";
import {
  endPending, factors, failPending, holderOf, passkeyCheck, passkeyLoginOptions, passkeyRegister, passkeyRegisterOptions, pending, resetFactors, totpCheck, totpConfirm,
} from "@/lib/admin/second-factor";
import { db } from "@/lib/db";

const CONFIRM_FIRST = "Сначала подтвердите свой пароль на этой странице.";
const ALREADY = "Второй шаг уже настроен: войдите с ним. Если нет доступа к телефону, попросите владельца сбросить второй шаг.";

/** Who may add a method now: the pending sign-in of an account without any, or the signed-in staff member with a fresh password confirmation. */
async function adder(): Promise<{ id: number; email: string; name: string; pending: boolean } | { error: string }> {
  const p = await pending();
  if (p) {
    const f = await factors(p.staff_id);
    if (f.totp || f.passkeys.length) return { error: ALREADY };
    return { id: p.staff_id, email: p.email, name: p.name, pending: true };
  }
  const me = await currentStaff();
  if (!me) return { error: "Войдите заново." };
  if (!(await isConfirmed())) return { error: CONFIRM_FIRST };
  return { ...me, pending: false };
}

async function finish(staffId: number, email: string, how: string) {
  await endPending();
  await startSession(staffId);
  await audit({ id: staffId, email }, "login", how);
}

/* ───────────── Authenticator app ───────────── */

export async function totpSetupAction(_: FormState, fd: FormData): Promise<FormState> {
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: "Войдите заново." };
  const err = await totpConfirm(h, w.id, String(fd.get("code") ?? ""));
  if (err) {
    const stop = w.pending ? await failPending() : "";
    return { error: stop.startsWith("Слишком") ? stop : err };
  }
  if (w.pending) {
    await finish(w.id, w.email, "приложение (первая настройка)");
    redirect("/admin/");
  }
  await audit(w, "second_add", "приложение-аутентификатор");
  revalidatePath("/admin/staff/");
  return { ok: "Приложение подключено." };
}

export async function totpLoginAction(_: FormState, fd: FormData): Promise<FormState> {
  const p = await pending();
  if (!p) redirect("/admin/login/");
  if (!(await totpCheck(p.staff_id, String(fd.get("code") ?? "")))) {
    await audit({ id: p.staff_id, email: p.email }, "second_failed", "код из приложения");
    return { error: await failPending() };
  }
  await finish(p.staff_id, p.email, "код из приложения");
  redirect("/admin/");
}

/* ───────────── Passkeys ───────────── */

type Options<T> = { options: T } | { error: string };

export async function passkeyRegisterOptionsAction(): Promise<Options<PublicKeyCredentialCreationOptionsJSON>> {
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: "Войдите заново." };
  return { options: await passkeyRegisterOptions(h, w) };
}

export async function passkeyRegisterAction(response: RegistrationResponseJSON): Promise<{ ok?: string; to?: string; error?: string }> {
  const w = await adder();
  if ("error" in w) return { error: w.error };
  const h = await holderOf(await sessionHash());
  if (!h) return { error: "Войдите заново." };
  const name = device((await headers()).get("user-agent"));
  const err = await passkeyRegister(h, w.id, response, name);
  if (err) return { error: err };
  if (w.pending) {
    await finish(w.id, w.email, "ключ входа (первая настройка)");
    return { to: "/admin/" };
  }
  await audit(w, "second_add", `ключ входа: ${name}`);
  revalidatePath("/admin/staff/");
  return { ok: "Ключ добавлен." };
}

export async function passkeyLoginOptionsAction(): Promise<Options<PublicKeyCredentialRequestOptionsJSON>> {
  const p = await pending();
  if (!p) return { error: "Время входа истекло. Введите пароль ещё раз." };
  const h = await holderOf(null);
  if (!h) return { error: "Время входа истекло. Введите пароль ещё раз." };
  return { options: await passkeyLoginOptions(h, p.staff_id) };
}

export async function passkeyLoginAction(response: AuthenticationResponseJSON): Promise<{ to?: string; error?: string }> {
  const p = await pending();
  if (!p) return { error: "Время входа истекло. Введите пароль ещё раз." };
  const h = await holderOf(null);
  if (!h || !(await passkeyCheck(h, p.staff_id, response))) {
    await audit({ id: p.staff_id, email: p.email }, "second_failed", "ключ входа");
    return { error: await failPending() };
  }
  await finish(p.staff_id, p.email, "ключ входа");
  return { to: "/admin/" };
}

/* ───────────── Removing ───────────── */

export async function removeTotpAction(): Promise<FormState> {
  const me = await requireStaff();
  if (!(await isConfirmed())) return { error: CONFIRM_FIRST };
  const f = await factors(me.id);
  if (!f.passkeys.length) return { error: "Это ваш единственный второй шаг. Сначала добавьте ключ входа." };
  const sql = await db();
  await sql`update staff set totp_secret = null, totp_last = 0 where id = ${me.id}`;
  await audit(me, "second_remove", "приложение-аутентификатор");
  revalidatePath("/admin/staff/");
  return { ok: "Приложение отключено." };
}

export async function removePasskeyAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff();
  if (!(await isConfirmed())) return { error: CONFIRM_FIRST };
  const f = await factors(me.id);
  if (!f.totp && f.passkeys.length <= 1) return { error: "Это ваш единственный второй шаг. Сначала добавьте другой ключ или приложение." };
  const sql = await db();
  const [row] = await sql<{ name: string | null }[]>`delete from passkeys where id = ${String(fd.get("key") ?? "")} and staff_id = ${me.id} returning name`;
  if (row) await audit(me, "second_remove", `ключ входа: ${row.name ?? ""}`);
  revalidatePath("/admin/staff/");
  return { ok: "Ключ удалён." };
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

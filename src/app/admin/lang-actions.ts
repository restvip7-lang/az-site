"use server";
// The admin's language: kept in a cookie for this browser and in the staff record for the next sign-in elsewhere.
import { cookies } from "next/headers";
import { db, hasDb } from "@/lib/db";
import { currentStaff } from "@/lib/admin/auth";
import { LANG_COOKIE, LANG_COOKIE_OPTIONS, isLang } from "@/lib/admin/i18n";

export async function setLangAction(fd: FormData): Promise<void> {
  const lang = fd.get("lang");
  if (!isLang(lang)) return;
  (await cookies()).set(LANG_COOKIE, lang, LANG_COOKIE_OPTIONS);
  if (!hasDb()) return;
  const me = await currentStaff();
  if (me) {
    const sql = await db();
    await sql`update staff set lang = ${lang} where id = ${me.id}`;
  }
}

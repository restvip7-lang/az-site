"use server";
// The company's Bitrix24: the webhook, funnels, responsible people, a test deal. Owner only; every change needs the
// password confirmed and is reported to everyone who gets «Безопасность», like the other places leads go to.
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { audit, isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, deleteSecret, setSecret } from "@/lib/admin/secrets";
import { bitrixSettings, saveBitrixSettings } from "@/lib/admin/settings";
import { allStages, bitrixOptions, pushLead } from "@/lib/bitrix/client";
import { pushMoves, retryNow } from "@/lib/bitrix/queue";
import { DIRECTIONS, STAGED, guessStages, normaliseBitrix, parseWebhook, type Direction } from "@/lib/bitrix/types";
import { redrawCards } from "@/lib/lead-flow";
import { OFFICES, headOf, isOffice } from "@/lib/offices";
import { SITE_URL } from "@/lib/site";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";

const PAGE = "/admin/settings/bitrix/";
const CONFIRM = "Подтвердите действие своим паролем: форма вверху страницы.";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function catchUp() {
  await retryNow();
  await pushMoves();
  await redrawCards();
}

export async function saveWebhookAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff("owner");
  if (!(await isConfirmed())) return { error: t(CONFIRM) };
  const hook = parseWebhook(str(fd, "webhook"));
  if (!hook) return { error: t("Адрес вебхука выглядит так: https://azpo.bitrix24.ru/rest/1/abc123…/ Скопируйте его из Битрикс24 целиком.") };
  if (!canSeal()) return { error: t("На хостинге нет секрета для шифрования. Добавьте переменную ADMIN_SECRET и пересоберите сайт.") };
  const url = `https://${hook.portal}/rest/${hook.user}/${hook.code}`;
  const check = await bitrixOptions(url);
  if (!check.ok) return { error: check.error };
  await setSecret("bitrix_webhook", url, me.id);
  const s = await bitrixSettings();
  await saveBitrixSettings({ ...s, portal: hook.portal }, me.id);
  await audit(me, "bitrix_webhook_set", hook.portal);
  if (s.on) after(catchUp);
  revalidatePath(PAGE);
  return { ok: t("Вебхук сохранён: {0} отвечает. Теперь выберите воронки ниже и включите отправку.", [hook.portal]) };
}

export async function deleteWebhookAction(fd: FormData) {
  void fd;
  const me = await requireStaff("owner");
  if (!(await isConfirmed())) return;
  await deleteSecret("bitrix_webhook");
  await saveBitrixSettings({ ...(await bitrixSettings()), on: false, portal: "" }, me.id);
  await audit(me, "bitrix_webhook_delete", null);
  revalidatePath(PAGE);
}

/** The funnels form: saves the choice; its test buttons make a deal for one of the responsible people as saved now. */
export async function saveBitrixAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const me = await requireStaff("owner");
  const s = await bitrixSettings();
  const test = str(fd, "test");
  if (test === "transfer" || isOffice(test)) {
    const at = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const r = await pushLead(
      {
        id: `ТЕСТ ${at}`, name: "Проверка сайта", phone: "+79000000000", message: "Это проверка, сделку и контакт можно удалить.", page: "/ru/", lang: "ru",
        ...(isOffice(test) ? { office: test, context: `проверка связи с сайтом, ${headOf(test)}` } : { context: "Трансфер" }),
      },
      s,
      SITE_URL,
    );
    return r.ok ? { ok: t("Сделка №{0} создана в Битрикс24. Проверьте воронку и ответственного, потом удалите её.", [r.deal]) } : { error: r.error };
  }
  if (!(await isConfirmed())) return { error: t(CONFIRM) };
  const num = (k: string) => (/^\d{1,9}$/.test(str(fd, k)) ? Number(str(fd, k)) : 0);
  // An employee comes as «number|name»: the name is shown on the lead's card.
  const person = (k: string) => {
    const [id, ...name] = str(fd, k).split("|");
    return /^\d{1,9}$/.test(id) ? { id: Number(id), name: name.join("|").trim() } : null;
  };
  const funnels = Object.fromEntries(DIRECTIONS.map((d) => [d.id, num(`category_${d.id}`)])) as Record<Direction, number>;
  const stages = await allStages(funnels);
  if (!stages.ok) return { error: stages.error };
  const next = normaliseBitrix({
    on: fd.get("on") === "1",
    portal: s.portal,
    source: str(fd, "source"),
    funnels,
    heads: Object.fromEntries(OFFICES.map((o) => [o.id, person(`head_${o.id}`)])),
    transfer: person("transfer"),
    // The stages on the page belong to the funnel saved before: for another funnel they are guessed anew.
    stages: Object.fromEntries(DIRECTIONS.map((d) => {
      const own = stages.result[d.id];
      const chosen = Object.fromEntries(STAGED.map((k) => [k, str(fd, `stage_${d.id}_${k}`)]));
      const fits = fd.has(`stage_${d.id}_deal`) && funnels[d.id] === s.funnels[d.id] && STAGED.every((k) => !chosen[k] || own.some((x) => x.id === chosen[k]));
      return [d.id, fits ? chosen : guessStages(own)];
    })),
  });
  if (JSON.stringify(next) === JSON.stringify(s)) return { ok: t("Изменений нет.") };
  await saveBitrixSettings(next, me.id);
  const who = (p: { id: number; name: string } | null) => (p ? p.name || `№${p.id}` : "не выбран");
  await audit(me, "bitrix_settings", [
    next.on ? "включено" : "выключено",
    ...DIRECTIONS.map((d) => `${d.name}: воронка ${next.funnels[d.id]}`),
    ...OFFICES.map((o) => `${o.head}: ${who(next.heads[o.id])}`),
    `трансфер: ${who(next.transfer)}`,
  ].join("; "));
  if (next.on) after(catchUp);
  revalidatePath(PAGE);
  return { ok: next.on ? t("Сохранено. Новые заявки сразу идут в Битрикс24.") : t("Сохранено. Отправка в Битрикс24 выключена.") };
}

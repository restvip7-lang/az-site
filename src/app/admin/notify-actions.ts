"use server";
// Notifications: who gets what (Telegram chats, e-mail addresses), the company's Telegram bot and mailbox.
// Owner only. Every change needs the password confirmed and is reported to everyone who gets «Безопасность»:
// a quietly added recipient is how leads were once copied away.
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { audit, isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, deleteSecret, getSecret, setSecret } from "@/lib/admin/secrets";
import { notifySettings, rememberChat, rememberedChats, saveNotifySettings } from "@/lib/admin/settings";
import { SITE_URL } from "@/lib/site";
import { checkMail, notifyTest } from "@/lib/notify/send";
import { dropHook, setHook, telegramBot, telegramChats, type FoundChat } from "@/lib/notify/telegram";
import { EVENTS, isChatId, isEmail, isEvent, isGuid, isTenant, type Channel, type NotifyEvent, type Recipient } from "@/lib/notify/types";
import type { FormState } from "@/lib/admin/forms";
import { adminT } from "@/lib/admin/i18n/server";

const PAGE = "/admin/settings/notify/";
const CONFIRM = "Подтвердите действие своим паролем: форма вверху страницы.";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const events = (fd: FormData, name: string) => [...new Set(fd.getAll(name).map(String))].filter(isEvent) as NotifyEvent[];
const who = (r: Pick<Recipient, "channel" | "address" | "label">) => `${r.channel === "telegram" ? "Telegram" : "E-mail"}: ${r.label ? `${r.label} (${r.address})` : r.address}`;
const names = (ev: NotifyEvent[]) => EVENTS.filter((e) => ev.includes(e.id)).map((e) => e.name).join(", ") || "ничего";

async function owner() {
  const me = await requireStaff("owner");
  return { me, confirmed: await isConfirmed() };
}

export async function addRecipientAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const { me, confirmed } = await owner();
  if (!confirmed) return { error: t(CONFIRM) };
  const channel = str(fd, "channel") as Channel;
  let address = str(fd, "address");
  if (channel === "email") {
    address = address.toLowerCase();
    if (!isEmail(address)) return { error: t("Проверьте адрес почты.") };
  } else if (channel === "telegram") {
    if (!isChatId(address)) return { error: t("Номер чата Telegram: цифры (у групп с минусом впереди) или @имя публичного канала. Проще нажать «Найти чаты» в блоке бота.") };
  } else return { error: t("Выберите, куда отправлять: Telegram или почта.") };
  const ev = events(fd, "events");
  if (!ev.length) return { error: t("Отметьте, что присылать этому получателю.") };
  const s = await notifySettings();
  if (s.recipients.some((r) => r.channel === channel && r.address === address)) return { error: t("Этот получатель уже есть в списке.") };
  if (s.recipients.length >= 50) return { error: t("В списке уже 50 получателей.") };
  const r: Recipient = { id: randomUUID().slice(0, 8), channel, address, label: str(fd, "label").slice(0, 80), events: ev, on: true };
  s.recipients.push(r);
  await saveNotifySettings(s, me.id);
  await audit(me, "notify_recipient_add", `${who(r)}; получает: ${names(ev)}`);
  revalidatePath(PAGE);
  const test = await notifyTest(r);
  return test.ok
    ? { ok: t("Добавлен. Проверочное сообщение отправлено: {0}.", [who(r)]) }
    : { error: t("Получатель добавлен, но проверочное сообщение не дошло. {0}", [test.error]) };
}

/** The list form: saves what each recipient gets; its buttons also test or remove one recipient. */
export async function saveRecipientsAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const { me, confirmed } = await owner();
  const s = await notifySettings();
  const test = str(fd, "test");
  if (test) {
    const r = s.recipients.find((x) => x.id === test);
    if (!r) return { error: t("Получатель не найден: обновите страницу.") };
    const sent = await notifyTest(r);
    revalidatePath(PAGE);
    return sent.ok ? { ok: t("Проверочное сообщение отправлено: {0}.", [who(r)]) } : { error: t("Не дошло ({0}). {1}", [who(r), sent.error]) };
  }
  if (!confirmed) return { error: t(CONFIRM) };
  const remove = str(fd, "remove");
  if (remove) {
    const r = s.recipients.find((x) => x.id === remove);
    if (!r) return { error: t("Получатель не найден: обновите страницу.") };
    s.recipients = s.recipients.filter((x) => x.id !== remove);
    await saveNotifySettings(s, me.id);
    await audit(me, "notify_recipient_remove", who(r));
    revalidatePath(PAGE);
    return { ok: t("Убран: {0}.", [who(r)]) };
  }
  const changes: string[] = [];
  for (const r of s.recipients) {
    const ev = events(fd, `events_${r.id}`);
    const on = fd.get(`on_${r.id}`) === "1";
    if (ev.join() !== r.events.join() || on !== r.on) changes.push(`${who(r)}: ${on ? names(ev) : "выключен"}`);
    r.events = EVENTS.map((e) => e.id).filter((id) => ev.includes(id));
    r.on = on;
  }
  if (!changes.length) return { ok: t("Изменений нет.") };
  await saveNotifySettings(s, me.id);
  await audit(me, "notify_settings", changes.join("; ").slice(0, 500));
  revalidatePath(PAGE);
  return { ok: t("Сохранено.") };
}

export async function saveBotTokenAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const { me, confirmed } = await owner();
  if (!confirmed) return { error: t(CONFIRM) };
  const token = str(fd, "token");
  if (!/^\d{5,15}:[A-Za-z0-9_-]{30,60}$/.test(token)) return { error: t("Токен бота выглядит так: 123456789:AAH… Скопируйте его из @BotFather целиком.") };
  if (!canSeal()) return { error: t("На хостинге нет секрета для шифрования. Добавьте переменную ADMIN_SECRET и пересоберите сайт.") };
  const bot = await telegramBot(token);
  if (!bot.ok) return { error: bot.error };
  await setSecret("telegram_token", token, me.id);
  const s = await notifySettings();
  s.bot = bot.username;
  if (s.buttons) s.buttons = (await setHook(token, SITE_URL)).ok; // the new bot has to send its presses here too
  await saveNotifySettings(s, me.id);
  await audit(me, "notify_token_set", `@${bot.username}`);
  revalidatePath(PAGE);
  return { ok: t("Токен сохранён: бот @{0} отвечает. Теперь добавьте бота в группу или напишите ему /start и нажмите «Найти чаты».", [bot.username]) };
}

export async function deleteBotTokenAction(fd: FormData) {
  void fd;
  const { me, confirmed } = await owner();
  if (!confirmed) return;
  const s = await notifySettings();
  const token = await getSecret("telegram_token");
  if (s.buttons && token) await dropHook(token);
  await deleteSecret("telegram_token");
  s.bot = "";
  s.buttons = false;
  await saveNotifySettings(s, me.id);
  await audit(me, "notify_token_delete", null);
  revalidatePath(PAGE);
}

/** Turns the status buttons under the leads on or off: Telegram starts or stops sending presses to the site. */
export async function leadButtonsAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const { me, confirmed } = await owner();
  if (!confirmed) return { error: t(CONFIRM) };
  const token = await getSecret("telegram_token");
  if (!token) return { error: t("Сначала сохраните токен бота.") };
  const on = str(fd, "buttons") === "1";
  if (on) {
    // From now on Telegram gives the chats to the site only: the ones it still lists are kept.
    const seen = await telegramChats(token);
    if (seen.ok) for (const c of [...seen.chats].reverse()) await rememberChat(c);
  }
  const r = on ? await setHook(token, SITE_URL) : await dropHook(token);
  if (!r.ok) return { error: r.error };
  await saveNotifySettings({ ...(await notifySettings()), buttons: on }, me.id);
  await audit(me, "notify_settings", `кнопки статуса под заявками: ${on ? "включены" : "выключены"}`);
  revalidatePath(PAGE);
  return { ok: on ? t("Кнопки включены: они появятся под следующей заявкой.") : t("Кнопки выключены.") };
}

export type ChatsState = { error?: string; chats?: FoundChat[]; known?: string[] } | null;

export async function findChatsAction(_: ChatsState): Promise<ChatsState> {
  const t = await adminT();
  void _;
  await requireStaff("owner");
  const token = await getSecret("telegram_token");
  if (!token) return { error: t("Сначала сохраните токен бота.") };
  const s = await notifySettings();
  const r = s.buttons ? { ok: true as const, chats: await rememberedChats() } : await telegramChats(token);
  if (!r.ok) return { error: r.error };
  if (!r.chats.length) return { error: t("Бот пока никого не видит. Добавьте его в группу (или напишите боту /start со своего Telegram), подождите минуту и нажмите ещё раз. Telegram показывает только то, что было за последние сутки.") };
  return { chats: r.chats, known: s.recipients.filter((x) => x.channel === "telegram").map((x) => x.address) };
}

export async function saveMailAction(_: FormState, fd: FormData): Promise<FormState> {
  const t = await adminT();
  const { me, confirmed } = await owner();
  if (!confirmed) return { error: t(CONFIRM) };
  const tenant = str(fd, "tenant");
  const clientId = str(fd, "client_id");
  const from = str(fd, "from").toLowerCase();
  const secret = str(fd, "secret");
  if (!isTenant(tenant)) return { error: t("Tenant ID: идентификатор организации из Entra (вида 3f73…-…) или её домен company.onmicrosoft.com.") };
  if (!isGuid(clientId)) return { error: t("Client ID: идентификатор приложения из Entra, вида b1f3…-…") };
  if (!isEmail(from)) return { error: t("Укажите ящик, от имени которого уходят письма, например noreply@azpo.com.") };
  if (secret && !/^\S{20,200}$/.test(secret)) return { error: t("Секрет приложения вставлен не целиком.") };
  if (secret && !canSeal()) return { error: t("На хостинге нет секрета для шифрования. Добавьте переменную ADMIN_SECRET и пересоберите сайт.") };
  const s = await notifySettings();
  s.mail = { tenant, clientId, from };
  await saveNotifySettings(s, me.id);
  if (secret) await setSecret("m365_secret", secret, me.id);
  await audit(me, "notify_mail_set", `${from}${secret ? ", новый секрет" : ""}`);
  revalidatePath(PAGE);
  const check = await checkMail();
  return check.ok
    ? { ok: t("Сохранено, Microsoft 365 принял приложение. Отправьте проверку кому-нибудь из получателей с почтой.") }
    : { error: t("Сохранено, но проверка не прошла. {0}", [check.error]) };
}

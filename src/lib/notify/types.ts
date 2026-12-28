// Who gets which notifications: the list the owner keeps on «Настройки → Уведомления». Shared by page and server.

export const EVENTS = [
  { id: "lead", name: "Заявки с сайта", note: "Каждая новая заявка, кроме спама." },
  { id: "job", name: "Отклики на вакансии", note: "Резюме с сайта. Пока никто не отмечен, письмо приходит на info@azpo.com. В Telegram отклики сами не идут." },
  { id: "news", name: "Новости", note: "ИИ опубликовал новость, или в очереди осталось мало новостей." },
  { id: "security", name: "Безопасность админки", note: "Восстановление входа, новые сотрудники, сброс второго шага, смена ключей ИИ." },
] as const;
export type NotifyEvent = (typeof EVENTS)[number]["id"];
export const isEvent = (v: unknown): v is NotifyEvent => EVENTS.some((e) => e.id === v);

export type Channel = "telegram" | "email";
export interface Recipient {
  id: string;
  channel: Channel;
  /** A Telegram chat id (a person, a group, a channel) or an e-mail address. */
  address: string;
  label: string;
  events: NotifyEvent[];
  on: boolean;
}
export interface NotifySettings {
  recipients: Recipient[];
  /** Microsoft 365 mailbox that sends the e-mails (the secret is kept apart, encrypted). */
  mail: { tenant: string; clientId: string; from: string };
  /** The bot's @name, remembered when its token is saved. */
  bot: string;
  /** The @name of the other bot, the one clients subscribe to. */
  clientBot?: string;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 200;
/** Telegram chat ids are numbers (groups negative), or @name for public channels. */
export const isChatId = (v: string) => /^-?\d{3,20}$/.test(v) || /^@[A-Za-z0-9_]{5,32}$/.test(v);
export const isGuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
/** The Microsoft 365 organisation: its ID or its domain (company.onmicrosoft.com). */
export const isTenant = (v: string) => isGuid(v) || /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(v);

export function normaliseNotify(raw: unknown): NotifySettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<NotifySettings>;
  const recipients = (Array.isArray(r.recipients) ? r.recipients : [])
    .filter((x): x is Recipient => !!x && typeof x === "object" && (x.channel === "telegram" || x.channel === "email") && typeof x.address === "string")
    .filter((x) => (x.channel === "email" ? isEmail(x.address) : isChatId(x.address)))
    .map((x) => ({
      id: String(x.id ?? x.address).slice(0, 40),
      channel: x.channel,
      address: x.address,
      label: String(x.label ?? "").slice(0, 80),
      events: (Array.isArray(x.events) ? x.events : []).filter(isEvent),
      on: x.on !== false,
    }))
    .slice(0, 50);
  const m = (r.mail ?? {}) as Partial<NotifySettings["mail"]>;
  const mail = {
    tenant: typeof m.tenant === "string" && isTenant(m.tenant) ? m.tenant : "",
    clientId: typeof m.clientId === "string" && isGuid(m.clientId) ? m.clientId : "",
    from: typeof m.from === "string" && isEmail(m.from) ? m.from : "",
  };
  const botName = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_]{3,40}$/.test(v) ? v : "");
  const clientBot = botName(r.clientBot);
  return { recipients, mail, bot: botName(r.bot), ...(clientBot && { clientBot }) };
}

// What a visitor of the page for Germany may ask about, in which language and when to call. Safe for the browser.
type Two = { de: string; ru: string };

export const ASK_TOPICS = {
  home: { de: "Wohnung finden", ru: "Выбор квартиры" },
  money: { de: "Überweisung", ru: "Перевод денег" },
  stay: { de: "Aufenthalt", ru: "ВНЖ и гражданство" },
  tax: { de: "Steuern und Erbe", ru: "Налоги и наследство" },
  papers: { de: "Unterlagen", ru: "Документы" },
} satisfies Record<string, Two>;
export type GerTopic = keyof typeof ASK_TOPICS;
export const ASK_VIA = { call: { de: "Anruf", ru: "Звонок" }, whatsapp: { de: "WhatsApp", ru: "WhatsApp" }, telegram: { de: "Telegram", ru: "Telegram" } } satisfies Record<string, Two>;
export type GerVia = keyof typeof ASK_VIA;
/** The languages of the offices (lib/office-pages.ts). Nobody there speaks German yet. */
export const ASK_TALK = { en: { de: "Englisch", ru: "Английский" }, tr: { de: "Türkisch", ru: "Турецкий" }, ru: { de: "Russisch", ru: "Русский" } } satisfies Record<string, Two>;
export type GerTalk = keyof typeof ASK_TALK;

/** When to call, hours in Germany: inside the office hours of a weekday (OFFICE_HOURS) both in winter and in summer. */
export const GER_CALL_HOURS: [from: number, to: number][] = [[8, 11], [11, 14], [14, 16]];

/** How far Turkey is ahead of Germany on this day: 2 hours in winter, 1 in summer. */
export function gerAhead(day = new Date()): number {
  const hour = (timeZone: string) => Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone }).format(day));
  return (hour("Europe/Istanbul") - hour("Europe/Berlin") + 24) % 24;
}

export interface GerAsk { topics: readonly GerTopic[]; via: GerVia; talk?: GerTalk | null; hours?: [number, number] }
const topicsIn = (topics: readonly GerTopic[], lang: keyof Two) => (Object.keys(ASK_TOPICS) as GerTopic[]).filter((t) => topics.includes(t)).map((t) => ASK_TOPICS[t][lang]).join(", ");

/** The answers as the manager reads them in the request, in Russian (up to 200 characters, see parseLead). */
export function gerAsk({ topics, via, talk, hours }: GerAsk, ahead = gerAhead()): string {
  return [
    "Покупатель из Германии",
    talk && `язык: ${ASK_TALK[talk].ru.toLowerCase()}`,
    topics.length > 0 && `вопросы: ${topicsIn(topics, "ru")}`,
    via === "call" ? `позвонить${hours ? ` с ${hours[0]} до ${hours[1]} по Германии (в Турции ${hours[0] + ahead}–${hours[1] + ahead})` : ""}` : `ответить в ${ASK_VIA[via].ru}`,
  ].filter(Boolean).join("; ");
}

/** The same for a message that the visitor sends from WhatsApp, in the visitor's own language. */
export const gerSaid = (topics: readonly GerTopic[], lang: keyof Two) =>
  [lang === "de" ? "Immobilien in der Türkei" : "недвижимость в Турции", topicsIn(topics, lang)].filter(Boolean).join(", ");

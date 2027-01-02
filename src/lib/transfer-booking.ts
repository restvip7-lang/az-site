import { comma, type Lang, dayLocale, type More, trIn } from "@/lib/lang";
import { money } from "@/lib/format";
// Transfer routes, prices and bookings. A booking travels as an ordinary lead: its words are written here and read back
// here for the manager's confirmation, so both sides of a change go together.

export interface Place { ru: string; en: string; airport?: boolean }
export const PLACES: Place[] = [
  { ru: "Аэропорт Анталии (AYT)", en: "Antalya Airport (AYT)", airport: true },
  { ru: "Аэропорт Газипаша (GZP)", en: "Gazipaşa Airport (GZP)", airport: true },
  { ru: "Алания", en: "Alanya" },
  { ru: "Анталия", en: "Antalya" },
  { ru: "Сиде или Манавгат", en: "Side or Manavgat" },
  { ru: "Белек", en: "Belek" },
  { ru: "Кемер", en: "Kemer" },
  { ru: "Клиника (AZPO Health)", en: "Clinic (AZPO Health)" },
  { ru: "Другое место", en: "Another place" },
];
export const AYT = 0;
export const GZP = 1;
export const ALANYA = 2;

/** Euros for the whole car one way, the same in both directions. A route that is not here is priced by the manager. */
const PRICES: Record<string, number> = { [`${AYT}-${ALANYA}`]: 80, [`${GZP}-${ALANYA}`]: 50 };
/** How many passengers the price is for; a larger party is priced by the manager. */
export const MAX_PAX = 6;

export const routePrice = (from: number, to: number): number | null => PRICES[[from, to].sort((a, b) => a - b).join("-")] ?? null;

export const VIA = ["WhatsApp", "Telegram", "Звонок"] as const;
export type Via = (typeof VIA)[number];

export interface Booking {
  from: number;
  to: number;
  /** 2027-01-05 and 14:30, Turkish time. */
  date: string;
  time: string;
  pax: number;
  flight?: string;
  back?: { date?: string; time?: string } | null;
  child?: boolean;
  via?: Via;
  note?: string;
}

/** The whole trip in euros, there and back when asked; null: the manager names the price. */
export function bookingPrice(b: Pick<Booking, "from" | "to" | "pax" | "back">): number | null {
  const one = b.pax > MAX_PAX ? null : routePrice(b.from, b.to);
  return one && (b.back ? one * 2 : one);
}

/** As prices are written on the site: 80 € in Russian, €80 in English. */
const eur = (v: number, lang: Lang) => (lang === "ru" ? `${v} €` : money(v, "EUR", lang));
const dmy = (iso: string) => iso.split("-").reverse().join(".");
const iso = (dmyDate: string) => dmyDate.split(".").reverse().join("-");
const tidy = (v?: string) => v?.replace(/\s*;\s*/g, ", ").replace(/\s+/g, " ").trim() ?? "";

/** The subject and the message of the lead, in Russian for the managers. */
export function writeBooking(b: Booking): { context: string; message: string } {
  const price = bookingPrice(b);
  return {
    context: `Трансфер: ${PLACES[b.from].ru} → ${PLACES[b.to].ru}, ${dmy(b.date)} ${b.time}`,
    message: [
      tidy(b.flight) && `рейс ${tidy(b.flight).toUpperCase()}`,
      `пассажиров ${b.pax}`,
      b.back && ["обратно", b.back.date && dmy(b.back.date), b.back.time].filter(Boolean).join(" "),
      b.child && "детское кресло",
      price ? `цена на сайте ${eur(price, "ru")}` : "цену назвать клиенту",
      `ответить: ${b.via ?? VIA[0]}`,
      tidy(b.note),
    ].filter(Boolean).join("; "),
  };
}

/** The booking of a lead, or null when the lead is about something else. */
export function readBooking(lead: { context?: string | null; message?: string | null }): Booking | null {
  const m = lead.context?.match(/^Трансфер: (.+) → (.+), (\d\d\.\d\d\.\d{4}) (\d\d:\d\d)$/);
  if (!m) return null;
  const [from, to] = [m[1], m[2]].map((name) => PLACES.findIndex((p) => p.ru === name));
  if (from < 0 || to < 0) return null;
  const parts = (lead.message ?? "").split("; ");
  const of = (re: RegExp) => parts.map((p) => p.match(re)).find(Boolean) ?? null;
  const back = of(/^обратно(?: (\d\d\.\d\d\.\d{4}))?(?: (\d\d:\d\d))?$/);
  const at = parts.findIndex((p) => p.startsWith("ответить: "));
  return {
    from, to, date: iso(m[3]), time: m[4],
    pax: Number(of(/^пассажиров (\d+)$/)?.[1] ?? 1),
    flight: of(/^рейс (.+)$/)?.[1],
    back: back && { date: back[1] && iso(back[1]), time: back[2] },
    child: parts.includes("детское кресло"),
    via: VIA.find((v) => parts[at] === `ответить: ${v}`),
    note: at < 0 ? undefined : parts.slice(at + 1).join("; ") || undefined,
  };
}

const day = (d: string, lang: Lang) => new Date(`${d}T12:00:00Z`).toLocaleDateString(dayLocale(lang), { day: "numeric", month: "long", timeZone: "UTC" });

/** The trip line by line, in the client's language. */
export function tripLines(b: Booking, lang: Lang): string[] {
  const price = bookingPrice(b);
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const name = (i: number) => t(PLACES[i].ru, PLACES[i].en);
  const to = lang === "fa" ? "←" : "→";
  return [
    `${name(b.from)} ${to} ${name(b.to)}`,
    [`${day(b.date, lang)}${comma(lang)}${b.time}`, b.flight && `${t("рейс", "flight")} ${b.flight.toUpperCase()}`].filter(Boolean).join(comma(lang)),
    b.back && [t("Обратно", "Return"), [b.back.date && day(b.back.date, lang), b.back.time].filter(Boolean).join(comma(lang))].filter(Boolean).join(": "),
    `${t("Пассажиров", "Passengers")}: ${b.pax}${b.child ? t(", детское кресло", ", child seat") : ""}`,
    price && t(`Цена: ${eur(price, lang)} за машину`, `Price: ${eur(price, lang)} for the car`, { fa: `قیمت: ${eur(price, lang)} برای هر خودرو`, de: `Preis: ${eur(price, lang)} für das ganze Fahrzeug` }),
  ].filter(Boolean) as string[];
}

/** The manager's answer, ready to send: only the driver is left to fill in. */
export function confirmText(name: string, b: Booking, lang: Lang): string {
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const lines = tripLines(b, lang);
  if (!bookingPrice(b)) lines.push(t("Цена: ", "Price: "));
  return [
    t(`Здравствуйте, ${name}! Это AZPO Transfer. Ваша бронь подтверждена.`, `Hello, ${name}! This is AZPO Transfer. Your booking is confirmed.`, { fa: `سلام ${name}! از AZPO Transfer پیام می‌دهیم. رزرو شما تأیید شد.`, de: `Guten Tag, ${name}! Hier ist AZPO Transfer. Ihre Buchung ist bestätigt.` }),
    "", ...lines, "",
    t("Водитель, номер машины и телефон: ", "Driver, car number and phone: "),
  ].join("\n");
}

/** What the client writes in WhatsApp after booking. */
export const askText = (b: Booking, lang: Lang) =>
  [trIn(lang, "Здравствуйте! Пишу по брони трансфера с сайта. Подтвердите, пожалуйста:", "Hello! I am writing about my transfer booking on the website. Please confirm it:"), ...tripLines(b, lang)].join("\n");

// The form of the page for Iranian buyers: what to ask, how to answer and when to call. Safe for the browser.
import { bothTopics } from "../lang";

/** What a visitor may want to talk about: the buttons along the page tick one of these in the form. */
export const IR_TOPICS = ["انتخاب ملک", "خرید و پرداخت", "اقامت و شهروندی", "مالیات", "مدارک"] as const;
export type IrTopic = (typeof IR_TOPICS)[number];
export const IR_VIA = ["تماس تلفنی", "واتساپ", "تلگرام"] as const;
export type IrVia = (typeof IR_VIA)[number];

/** Iran (UTC+3:30) is half an hour ahead of Turkey (UTC+3) all year round. */
export const IR_AHEAD = 30;
/** When to call, minutes of the day in Iran: the office hours of a weekday (OFFICE_HOURS) in three parts. */
export const IR_CALL_HOURS: [from: number, to: number][] = [[570, 750], [750, 930], [930, 1110]];
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

/** The same for the managers, in Russian. */
const RU: Record<IrTopic | IrVia, string> = {
  "انتخاب ملک": "выбор жилья", "خرید و پرداخت": "покупка и оплата", "اقامت و شهروندی": "ВНЖ и гражданство", "مالیات": "налоги", "مدارک": "документы",
  "تماس تلفنی": "звонок", "واتساپ": "WhatsApp", "تلگرام": "Telegram",
};

/** The answers as they stand in the request: in Russian for the managers, then in Persian (each up to 200 characters, see parseLead). */
export function irAsk(topics: readonly IrTopic[], via: IrVia, hours?: [number, number]): string {
  const asked = IR_TOPICS.filter((t) => topics.includes(t));
  return bothTopics([
    "Консультация для иранцев",
    asked.length > 0 && `вопросы: ${asked.map((t) => RU[t]).join(", ")}`,
    via === IR_VIA[0] ? `звонок${hours ? ` с ${clock(hours[0])} до ${clock(hours[1])} по Ирану (в Турции с ${clock(hours[0] - IR_AHEAD)} до ${clock(hours[1] - IR_AHEAD)})` : ""}` : `ответить в ${RU[via]}`,
  ].filter(Boolean).join("; "), [
    "مشاوره برای ایرانیان",
    asked.length > 0 && `دربارهٔ ${asked.join("، ")}`,
    via === IR_VIA[0] ? `تماس${hours ? ` از ${clock(hours[0])} تا ${clock(hours[1])} به وقت ایران (در ترکیه ${clock(hours[0] - IR_AHEAD)} تا ${clock(hours[1] - IR_AHEAD)})` : " تلفنی"}` : `پاسخ در ${via}`,
  ].filter(Boolean).join("؛ "));
}

export const IR_FORM = {
  title: "مشاوره به زبان فارسی",
  text: "فرم را پر کنید. کارشناس فارسی‌زبان AZPO تماس می‌گیرد یا پیام می‌دهد و به سؤالات شما دربارهٔ انتخاب ملک، مراحل خرید، اقامت و مالیات پاسخ می‌دهد.",
  topics: "موضوع گفت‌وگو؛ می‌توانید چند مورد را انتخاب کنید",
  via: "راه ارتباطی",
  hours: "ساعت تماس، به وقت ایران",
  hour: ([a, b]: [number, number]) => `${clock(a)} تا ${clock(b)}`,
};

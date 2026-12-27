// A lead's card in the managers' Telegram chat: what the client wants, who is responsible, and a button to write to the
// client. The status is kept in the admin and in Bitrix24 only. The card is edited in place when the lead gets a manager.
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { responsibleFor, type BitrixSettings } from "@/lib/bitrix/types";
import { absUrl, baseFor, hostOf, langOfPath, splitDomains } from "@/lib/domains";
import { LANGS } from "@/lib/langs";
import { sourceLine } from "@/lib/lead-source";
import type { LeadRow } from "@/lib/leads";

export interface Card {
  /** Telegram's rich message (Bot API 10.1): a heading, a table, a button inside. */
  html: string;
  /** The same as an ordinary message, for where a rich one is not accepted. */
  text: string;
  /** Under the ordinary message; the rich one has it inside. */
  button: { text: string; url: string };
}

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const time = (d: Date) => new Date(d).toLocaleString("ru-RU", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** Surname and name of the one who has the lead now, as chosen in Bitrix24: the manager it was given to, and until then the head of sales. */
export function responsibleNow(lead: LeadRow, s: BitrixSettings): string | null {
  const first = responsibleFor(lead, s);
  return (lead.crm_person !== first?.id && lead.crm_name) || first?.name || lead.crm_name || null;
}

/** «+90 554 ••• 23-23»: enough to recognise the client, not to call. At least three digits are always hidden. */
export function maskPhone(phone: string): string {
  const p = parsePhoneNumberFromString(phone.includes("+") ? phone : `+${phone.replace(/\D/g, "")}`);
  const digits = p?.nationalNumber ?? phone.replace(/\D/g, "");
  const start = digits.slice(0, Math.min(3, Math.max(0, digits.length - 7)));
  const end = digits.length > 6 ? digits.slice(-4) : digits.slice(-2);
  return [p && `+${p.countryCallingCode}`, start, "•••", end.length === 4 ? `${end.slice(0, 2)}-${end.slice(2)}` : end].filter(Boolean).join(" ");
}

/** The first line of the message: the site the lead came from, which also tells the language to answer in. */
export function leadSubject(id: number, lead: { lang?: string | null; page?: string | null }): string {
  const known = (v?: string) => LANGS.find((l) => l === v);
  const lang = known(langOfPath(lead.page ?? "")) ?? known(lead.lang?.slice(0, 2)) ?? "ru";
  return `Новая заявка №${id} с ${hostOf(baseFor(lang))}${lang === "ru" || splitDomains() ? "" : `/${lang}`}`;
}

export function leadCard(lead: LeadRow, s: BitrixSettings): Card {
  const digits = lead.phone.replace(/\D/g, "");
  const page = lead.page?.startsWith("/") ? encodeURI(absUrl(lead.page)) : null;
  const deal = lead.crm_state === "sent" && s.portal ? `https://${s.portal}/crm/deal/details/${lead.crm_deal}/` : null;
  const link = (url: string, text: string) => `<a href="${esc(url)}">${esc(text)}</a>`;

  const who = responsibleNow(lead, s);
  // [name, as plain text, as markup where it differs]
  type Row = [string, string | null | undefined, (string | null)?];
  const filled = (rows: Row[]) => rows.filter((r) => r[1]);
  // Long texts stand above the table and the names in it are short: a phone cuts off a table wider than the message.
  const about = filled([
    ["Что нужно", lead.context],
    ["Сообщение", lead.message],
    ["Страница", page, page && link(page, lead.page!.length > 60 ? `${lead.page!.slice(0, 59)}…` : lead.page!)],
  ]);
  const rows = filled([
    ["Имя", lead.name],
    ["Телефон", maskPhone(lead.phone)],
    ["Источник", sourceLine(lead.source)],
    ["Время", time(lead.created_at)],
    ["Отвечает", who, who && `<b>${esc(who)}</b>`],
    ["Битрикс24", deal, deal && link(deal, `Сделка ${lead.crm_deal}`)],
  ]);

  const button = { text: "Написать в WhatsApp", url: `https://wa.me/${digits}` };
  const title = leadSubject(lead.id, lead);

  return {
    html: [
      `<h3>${esc(title)}</h3>`,
      ...about.map(([k, v, html]) => `<p><b>${esc(k)}:</b> ${html ?? esc(v!)}</p>`),
      `<table bordered striped compact>${rows.map(([k, v, html]) => `<tr><td>${esc(k)}</td><td>${html ?? esc(v!)}</td></tr>`).join("")}</table>`,
      `<tg-button-row align="center"><tg-button type="url" style="success" url="${button.url}">${button.text}</tg-button></tg-button-row>`,
    ].join("\n"),
    text: [title, "", ...[...about, ...rows].map(([k, v]) => `${k}: ${v}`)].join("\n"),
    button,
  };
}

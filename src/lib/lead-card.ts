// A lead's card in the managers' Telegram chat: what the client wants, who is responsible, and a button to write to the
// client. The status is kept in the admin and in Bitrix24 only. The card is edited in place when the lead gets a manager.
import { directionOf, responsibleFor, type BitrixSettings, type Person } from "@/lib/bitrix/types";
import { absUrl, baseFor, hostOf, langOfPath, splitDomains } from "@/lib/domains";
import { LANGS } from "@/lib/langs";
import { sourceLine } from "@/lib/lead-source";
import { headOf } from "@/lib/offices";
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

/** «РОП Алании · Имя», or the transfer's person: who a new lead is meant for. */
export function whoGets(lead: Pick<LeadRow, "office" | "context" | "page">, person: Person | null): string {
  const role = directionOf(lead) === "transfer" ? "" : lead.office ? headOf(lead.office) : "";
  return [role, person?.name].filter(Boolean).join(" · ") || "не назначен";
}

/** Who has the lead now: the manager it was given to in Bitrix24, and until then the one who gives it out. */
export function responsibleNow(lead: LeadRow, s: BitrixSettings): string {
  const first = responsibleFor(lead, s);
  return lead.crm_name && lead.crm_person !== first?.id ? lead.crm_name : whoGets(lead, first);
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
    ["Телефон", lead.phone, link(`tel:+${digits}`, lead.phone)],
    ["Источник", sourceLine(lead.source)],
    ["Время", time(lead.created_at)],
    ["Отвечает", responsibleNow(lead, s), `<b>${esc(responsibleNow(lead, s))}</b>`],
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

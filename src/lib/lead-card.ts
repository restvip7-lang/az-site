// A lead's card in the managers' Telegram chat: what the client wants, who is responsible, how far it has got, and a
// button to write to the client. It only informs: the status is changed in the admin or in Bitrix24, where it is clear
// who may do it, and the same card is edited in place.
import { directionOf, responsibleFor, type BitrixSettings, type Person } from "@/lib/bitrix/types";
import { absUrl } from "@/lib/domains";
import { statusLabel, type LeadStatus } from "@/lib/lead-status";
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

const FLOW: LeadStatus[] = ["new", "in_work", "showing", "deal"];

export function leadCard(lead: LeadRow, s: BitrixSettings): Card {
  const digits = lead.phone.replace(/\D/g, "");
  const lang = lead.page?.match(/^\/(ru|en)(?:\/|$)/)?.[1] ?? lead.lang?.slice(0, 2);
  const page = lead.page?.startsWith("/") ? encodeURI(absUrl(lead.page)) : null;
  const deal = lead.crm_state === "sent" && s.portal ? `https://${s.portal}/crm/deal/details/${lead.crm_deal}/` : null;
  const link = (url: string, text: string) => `<a href="${esc(url)}">${esc(text)}</a>`;
  const by = lead.status_by && lead.status_at && lead.status !== "new" ? `${lead.status_by}, ${time(lead.status_at)}` : null;

  // [name, as plain text, as markup where it differs]
  const rows = ([
    ["Имя", lead.name],
    ["Телефон", lead.phone, link(`tel:+${digits}`, lead.phone)],
    ["Что нужно", lead.context],
    ["Сообщение", lead.message],
    ["Страница", page, page && link(page, lead.page!.length > 60 ? `${lead.page!.slice(0, 59)}…` : lead.page!)],
    ["Язык сайта", lang === "en" ? "английский" : lang === "ru" ? "русский" : null],
    ["Источник", sourceLine(lead.source)],
    ["Время", time(lead.created_at)],
    ["Ответственный", responsibleNow(lead, s), `<b>${esc(responsibleNow(lead, s))}</b>`],
    [statusLabel(lead.status), by],
    ["Битрикс24", deal, deal && link(deal, `Сделка ${lead.crm_deal}`)],
  ] as [string, string | null | undefined, (string | null)?][]).filter((r) => r[1]);

  const button = { text: "Написать в WhatsApp", url: `https://wa.me/${digits}` };
  const title = `Заявка №${lead.id} · ${statusLabel(lead.status)}`;
  const at = FLOW.indexOf(lead.status);
  const steps = FLOW.map((v) => (v === lead.status ? `● ${statusLabel(v)}` : statusLabel(v)));
  const flow = (mark: (v: string) => string) => (at < 0 ? mark(`● ${statusLabel(lead.status)}`) : steps.map((v, i) => (i === at ? mark(v) : v)).join(" → "));

  return {
    html: [
      `<h3>${esc(title)}</h3>`,
      `<table bordered striped compact>${rows.map(([k, v, html]) => `<tr><td>${esc(k)}</td><td>${html ?? esc(v!)}</td></tr>`).join("")}</table>`,
      `<tg-button-row align="center"><tg-button type="url" style="success" url="${button.url}">${button.text}</tg-button></tg-button-row>`,
      `<p>${flow((v) => `<b>${v}</b>`)}</p>`,
    ].join("\n"),
    text: [title, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", flow((v) => v)].join("\n"),
    button,
  };
}

// A lead's card in the managers' Telegram chat: what the client wants, who is responsible, how far it has got, and
// the buttons that move it on. The same card is edited in place as the lead changes.
import { directionOf, responsibleFor, type BitrixSettings, type Person } from "@/lib/bitrix/types";
import { absUrl } from "@/lib/domains";
import { statusLabel, type LeadStatus } from "@/lib/lead-status";
import { sourceLine } from "@/lib/lead-source";
import { headOf } from "@/lib/offices";
import type { LeadRow } from "@/lib/leads";

export interface Button { text: string; style?: "danger" | "success" | "primary"; callback_data?: string; url?: string }
export interface Card {
  /** Telegram's rich message (Bot API 10.1): a heading, a table, a button inside. */
  html: string;
  /** The same as an ordinary message, for where a rich one is not accepted. */
  text: string;
  buttons: Button[][];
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
const BUTTON: Partial<Record<LeadStatus, Omit<Button, "callback_data">>> = {
  in_work: { text: "Взять в работу", style: "primary" },
  showing: { text: "Показ назначен" },
  deal: { text: "Сделка", style: "success" },
  refused: { text: "Отказ", style: "danger" },
};
/** Statuses offered from each one; a closed lead can only be taken back. */
const NEXT: Record<LeadStatus, LeadStatus[][]> = {
  new: [["in_work", "showing"], ["deal", "refused"]],
  in_work: [["showing"], ["deal", "refused"]],
  showing: [["deal", "refused"]],
  deal: [["in_work"]],
  refused: [["in_work"]],
  done: [["in_work"]],
  spam: [],
};

export const pressed = (data: unknown): { id: number; status: LeadStatus } | null => {
  const m = typeof data === "string" ? data.match(/^lead:(\d{1,9}):(in_work|showing|deal|refused)$/) : null;
  return m ? { id: Number(m[1]), status: m[2] as LeadStatus } : null;
};

export function leadCard(lead: LeadRow, o: { settings: BitrixSettings; adminUrl: string; buttons: boolean }): Card {
  const digits = lead.phone.replace(/\D/g, "");
  const lang = lead.page?.match(/^\/(ru|en)(?:\/|$)/)?.[1] ?? lead.lang?.slice(0, 2);
  const page = lead.page?.startsWith("/") ? encodeURI(absUrl(lead.page)) : null;
  const deal = lead.crm_state === "sent" && o.settings.portal ? `https://${o.settings.portal}/crm/deal/details/${lead.crm_deal}/` : null;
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
    ["Ответственный", responsibleNow(lead, o.settings), `<b>${esc(responsibleNow(lead, o.settings))}</b>`],
    ["В работе у", lead.taken_by],
    [statusLabel(lead.status), lead.status === "in_work" && lead.status_by === lead.taken_by ? null : by],
    ["Битрикс24", deal, deal && link(deal, `Сделка ${lead.crm_deal}`)],
  ] as [string, string | null | undefined, (string | null)?][]).filter((r) => r[1]);

  const title = `Заявка №${lead.id} · ${statusLabel(lead.status)}`;
  const at = FLOW.indexOf(lead.status);
  const steps = FLOW.map((s) => (s === lead.status ? `● ${statusLabel(s)}` : statusLabel(s)));
  const flow = (mark: (v: string) => string) => (at < 0 ? mark(`● ${statusLabel(lead.status)}`) : steps.map((v, i) => (i === at ? mark(v) : v)).join(" → "));

  return {
    html: [
      `<h3>${esc(title)}</h3>`,
      `<table bordered striped compact>${rows.map(([k, v, html]) => `<tr><td>${esc(k)}</td><td>${html ?? esc(v!)}</td></tr>`).join("")}</table>`,
      `<tg-button-row align="center"><tg-button type="url" style="success" url="https://wa.me/${digits}">Написать в WhatsApp</tg-button></tg-button-row>`,
      `<p>${flow((v) => `<b>${v}</b>`)}</p>`,
    ].join("\n"),
    text: [title, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", flow((v) => v)].join("\n"),
    buttons: [
      ...(o.buttons ? NEXT[lead.status].map((row) => row.map((s) => ({ ...BUTTON[s]!, ...(at < 0 || lead.status === "deal" ? { text: "Вернуть в работу" } : {}), callback_data: `lead:${lead.id}:${s}` }))) : []),
      [{ text: "Все заявки", url: o.adminUrl }],
    ],
  };
}

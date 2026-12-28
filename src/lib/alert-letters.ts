// Letters of the subscription to new objects. Tables and inline styles: mail programs know little else.
import { CONTACTS } from "./contacts";
import type { Property } from "./api";
import { formatPrice, num, plural } from "./format";
import { cityName, districtName } from "./geo";
import { isEn, tr } from "./lang";
import { cardPath, objectName } from "./paths";
import { absUrl } from "./domains";

export interface Letter { subject: string; html: string }

const INK = "#163457", BLUE = "#2e5a90", GREY = "#5b6b80", SAND = "#edf4fc", LINE = "#dbe5f1";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Letters are a source of their own in the leads and in the counters. */
export const utm = (path: string) => `${absUrl(path)}${path.includes("?") ? "&" : "?"}utm_source=alerts&utm_medium=email`;
const button = (href: string, text: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td style="background:${BLUE};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-weight:bold;font-size:16px;color:#ffffff;text-decoration:none">${esc(text)}</a></td></tr></table>`;

function page(preview: string, body: string, foot: string) {
  return `<!doctype html><html lang="${isEn() ? "en" : "ru"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${SAND}"><div style="display:none;max-height:0;overflow:hidden">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SAND}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:Arial,Helvetica,sans-serif;color:${INK}">
<tr><td style="padding:0 8px 18px"><a href="${esc(utm(isEn() ? "/en/" : "/ru/"))}"><img src="${absUrl("/ru/").replace(/\/ru\/$/, "")}/img/mail-logo.png" width="118" height="30" alt="AZPO Estate" style="display:block;border:0"></a></td></tr>
<tr><td style="background:#ffffff;border-radius:24px;padding:28px 24px;font-size:16px;line-height:1.5">${body}</td></tr>
<tr><td style="padding:20px 8px;font-size:13px;line-height:1.6;color:${GREY}">${foot}<br><br>AZPO Estate, ${tr("Алания и Анталия", "Alanya and Antalya")}<br><a href="${CONTACTS.phoneHref}" style="color:${GREY}">${CONTACTS.phone}</a> &middot; <a href="${CONTACTS.whatsapp}" style="color:${GREY}">WhatsApp</a> &middot; <a href="mailto:${CONTACTS.email}" style="color:${GREY}">${CONTACTS.email}</a></td></tr>
</table></td></tr></table></body></html>`;
}

const h1 = (s: string) => `<h1 style="margin:0;font-size:24px;line-height:1.25;color:${INK}">${esc(s)}</h1>`;
const p = (s: string) => `<p style="margin:14px 0 0">${s}</p>`;

/** Asks the owner of the mailbox to confirm: without it nothing more is sent. */
export function confirmLetter(what: string, manage: string, active: boolean): Letter {
  if (active) {
    return {
      subject: tr("Вы уже подписаны на новые объекты", "You are already subscribed to new properties"),
      html: page(what, `${h1(tr("Вы уже подписаны", "You are already subscribed"))}${p(tr("Мы пишем вам, когда на сайте появляется новый объект по запросу:", "We write to you when a new property for this search appears on the site:"))}${p(`<b>${esc(what)}</b>`)}${button(manage, tr("Мои подписки", "My subscriptions"))}`,
        tr("Письмо пришло, потому что этот адрес указали в форме подписки на нашем сайте.", "You received this letter because this address was entered in the subscription form on our site.")),
    };
  }
  return {
    subject: tr("Подтвердите подписку на новые объекты", "Confirm your subscription to new properties"),
    html: page(what, `${h1(tr("Остался один шаг", "One step left"))}${p(tr("Подтвердите, что хотите получать новые объекты по запросу:", "Confirm that you want to receive new properties for this search:"))}${p(`<b>${esc(what)}</b>`)}${button(manage, tr("Подтвердить подписку", "Confirm the subscription"))}${p(`<span style="font-size:14px;color:${GREY}">${tr("Пишем, только когда появляется подходящий объект, и не чаще раза в день.", "We write only when a suitable property appears, once a day at most.")}</span>`)}`,
      tr("Если вы не подписывались, просто удалите письмо: больше мы не напишем.", "If you did not subscribe, just delete this letter: we will not write again.")),
  };
}

const MAX = 6;

/** New objects for one subscription. */
export function newsLetter(items: Property[], what: string, all: string, manage: string): Letter {
  const n = items.length;
  const count = tr(`${n} ${plural(n, ["новый объект", "новых объекта", "новых объектов"])}`, `${n} new ${n === 1 ? "property" : "properties"}`);
  const cards = items.slice(0, MAX).map((o) => {
    const href = esc(utm(cardPath(o)));
    const photo = o.images[0] ? `<a href="${href}"><img src="${esc(`${absUrl("/ru/").replace(/\/ru\/$/, "")}/api/img/?u=${encodeURIComponent(o.images[0])}&w=640&q=75&f=jpg`)}" width="552" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:16px"></a>` : "";
    const facts = [o.bathrooms ? tr(`санузлов: ${o.bathrooms}`, `bathrooms: ${o.bathrooms}`) : null, o.seaM ? tr(`до моря ${o.seaM >= 1000 ? `${num(o.seaM / 1000)} км` : `${o.seaM} м`}`, `${o.seaM >= 1000 ? `${num(o.seaM / 1000)} km` : `${o.seaM} m`} to the sea`) : null, o.year ? tr(`${o.year} год`, String(o.year)) : null].filter(Boolean).join(" &middot; ");
    const where = [o.districtSlug && districtName(o.districtSlug, o.district), cityName(o.city)].filter(Boolean).join(", ");
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid ${LINE}"><tr><td style="padding-top:24px">${photo}
<p style="margin:14px 0 0;font-size:22px;font-weight:bold;color:${BLUE}">${o.priceMax ? tr("от ", "from ") : ""}${formatPrice(o.price, o.currency)}</p>
<p style="margin:4px 0 0;font-size:17px;font-weight:bold"><a href="${href}" style="color:${INK};text-decoration:none">${esc(objectName(o, { where: false }))}</a></p>
<p style="margin:4px 0 0;font-size:14px;color:${GREY}">${esc(where)}${facts ? ` &middot; ${facts}` : ""}<br>ID ${o.id}</p></td></tr></table>`;
  }).join("");
  return {
    subject: `${count}: ${what}`,
    html: page(items.slice(0, 3).map((o) => `${objectName(o, { where: false })}, ${formatPrice(o.price, o.currency)}`).join("; "),
      `${h1(count)}${p(`${tr("По вашему запросу:", "For your search:")} <b>${esc(what)}</b>`)}${cards}${button(all, n > MAX ? tr(`Ещё ${n - MAX} и все подходящие`, `${n - MAX} more and all that match`) : tr("Все объекты по запросу", "All properties for this search"))}`,
      `${tr("Вы подписались на новые объекты на сайте AZPO Estate.", "You subscribed to new properties on the AZPO Estate site.")} <a href="${esc(manage)}" style="color:${GREY}">${tr("Отписаться или изменить", "Unsubscribe or change")}</a>`),
  };
}

// Letters of the subscription to new objects. Tables and inline styles: mail programs know little else.
import { CONTACTS, lineOf } from "./contacts";
import type { Property } from "./api";
import { formatPrice, num, plural } from "./format";
import { cityName, districtName } from "./geo";
import { comma, tr, curLang, dirOf } from "./lang";
import { cardPath, objectName } from "./paths";
import { R } from "./routes";
import { absUrl } from "./domains";
import type { BotMessage } from "./notify/telegram";

export interface Letter { subject: string; html: string }

export const INK = "#163457", BLUE = "#2e5a90", GREY = "#5b6b80", SAND = "#edf4fc", LINE = "#dbe5f1";
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Letters are a source of their own in the leads and in the counters. */
export const utm = (path: string, medium: "email" | "telegram" = "email") => `${absUrl(path)}${path.includes("?") ? "&" : "?"}utm_source=alerts&utm_medium=${medium}`;
export const button = (href: string, text: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td style="background:${BLUE};border-radius:999px"><a href="${esc(href)}" style="display:inline-block;padding:14px 28px;font-weight:bold;font-size:16px;color:#ffffff;text-decoration:none">${esc(text)}</a></td></tr></table>`;

function page(preview: string, body: string, foot: string) {
  return `<!doctype html><html lang="${curLang()}" dir="${dirOf(curLang())}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${SAND}"><div style="display:none;max-height:0;overflow:hidden">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SAND}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:Arial,Helvetica,sans-serif;color:${INK}">
<tr><td style="padding:0 8px 18px"><a href="${esc(utm(`/${curLang()}/`))}"><img src="${absUrl("/ru/").replace(/\/ru\/$/, "")}/img/mail-logo.png" width="118" height="30" alt="AZPO Estate" style="display:block;border:0"></a></td></tr>
<tr><td style="background:#ffffff;border-radius:24px;padding:28px 24px;font-size:16px;line-height:1.5">${body}</td></tr>
<tr><td style="padding:20px 8px;font-size:13px;line-height:1.6;color:${GREY}">${foot}<br><br>AZPO Estate, ${tr("Алания и Анталия", "Alanya and Antalya")}<br><a href="${lineOf(curLang()).phoneHref}" style="color:${GREY}">${lineOf(curLang()).phone}</a> &middot; <a href="${lineOf(curLang()).whatsapp}" style="color:${GREY}">WhatsApp</a> &middot; <a href="mailto:${CONTACTS.email}" style="color:${GREY}">${CONTACTS.email}</a></td></tr>
</table></td></tr></table></body></html>`;
}

export const h1 = (s: string) => `<h1 style="margin:0;font-size:24px;line-height:1.25;color:${INK}">${esc(s)}</h1>`;
export const p = (s: string) => `<p style="margin:14px 0 0">${s}</p>`;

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
const newCount = (n: number) => tr(`${n} ${plural(n, ["новый объект", "новых объекта", "новых объектов"])}`, `${n} new ${n === 1 ? "property" : "properties"}`, { fa: `${n} ملک جدید`, de: `${n} neue ${n === 1 ? "Immobilie" : "Immobilien"}` });
const placeOf = (o: Property) => [o.districtSlug && districtName(o.districtSlug, o.district), cityName(o.city)].filter(Boolean).join(comma(curLang()));
const toSea = (m: number) => { const far = m >= 1000 ? `${num(m / 1000)} ${tr("км", "km")}` : `${m} ${tr("м", "m")}`; return tr(`до моря ${far}`, `${far} to the sea`, { fa: `${far} تا دریا`, de: `${far} zum Meer` }); };
const priceOf = (o: Property) => `${o.priceMax ? tr("от ", "from ") : ""}${formatPrice(o.price, o.currency)}`;

/** New objects for one subscription. */
export function newsLetter(items: Property[], what: string, all: string, manage: string): Letter {
  const n = items.length;
  const count = newCount(n);
  const cards = items.slice(0, MAX).map((o) => {
    const href = esc(utm(cardPath(o)));
    const photo = o.images[0] ? `<a href="${href}"><img src="${esc(`${absUrl("/ru/").replace(/\/ru\/$/, "")}/api/img/?u=${encodeURIComponent(o.images[0])}&w=640&q=75&f=jpg`)}" width="552" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:16px"></a>` : "";
    const facts = [o.bathrooms ? tr(`санузлов: ${o.bathrooms}`, `bathrooms: ${o.bathrooms}`, { fa: `سرویس بهداشتی: ${o.bathrooms}`, de: `Badezimmer: ${o.bathrooms}` }) : null, o.seaM ? toSea(o.seaM) : null, o.year ? tr(`${o.year} год`, String(o.year)) : null].filter(Boolean).join(" &middot; ");
    const where = placeOf(o);
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid ${LINE}"><tr><td style="padding-top:24px">${photo}
<p style="margin:14px 0 0;font-size:22px;font-weight:bold;color:${BLUE}">${priceOf(o)}</p>
<p style="margin:4px 0 0;font-size:17px;font-weight:bold"><a href="${href}" style="color:${INK};text-decoration:none">${esc(objectName(o, { where: false }))}</a></p>
<p style="margin:4px 0 0;font-size:14px;color:${GREY}">${esc(where)}${facts ? ` &middot; ${facts}` : ""}<br>ID ${o.id}</p></td></tr></table>`;
  }).join("");
  return {
    subject: `${count}: ${what}`,
    html: page(items.slice(0, 3).map((o) => `${objectName(o, { where: false })}${comma(curLang())}${formatPrice(o.price, o.currency)}`).join("; "),
      `${h1(count)}${p(`${tr("По вашему запросу:", "For your search:")} <b>${esc(what)}</b>`)}${cards}${button(all, n > MAX ? tr(`Ещё ${n - MAX} и все подходящие`, `${n - MAX} more and all that match`, { fa: `${n - MAX} ملک دیگر و همهٔ موارد مناسب`, de: `${n - MAX} weitere und alle passenden` }) : tr("Все объекты по запросу", "All properties for this search"))}`,
      `${tr("Вы подписались на новые объекты на сайте AZPO Estate.", "You subscribed to new properties on the AZPO Estate site.")} <a href="${esc(manage)}" style="color:${GREY}">${tr("Отписаться или изменить", "Unsubscribe or change")}</a>`),
  };
}

/* The same news in Telegram: the picture is the link preview of the first object. */

/** New objects for one subscription, as a message of the clients' bot. */
export function newsMessage(items: Property[], what: string, all: string, manage: string): BotMessage {
  const n = items.length;
  const list = items.slice(0, MAX).map((o) => [
    `<b>${esc(priceOf(o))}</b> · <a href="${esc(utm(cardPath(o), "telegram"))}">${esc(objectName(o, { where: false }))}</a>`,
    esc([placeOf(o), o.seaM ? toSea(o.seaM) : null, `ID ${o.id}`].filter(Boolean).join(" · ")),
  ].join("\n"));
  return {
    html: [`<b>${newCount(n)}</b>\n${esc(what)}`, ...list].join("\n\n"),
    buttons: [[n > MAX ? tr(`Ещё ${n - MAX} и все подходящие`, `${n - MAX} more and all that match`, { fa: `${n - MAX} ملک دیگر و همهٔ املاک مناسب`, de: `${n - MAX} weitere und alle passenden` }) : tr("Все объекты по запросу", "All properties for this search"), all], [tr("Отписаться или изменить", "Unsubscribe or change"), manage]],
    preview: absUrl(cardPath(items[0])),
  };
}

/** The bot's answer to «Старт» from the site. */
export const startedMessage = (what: string, total: number, all: string, manage: string): BotMessage => ({
  html: `<b>${tr("Готово, вы подписаны", "Done, you are subscribed")}</b>\n${esc(what)}\n\n${tr("Когда появится новый объект, пришлю его сюда. Не чаще одного сообщения в день.", "When a new property appears, I will send it here. One message a day at most.")}`,
  buttons: [...(total ? [[tr(`Смотреть сейчас: ${total}`, `See them now: ${total}`, { fa: `مشاهدهٔ املاک مناسب: ${total}`, de: `Jetzt ansehen: ${total}` }), all] as [string, string]] : []), [tr("Мои подписки", "My subscriptions"), manage]],
});

/** The bot's answer to anything else. */
export const helpMessage = (subscribed: string | null): BotMessage => ({
  html: tr("Здесь приходят новые объекты по вашей подписке на сайте AZPO Estate. На вопросы отвечает специалист: напишите ему в WhatsApp или Telegram.\n\nОтписаться от всего: /stop", "New properties for your subscription on the AZPO Estate site arrive here. A specialist answers questions: write on WhatsApp or Telegram.\n\nTo unsubscribe from everything: /stop"),
  buttons: [subscribed ? [tr("Мои подписки", "My subscriptions"), subscribed] : [tr("Выбрать, что искать", "Choose what to look for"), utm(R.alerts, "telegram")], [tr("Написать специалисту", "Write to a specialist"), lineOf(curLang()).whatsapp]],
});
export const stoppedMessage = (): BotMessage => ({
  html: tr("Вы отписаны, сообщений больше не будет. Подписаться снова можно на сайте.", "You are unsubscribed, there will be no more messages. You can subscribe again on the site."),
  buttons: [[tr("Подписаться снова", "Subscribe again"), utm(R.alerts, "telegram")]],
});

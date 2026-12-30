// Letters of «Забыли пароль?», in the language the staff member uses the admin in.
import { button, esc, h1, p, GREY, INK, SAND, type Letter } from "@/lib/alert-letters";
import { ruUrl } from "@/lib/domains";
import { LOCALE, translator, type Lang } from "./i18n";
import { RESET_MINUTES } from "./reset-token";

const page = (lang: Lang, body: string, foot: string) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${SAND}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${SAND}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:Arial,Helvetica,sans-serif;color:${INK}">
<tr><td style="padding:0 8px 18px"><img src="${ruUrl()}/img/mail-logo.png" width="118" height="30" alt="AZPO Estate" style="display:block;border:0"></td></tr>
<tr><td style="background:#ffffff;border-radius:24px;padding:28px 24px;font-size:16px;line-height:1.5">${body}</td></tr>
<tr><td style="padding:20px 8px;font-size:13px;line-height:1.6;color:${GREY}">${esc(foot)}</td></tr>
</table></td></tr></table></body></html>`;

const small = (s: string) => p(`<span style="font-size:14px;color:${GREY}">${esc(s)}</span>`);
const firstName = (name: string) => name.trim().split(/\s+/)[0];

/** The link that sets a new password. */
export function resetLetter(lang: Lang, name: string, link: string): Letter {
  const t = translator(lang);
  return {
    subject: t("Новый пароль для админки AZPO"),
    html: page(lang,
      `${h1(t("Новый пароль"))}${p(esc(t("Здравствуйте, {0}. Для вашего входа в админку сайта AZPO запросили новый пароль.", [firstName(name)])))}${button(link, t("Задать новый пароль"))}${small(t("Ссылка работает {0} минут и один раз. После пароля, как обычно, понадобится код из приложения или ключ входа.", [RESET_MINUTES]))}`,
      t("Если это были не вы, ничего не делайте: пароль остаётся прежним.")),
  };
}

/** An account without a second step: a link in a letter would be enough to get in, so there is none. */
export function askOwnerLetter(lang: Lang, name: string): Letter {
  const t = translator(lang);
  return {
    subject: t("Вход в админку AZPO"),
    html: page(lang,
      `${h1(t("Попросите ссылку у владельца админки"))}${p(esc(t("Здравствуйте, {0}. Для вашего входа в админку сайта AZPO запросили новый пароль.", [firstName(name)])))}${p(esc(t("По почте его задать нельзя: у вас ещё не настроен второй шаг входа. Напишите владельцу админки, он пришлёт ссылку для входа.")))}`,
      t("Если это были не вы, ничего не делайте: пароль остаётся прежним.")),
  };
}

export function changedLetter(lang: Lang, name: string, at = new Date()): Letter {
  const t = translator(lang);
  const when = at.toLocaleString(LOCALE[lang], { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });
  return {
    subject: t("Пароль от админки AZPO изменён"),
    html: page(lang,
      `${h1(t("Пароль изменён"))}${p(esc(t("Здравствуйте, {0}. Пароль для входа в админку сайта AZPO изменён: {1}, время Стамбула. Все прежние входы завершены.", [firstName(name), when])))}`,
      t("Если это были не вы, сразу напишите владельцу админки: он закроет доступ.")),
  };
}

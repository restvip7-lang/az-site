import type { Metadata } from "next";
import { CONTACTS } from "@/lib/contacts";
import { gaId } from "@/lib/ga";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { PRIVACY_FA } from "@/lib/fa/privacy";
import { PRIVACY_DE } from "@/lib/de/privacy";
import { curLang, setLang, tr } from "@/lib/lang";
import { Breadcrumbs } from "@/components/catalog-blocks";
import MetrikaSwitch from "@/components/MetrikaSwitch";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: tr("Политика конфиденциальности", "Privacy policy"),
    description: tr("Какие персональные данные собирает сайт AZPO Estate, зачем, сколько хранит и как отозвать согласие.", "What personal data the AZPO Estate website collects, why, how long it is kept and how to withdraw consent."),
    alternates: alternates(R.privacy),
  };
}

// Template text in plain words. It is a DRAFT: the company's lawyer must check it against 152-FZ (Russia),
// KVKK (Türkiye) and GDPR and fill in the legal entity before launch (the note at the bottom says so).
// Google Analytics works only on azpo.com, so only the English text names it.
const GA = Boolean(gaId("en"));

const SECTIONS: [string, string[]][] = [
  ["1. Кто обрабатывает данные", [
    "Оператор персональных данных — компания AZPO Estate (Турция), офисы в Алании и Анталии. Полное наименование юридического лица и регистрационные данные будут указаны здесь.",
    `По вопросам обработки данных пишите на ${CONTACTS.email}.`,
  ]],
  ["2. Какие данные мы получаем", [
    "Из форм на сайте: имя, номер телефона, текст сообщения и объект или услуга, о которых вы спрашиваете.",
    "Из формы на странице «Вакансии»: имя, телефон, почта, текст о себе и файл резюме.",
    "Из подписки на новые объекты: почта или номер вашего чата в Telegram, язык и условия поиска, а как подтверждение вашего согласия ещё дата подписки и обезличенный хеш IP-адреса.",
    "Технические данные: адрес страницы, с которой отправлена заявка, и обезличенный хеш IP-адреса для защиты от спама (сам IP-адрес не хранится).",
    "Откуда вы пришли на сайт: рекламные метки (UTM), номер клика по рекламе, адрес сайта, с которого был переход. Эти сведения сохраняются вместе с заявкой, чтобы понимать, какая реклама работает.",
    "Яндекс Метрика включается у всех посетителей сразу, об этом предупреждает окно о cookie. Она использует cookie и получает: какие страницы вы открыли, откуда пришли, клики и отправку форм, IP-адрес, сведения об устройстве и браузере, номер посетителя в счётчике (он тоже сохраняется с заявкой).",
    `Только если вы нажали «Принять» в окне о cookie: запись сеанса в Яндекс Метрике (Вебвизор) и пиксель VK Рекламы.`,
    "Избранное хранится в вашем браузере и к нам не передаётся. Онлайн-чат Jivo: если вы в нём пишете, переписка хранится в Jivo.",
  ]],
  ["3. Зачем", [
    "Чтобы связаться с вами по заявке, подобрать недвижимость и сопровождать сделку.",
    "Чтобы рассмотреть отклик на вакансию и пригласить на собеседование.",
    "Чтобы присылать новые объекты по вашему запросу на почту или в Telegram, если вы подписались и подтвердили подписку: ссылкой из письма или кнопкой «Старт» в боте.",
    "Чтобы улучшать сайт и понимать, какие страницы полезны и какая реклама работает.",
    "Мы не продаём данные и не используем их для рассылок без отдельного согласия.",
  ]],
  ["4. Основание", [
    "Ваше согласие, которое вы даёте, отправляя форму с отмеченным согласием или нажимая «Принять» в окне о cookie, а также подготовка и исполнение договора по вашему запросу.",
    "Для Яндекс Метрики без записи сеанса: наш законный интерес считать посещения и улучшать сайт. Отказаться от неё можно в любой момент, как это сделать, написано в разделе 7.",
  ]],
  ["5. Кому передаём", [
    "Сотрудникам AZPO Estate, которые ведут вашу заявку.",
    `Подрядчикам, которые технически обслуживают сайт: хостинг и база данных, почтовый сервис Microsoft 365, Telegram, если вы выбрали его для подписки, мессенджер для уведомлений менеджеров, CRM-система Битрикс24, где ведётся ваша заявка, онлайн-чат Jivo, а также Яндекс (Метрика), VK (Реклама): всё, кроме Метрики, только при согласии. Карту на странице объекта показывают Яндекс Карты: она открывается, если вы нажали «Принять» в окне о cookie или «Показать на карте», и тогда Яндекс получает ваш IP-адрес и сведения о браузере. Данные могут храниться на серверах за пределами страны вашего проживания.`,
    "Государственным органам — только когда этого требует закон.",
  ]],
  ["6. Сколько храним", [
    "Заявки — до 3 лет после последнего общения, затем удаляем или обезличиваем.",
    "Отклики на вакансии и резюме: 12 месяцев со дня отправки, затем они удаляются с сайта автоматически.",
    "Подписку на новые объекты: пока вы не отпишетесь и ещё 12 месяцев после этого, как подтверждение согласия. Неподтверждённая удаляется через 7 дней.",
    `Данные Яндекс Метрики и VK Рекламы — по правилам этих сервисов, не дольше срока, указанного в настройках счётчиков. Сведения о том, откуда вы пришли, хранятся вместе с заявкой.`,
  ]],
  ["7. Ваши права", [
    "Вы можете узнать, какие данные о вас хранятся, исправить их, попросить удалить или отозвать согласие. Напишите на e-mail выше — ответим в течение 10 рабочих дней.",
    "Отписаться от новых объектов можно по ссылке внизу любого письма или кнопкой под сообщением в Telegram, это сработает сразу.",
    "Согласие на запись сеанса и рекламу VK можно отозвать, очистив данные сайта в браузере: окно о cookie появится снова.",
    "Яндекс Метрику и остальные счётчики можно отключить кнопкой ниже. Она действует в том браузере, в котором вы её нажали.",
  ]],
  ["8. Безопасность", [
    "Сайт работает только по HTTPS, доступ к заявкам есть только у сотрудников с личной учётной записью.",
  ]],
];

const SECTIONS_EN: [string, string[]][] = [
  ["1. Who processes the data", [
    "The personal data controller is AZPO Estate (Turkey), with offices in Alanya and Antalya. The full name of the legal entity and its registration details will be given here.",
    `For questions about data processing, write to ${CONTACTS.email}.`,
  ]],
  ["2. What data we receive", [
    "From the forms on the site: your name, phone number, the text of your message and the property or service you are asking about.",
    "From the form on the Careers page: your name, phone, e-mail, a few words about you and your CV file.",
    "From the subscription to new properties: your e-mail or the number of your Telegram chat, language and search conditions, and, as proof of your consent, the date of the subscription and an anonymised hash of the IP address.",
    "Technical data: the address of the page the request was sent from, and an anonymised hash of the IP address to protect against spam (the IP address itself is not stored).",
    "Where you came from: advertising tags (UTM), the ad click number, and the address of the site that linked to us. These are kept with your request so we know which advertising works.",
    "Yandex Metrica starts for every visitor at once, and the cookie window says so. It uses cookies and receives: the pages you opened, where you came from, clicks and sent forms, the IP address, device and browser details, and your visitor number in the counter (also kept with your request).",
    `Only if you pressed “Accept” in the cookie window: session recording in Yandex Metrica (Webvisor)${GA ? ", Google Analytics" : ""} and the VK Ads pixel.`,
    ...(GA ? ["Google Analytics uses cookies and receives: the pages you opened, where you came from, clicks and sent forms, the IP address, device and browser details, and your visitor number (also kept with your request). We use it to count visits and to measure and personalise our ads on Google. How Google uses this data: business.safety.google/privacy."] : []),
    "Favourites are stored in your browser and not sent to us. The Jivo live chat: if you write in it, the conversation is kept by Jivo.",
  ]],
  ["3. Why", [
    "To contact you about your request, find property and support the deal.",
    "To consider your job application and invite you to an interview.",
    "To send you new properties for your search by e-mail or on Telegram, if you subscribed and confirmed it: with the link in the letter or the “Start” button in the bot.",
    "To improve the site and understand which pages are useful and which advertising works.",
    "We do not sell data and do not use it for mailings without separate consent.",
  ]],
  ["4. Legal basis", [
    "Your consent, which you give by sending a form with the consent box ticked or by pressing “Accept” in the cookie window, and preparing and performing a contract at your request.",
    "For Yandex Metrica without session recording: our legitimate interest in counting visits and improving the site. You can refuse it at any time, section 7 says how.",
  ]],
  ["5. Who we share it with", [
    "AZPO Estate employees who handle your request.",
    `Contractors who run the site technically: hosting and database, the Microsoft 365 mail service, Telegram if you chose it for the subscription, the messenger used to notify managers, the Bitrix24 CRM where your request is handled, the Jivo live chat, and Yandex (Metrica), VK (Ads)${GA ? " and Google (Analytics and advertising)" : ""}: all but Metrica only with consent. The map on a property page comes from Yandex Maps: it opens if you pressed “Accept” in the cookie window or “Show the map”, and Yandex then receives your IP address and browser details. Data may be stored on servers outside your country of residence.`,
    "Government authorities, only when the law requires it.",
  ]],
  ["6. How long we keep it", [
    "Requests: up to 3 years after our last contact, after which we delete or anonymise them.",
    "Job applications and CVs: 12 months from the day they are sent, after which they are deleted from the site automatically.",
    "A subscription to new properties: until you unsubscribe and for 12 months after that, as proof of consent. An unconfirmed one is deleted after 7 days.",
    `Yandex Metrica${GA ? ", Google Analytics" : ""} and VK Ads data: under the rules of these services, no longer than the period set in the counters' settings. Where you came from is kept with your request.`,
  ]],
  ["7. Your rights", [
    "You can find out what data about you is stored, correct it, ask for it to be deleted or withdraw your consent. Write to the e-mail above and we will reply within 10 working days.",
    "You can stop the new properties with the link at the bottom of any letter or the button under a message on Telegram; it works at once.",
    `You can withdraw consent to session recording${GA ? ", Google Analytics" : ""} and VK Ads by clearing the site's data in your browser: the cookie window will appear again.`,
    "You can turn off Yandex Metrica and the other counters with the button below. It works in the browser where you pressed it.",
  ]],
  ["8. Security", [
    "The site works over HTTPS only, and only employees with a personal account have access to requests.",
  ]],
];

export default async function Privacy({ params }: Props) {
  setLang((await params).lang);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Политика конфиденциальности", "Privacy policy"), href: R.privacy }]} />
      <h1 className="mt-6 text-balance text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl">{tr("Политика конфиденциальности", "Privacy policy")}</h1>
      <p className="mt-4 text-pretty text-lg text-slate-600">{tr("Коротко: мы берём только те данные, которые нужны, чтобы ответить на вашу заявку, и не передаём их тем, кому они не нужны для этого.", "In short: we take only the data we need to answer your request, and we don't share it with anyone who doesn't need it for that.")}</p>
      {{ ru: SECTIONS, en: SECTIONS_EN, fa: PRIVACY_FA, de: PRIVACY_DE }[curLang()].map(([title, paras]) => (
        <section key={title} className="mt-10">
          <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
          {paras.map((p) => <p key={p} className="mt-3 text-pretty leading-relaxed text-slate-700">{p}</p>)}
          {title.startsWith("7.") && <MetrikaSwitch />}
        </section>
      ))}
      <p className="mt-12 text-xs text-slate-500">{tr("Редакция от 30 декабря 2026 г.", "Version of 30 December 2026.")}</p>
    </div>
  );
}

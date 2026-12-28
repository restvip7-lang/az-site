import type { Metadata } from "next";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import { Breadcrumbs } from "@/components/catalog-blocks";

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
    "При вашем согласии на cookies — данные Яндекс Метрики, Google Analytics и пикселя VK Рекламы: действия на сайте, запись сеанса (Вебвизор), сведения об устройстве и браузере, номер посетителя в этих счётчиках (он тоже сохраняется с заявкой).",
    "Без согласия счётчики не загружаются. Работают только избранное, которое хранится в вашем браузере и к нам не передаётся, и онлайн-чат Jivo: если вы в нём пишете, переписка хранится в Jivo.",
  ]],
  ["3. Зачем", [
    "Чтобы связаться с вами по заявке, подобрать недвижимость и сопровождать сделку.",
    "Чтобы рассмотреть отклик на вакансию и пригласить на собеседование.",
    "Чтобы присылать новые объекты по вашему запросу на почту или в Telegram, если вы подписались и подтвердили подписку: ссылкой из письма или кнопкой «Старт» в боте.",
    "Чтобы улучшать сайт и понимать, какие страницы полезны.",
    "Мы не продаём данные и не используем их для рассылок без отдельного согласия.",
  ]],
  ["4. Основание", [
    "Ваше согласие, которое вы даёте, отправляя форму с отмеченным согласием или принимая cookies, а также подготовка и исполнение договора по вашему запросу.",
  ]],
  ["5. Кому передаём", [
    "Сотрудникам AZPO Estate, которые ведут вашу заявку.",
    "Подрядчикам, которые технически обслуживают сайт: хостинг и база данных, почтовый сервис Microsoft 365, Telegram, если вы выбрали его для подписки, мессенджер для уведомлений менеджеров, CRM-система Битрикс24, где ведётся ваша заявка, онлайн-чат Jivo, а также Яндекс (Метрика), Google (Analytics) и VK (Реклама), эти три только при согласии. Карту на странице объекта показывают Яндекс Карты: она открывается при согласии на cookies или когда вы сами нажали «Показать на карте», и тогда Яндекс получает ваш IP-адрес и сведения о браузере. Данные могут храниться на серверах за пределами страны вашего проживания.",
    "Государственным органам — только когда этого требует закон.",
  ]],
  ["6. Сколько храним", [
    "Заявки — до 3 лет после последнего общения, затем удаляем или обезличиваем.",
    "Отклики на вакансии и резюме: 12 месяцев со дня отправки, затем они удаляются с сайта автоматически.",
    "Подписку на новые объекты: пока вы не отпишетесь и ещё 12 месяцев после этого, как подтверждение согласия. Неподтверждённая удаляется через 7 дней.",
    "Данные Яндекс Метрики, Google Analytics и VK Рекламы — по правилам Яндекса, Google и VK, не дольше срока, указанного в настройках счётчиков. Сведения о том, откуда вы пришли, хранятся вместе с заявкой.",
  ]],
  ["7. Ваши права", [
    "Вы можете узнать, какие данные о вас хранятся, исправить их, попросить удалить или отозвать согласие. Напишите на e-mail выше — ответим в течение 10 рабочих дней.",
    "Отписаться от новых объектов можно по ссылке внизу любого письма или кнопкой под сообщением в Telegram, это сработает сразу.",
    "Согласие на cookies можно отозвать, очистив данные сайта в браузере: баннер появится снова.",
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
    "If you accept cookies: Yandex Metrica, Google Analytics and VK Ads pixel data, meaning actions on the site, session recording (Webvisor), device and browser details, and your visitor number in these counters (also kept with your request).",
    "Without consent, the counters do not load. Only favourites, stored in your browser and not sent to us, and the Jivo live chat work: if you write in it, the conversation is kept by Jivo.",
  ]],
  ["3. Why", [
    "To contact you about your request, find property and support the deal.",
    "To consider your job application and invite you to an interview.",
    "To send you new properties for your search by e-mail or on Telegram, if you subscribed and confirmed it: with the link in the letter or the “Start” button in the bot.",
    "To improve the site and understand which pages are useful.",
    "We do not sell data and do not use it for mailings without separate consent.",
  ]],
  ["4. Legal basis", [
    "Your consent, which you give by sending a form with the consent box ticked or by accepting cookies, and preparing and performing a contract at your request.",
  ]],
  ["5. Who we share it with", [
    "AZPO Estate employees who handle your request.",
    "Contractors who run the site technically: hosting and database, the Microsoft 365 mail service, Telegram if you chose it for the subscription, the messenger used to notify managers, the Bitrix24 CRM where your request is handled, the Jivo live chat, and Yandex (Metrica), Google (Analytics) and VK (Ads), these three only with consent. The map on a property page comes from Yandex Maps: it opens if you accepted cookies or pressed “Show the map”, and Yandex then receives your IP address and browser details. Data may be stored on servers outside your country of residence.",
    "Government authorities, only when the law requires it.",
  ]],
  ["6. How long we keep it", [
    "Requests: up to 3 years after our last contact, after which we delete or anonymise them.",
    "Job applications and CVs: 12 months from the day they are sent, after which they are deleted from the site automatically.",
    "A subscription to new properties: until you unsubscribe and for 12 months after that, as proof of consent. An unconfirmed one is deleted after 7 days.",
    "Yandex Metrica, Google Analytics and VK Ads data: under Yandex's, Google's and VK's rules, no longer than the period set in the counters' settings. Where you came from is kept with your request.",
  ]],
  ["7. Your rights", [
    "You can find out what data about you is stored, correct it, ask for it to be deleted or withdraw your consent. Write to the e-mail above and we will reply within 10 working days.",
    "You can stop the new properties with the link at the bottom of any letter or the button under a message on Telegram; it works at once.",
    "You can withdraw cookie consent by clearing the site's data in your browser: the banner will appear again.",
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
      {(isEn() ? SECTIONS_EN : SECTIONS).map(([title, paras]) => (
        <section key={title} className="mt-10">
          <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
          {paras.map((p) => <p key={p} className="mt-3 text-pretty leading-relaxed text-slate-700">{p}</p>)}
        </section>
      ))}
      <p className="mt-12 text-xs text-slate-500">{tr("Редакция от 28 декабря 2026 г.", "Version of 28 December 2026.")}</p>
    </div>
  );
}

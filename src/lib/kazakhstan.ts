// The page for citizens of Kazakhstan (/ru/kazakhstan/, Russian only): numbers with their sources. Everything here was
// checked on KZ_CHECKED. Check again: each January the MRP and the residence permit fee, each quarter the sales by TÜİK,
// before a season the flights, twice a year the bank fees.
import type { Source } from "./legal";

export const KZ_CHECKED = "2027-01-02";

/** Tenge for one euro and one dollar on KZ_CHECKED, for when today's rates can't be loaded. */
export const KZT_FALLBACK = { EUR: 483, USD: 453 };

/** Monthly calculation index (МРП) of 2027, tenge: fines are counted in it. */
export const MRP = 4693;

/** Homes bought by citizens of Kazakhstan in January–November 2026 (TÜİK). */
export const KZ_BUYERS = {
  total: 453,
  places: [
    { city: "alanya", name: "Алания", n: 207 },
    { city: "antalya", name: "Анталия и остальная провинция", n: 96 },
    { city: "mersin", name: "Мерсин", n: 54 },
    { city: "istanbul", name: "Стамбул", n: 53 },
    { city: null, name: "Другие города", n: 43 },
  ],
} as const;

export interface KzCity {
  name: string;
  /** Hours of a direct flight to Antalya. */
  h: [number, number];
  lon: number;
  lat: number;
  /** Direct flights to Antalya in winter too. */
  winter?: boolean;
  /** Direct flights to Gazipaşa, the airport of Alanya. */
  gzp?: boolean;
  /** Where the name stands on the map; `wide`: only on a wide screen. */
  at: "r" | "t" | "b" | "bl";
  wide?: boolean;
}
export const KZ_CITIES: KzCity[] = [
  { name: "Актау", h: [2.5, 3], lon: 51.2, lat: 43.65, at: "b" },
  { name: "Атырау", h: [3, 3], lon: 51.9, lat: 47.1, at: "r" },
  { name: "Актобе", h: [3, 4], lon: 57.2, lat: 50.3, at: "t" },
  { name: "Костанай", h: [4, 4], lon: 63.6, lat: 53.2, at: "t" },
  { name: "Шымкент", h: [5, 5], lon: 69.6, lat: 42.3, at: "bl", winter: true },
  { name: "Караганда", h: [5, 5], lon: 73.1, lat: 49.8, at: "b", wide: true },
  { name: "Усть-Каменогорск", h: [5, 5], lon: 82.6, lat: 49.95, at: "t", wide: true },
  { name: "Астана", h: [5, 5.5], lon: 71.4, lat: 51.1, at: "t", winter: true, gzp: true },
  { name: "Алматы", h: [5, 6], lon: 76.9, lat: 43.2, at: "b", winter: true, gzp: true },
];

/** The two airports of the coast: who flies there from Kazakhstan (timetable of winter 2026–27 and summer 2027). */
export const AIRLINES = {
  airastana: { name: "Air Astana", logo: "/img/airlines/air-astana.svg", w: 84, h: 22 },
  pegasus: { name: "Pegasus", logo: "/img/airlines/pegasus.svg", w: 80, h: 14 },
  flyarystan: { name: "FlyArystan", logo: "/img/airlines/flyarystan.webp", w: 88, h: 26 },
} as const;
export type Airline = keyof typeof AIRLINES;
/** `km`: by road to the centre of Alanya. */
export const AIRPORTS: { name: string; d: string; drive: string; minutes: number; km: number; flights: [from: string, when: string, by: Airline[]][]; note: string }[] = [
  {
    name: "Аэропорт Газипаша", d: "ближайший к Алании", drive: "40 минут", minutes: 40, km: 40,
    flights: [
      ["Алматы", "Зимой по понедельникам, с\u00a015\u00a0мая по средам и субботам", ["flyarystan"]],
      ["Астана", "Зимой по воскресеньям, с\u00a017\u00a0мая по понедельникам и четвергам", ["flyarystan"]],
    ],
    note: "С конца марта до середины мая рейсов нет.",
  },
  {
    name: "Аэропорт Анталии", d: "главный на побережье", drive: "2 часа", minutes: 120, km: 125,
    flights: [
      ["Алматы", "Круглый год", ["airastana", "pegasus"]],
      ["Астана", "Зимой Pegasus два раза в неделю, с весны ещё Air Astana", ["pegasus", "airastana"]],
      ["Шымкент", "По четвергам и воскресеньям", ["pegasus"]],
    ],
    note: "Ещё из шести городов рейсы в основном с весны до осени.",
  },
];

/** What a bank of Kazakhstan asks for, by the sum of the transfer, dollars. */
export const TRANSFER_STEPS: { sum: string; usd: number; t: string; d: string }[] = [
  { sum: "до $10 000", usd: 10_000, t: "Заявление с целью", d: "Подходит для задатка. В заявлении пишете, за что платите." },
  { sum: "от $10 000", usd: 10_000, t: "Договор на квартиру", d: "Банк попросит договор купли-продажи. Если платите за супруга или родителей, возьмите документ о родстве." },
  { sum: "больше $500 000", usd: 500_000, t: "Учётный номер договора", d: "Сначала договор регистрируют в Национальном банке, это до 5 рабочих дней. Без номера перевод не отправят." },
];

/** Fee of a SWIFT transfer abroad from the bank's app: 0.3% of the sum within these limits, tenge (October 2026). */
export const SWIFT_FEES: { bank: string; min: number; max: number }[] = [
  { bank: "Halyk Bank", min: 7_000, max: 70_000 },
  { bank: "Банк ЦентрКредит", min: 12_000, max: 110_000 },
  { bank: "Freedom Bank", min: 15_000, max: 60_000 },
  { bank: "Bereke Bank", min: 4_000, max: 60_000 },
];

export const CONSULATE = {
  name: "Генконсульство Казахстана в Анталии",
  address: "Муратпаша, мкр. Чаглаян, улица 2074, дом\u00a016, ЖК\u00a0Life\u00a0City, блок\u00a0C",
  addressTr: "Çağlayan Mah., 2074. Sok. No: 16, Life City, C Blok, Muratpaşa/Antalya",
  phone: "+90 242 324 26 11",
  emergency: "+90 539 440 05 22",
  hours: "Пн–Пт 9:00–18:00",
  email: "kzantalya@gmail.com",
  telegram: "https://t.me/KZAntalyaBot",
  instagram: "https://www.instagram.com/kaz.consul.antalya/",
  facebook: "https://www.facebook.com/people/_/100068994436754/",
  x: "https://x.com/antkonskz",
  place: ["Kazakistan Cumhuriyeti Antalya Başkonsolosluğu", "ChIJcV-WoUCbwxQRFB2kRbvvveg"],
} as const;

export const kzSources: Source[] = [
  { name: "Генконсульство Казахстана в Анталии: срок пребывания, паспорт, контакты", url: "https://www.gov.kz/memleket/entities/mfa-antalya/press/article/details/36669" },
  { name: "Национальный банк Казахстана: покупка валюты и договоры, ответы за ноябрь и декабрь 2026", url: "https://nationalbank.kz/ru/gb/vopros-otvet?page=1&theme_id=1158" },
  { name: "Национальный банк Казахстана: учётный номер договоров от $500 000", url: "https://nationalbank.kz/ru/page/monitoring-valyutnyh-operaciy_str" },
  { name: "Finance.kz: валютный контроль и порог $10 000, октябрь 2026", url: "https://finance.kz/articles/valyutnyy-kontrol-v-kazahstane" },
  { name: "Finratings: комиссии банков за SWIFT, октябрь 2026", url: "https://finratings.kz/news/17015-gde-vygodnee-otpravliat-dengi-za-granitsu-sravnili-komissii-v-bankakh/" },
  { name: "Göç İdaresi: пошлина за ВНЖ и цена карты", url: "https://www.goc.gov.tr/belge-bedeli-ve-harc-miktari" },
  { name: "Конституция Казахстана, статья 13: второе гражданство", url: "https://prg.kz/m/amp/document/35502996" },
  { name: "МВД Казахстана: срок уведомления и штрафы, апрель 2026", url: "https://www.lada.kz/kazakhstan-news/151946-mvd-kazakhstana-obratilos-k-kazakhstantsam-s-inostrannymi-pasportami.html" },
  { name: "Департамент госдоходов по Алматы: кто подаёт форму 270.00", url: "https://www.gov.kz/memleket/entities/kgd-almaty/press/news/details/1279079?lang=ru" },
  { name: "Соглашение Казахстана и Турции об избежании двойного налогообложения", url: "https://prg.kz/m/amp/document/1013685" },
  { name: "Правительство Казахстана: как поставить апостиль", url: "https://www.gov.kz/situations/110/349?lang=ru" },
  { name: "TÜİK через «Курсив», 30.12.2026: где казахстанцы покупают жильё в Турции", url: "https://kz.kursiv.media/2026-12-30/shlc-kazahstanczy-voshli-v-desyatku-pokupatelej-zhilya-v-turczii/" },
  { name: "Aviasales: прямые рейсы в Анталию", url: "https://www.aviasales.kz/cities/ayt" },
  { name: "Яндекс Расписания: рейсы из Алматы в Анталию и Газипашу", url: "https://rasp.yandex.ru/plane/antalya--almaty" },
  { name: "Яндекс Расписания: табло аэропорта Газипаша", url: "https://rasp.yandex.ru/station/9655797/?date=all-days" },
  { name: "Trip.com: рейс Pegasus Шымкент – Анталия", url: "https://pk.trip.com/flights/status-pc117" },
];

export interface KzCtx {
  /** Typical prices in tenge, or "" while the catalogue has too few offers. */
  one: string;
  two: string;
  /** $200,000 in tenge. */
  permit: string;
}

export const kzFaq = (c: KzCtx): { q: string; a: string }[] => [
  {
    q: "Могут ли граждане Казахстана купить недвижимость в Турции?",
    a: "Да. Граждане Казахстана покупают квартиры и дома на общих правилах для иностранцев. Нельзя покупать только в военных и особых зонах, поэтому адрес проверяют до задатка. Для сделки нужны загранпаспорт, турецкий налоговый номер и справка банка об обмене валюты.",
  },
  {
    q: "Как купить квартиру в Турции из Казахстана, если нет времени приехать?",
    a: "Квартиру показываем по видеосвязи, документы проверяем в Турции, а сделку в кадастре подписывает представитель по нотариальной доверенности. Доверенность оформляют у нотариуса в Казахстане и ставят апостиль или делают в Генеральном консульстве Турции в Алматы. После сделки приезжаете уже за ключами.",
  },
  {
    q: "Сколько стоит квартира в Турции в тенге?",
    a: `${c.one}${c.two} Сверх цены заложите ещё 4,5–8%: сбор за ТАПУ, справку об обмене валюты, переводчика и страховку. Суммы в тенге меняются вместе с курсом, сама цена квартиры указана в евро или долларах.`,
  },
  {
    q: "Есть ли ограничение на перевод денег из Казахстана за квартиру?",
    a: "Предельной суммы для таких переводов нет, подойдёт любой банк Казахстана с переводами SWIFT. От $10 000 банк просит договор купли-продажи. Если договор дороже $500 000 или сумма в нём не указана, до оплаты нужен учётный номер Национального банка. Платят безналично, со своего счёта.",
  },
  {
    q: "Сколько гражданин Казахстана может находиться в Турции без ВНЖ?",
    a: "До 90 дней в любые 180 дней подряд. Виза не нужна, загранпаспорт должен действовать ещё минимум 6 месяцев после поездки. Собственная квартира этот срок не продлевает: чтобы жить дольше, нужен ВНЖ.",
  },
  {
    q: "Даёт ли квартира в Турции ВНЖ гражданину Казахстана?",
    a: `Даёт, если цена в ТАПУ не меньше $200 000 (≈ ${c.permit}), это жильё и его адрес открыт для новых ВНЖ. Карту выдают обычно на срок до 2 лет и продлевают, пока квартира ваша. Семья получает ВНЖ по этой же квартире, если вписана в ТАПУ.`,
  },
  {
    q: "Можно ли иметь двойное гражданство Казахстана и Турции?",
    a: "Нет. Турция второе гражданство разрешает, а Казахстан нет: по статье 13 Конституции наличие иного гражданства прекращает гражданство Казахстана. Если хотите сохранить казахстанский паспорт, выбирайте ВНЖ.",
  },
  {
    q: "Нужно ли платить налоги в Казахстане за квартиру в Турции?",
    a: "Налог на имущество за неё в Казахстане не платят, но квартиру нужно показать в декларации 270.00 за год покупки. Доход от аренды облагают подоходным налогом 10%, а налог, уплаченный в Турции, засчитывают по соглашению между странами.",
  },
  {
    q: "Можно ли купить в рассрочку или в ипотеку?",
    a: "Рассрочку без банка дают застройщики в новостройках: первый взнос и платежи до сдачи дома. Турецкая ипотека для иностранцев есть, но ставка в лирах высокая, поэтому пользуются ею редко.",
  },
  {
    q: "Есть ли прямые рейсы из Казахстана в Аланию?",
    a: "Есть, в аэропорт Газипаша, от него до Алании 40 минут на машине. FlyArystan летает туда из Алматы и Астаны: зимой раз в неделю, с середины мая два раза в неделю. В аэропорт Анталии прямых рейсов больше, дорога до Алании оттуда занимает около двух часов.",
  },
  {
    q: "Есть ли у AZPO офис в Алматы или Астане?",
    a: "Нет, офисы AZPO в Алании и Анталии, рядом с самими объектами. С покупателями из Алматы, Астаны и других городов работаем онлайн: звонок, видеопоказ, документы и сделка по доверенности. Если решите приехать, встретим в аэропорту.",
  },
];

/** What a visitor may want to talk about: the buttons along the page tick one of these in the form. */
export const KZ_TOPICS = ["Выбор квартиры", "Перевод денег", "ВНЖ и гражданство", "Налоги", "Документы"] as const;
export type KzTopic = (typeof KZ_TOPICS)[number];
export const KZ_VIA = ["Звонок", "WhatsApp", "Telegram"] as const;
export type KzVia = (typeof KZ_VIA)[number];

/** Kazakhstan (UTC+5) is two hours ahead of Turkey (UTC+3) all year round. */
export const KZ_AHEAD = 2;
/** When to call, hours in Kazakhstan: the office hours of a weekday (OFFICE_HOURS) in three parts. */
export const KZ_CALL_HOURS: [from: number, to: number][] = [[11, 14], [14, 17], [17, 20]];

/** The answers as the manager reads them in the request (up to 200 characters, see parseLead). */
export function kzAsk(topics: readonly KzTopic[], via: KzVia, hours?: [number, number]): string {
  return [
    "Консультация для Казахстана",
    topics.length > 0 && `вопросы: ${KZ_TOPICS.filter((t) => topics.includes(t)).join(", ")}`,
    via === "Звонок" ? `позвонить${hours ? ` с ${hours[0]}:00 до ${hours[1]}:00 по Казахстану (в Турции ${hours[0] - KZ_AHEAD}:00–${hours[1] - KZ_AHEAD}:00)` : ""}` : `ответить в ${via}`,
  ].filter(Boolean).join("; ");
}

/** Words that sound alike in Kazakh and Turkish. */
export const KZ_WORDS: [kazakh: string, turkish: string, russian: string][] = [
  ["теңіз", "deniz", "море"],
  ["күн", "gün", "день"],
  ["жол", "yol", "дорога"],
  ["жұлдыз", "yıldız", "звезда"],
  ["алма", "elma", "яблоко"],
  ["қонақ", "konuk", "гость"],
];

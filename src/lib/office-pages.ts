// What the pages of the two offices say (/contacts/alanya/, /contacts/antalya/).
// Distances and driving times: Google Maps, 28.12.2026, without traffic jams.
import { CONTACTS, FA_LINE, OFFICE_HOURS } from "./contacts";
import { OFFICE_GEO } from "./site";
import { comma, curLang, isEn, tr } from "./lang";
import type { Office } from "./offices";

export interface OfficePage {
  id: Office;
  office: (typeof CONTACTS.offices)[number];
  /** "в Алании", "in Alanya". */
  where: string;
  lead: string;
  /** The way to the office: [from where or what, how far]. */
  way: { icon: "plane" | "pin" | "bus" | "car"; name: string; text: string; from?: string }[];
  /** The photo beside the address; the facade opens the gallery. */
  cover: { src: string; alt: string };
  gallery: { src: string; alt: string }[];
  /** Districts next to the office, in the catalogue's slugs. */
  near: string[];
  nearText: string;
  /** Route from where the visitor is. */
  google: string;
  yandex: string;
}

const img = (city: Office, n: string | number) => `/img/about/branch/${city}/${n}.webp`;
const PLACE: Record<Office, string> = { alanya: "ChIJ44KtgQ6Z3BQRGI0h7bZUHDM", antalya: "ChIJt5nLRfuTwxQROvzf8XqGpc0" };
/** Google Maps directions to an office; from: a starting point, the visitor's own place without it. */
export const googleRoute = (id: Office, from?: string) =>
  `https://www.google.com/maps/dir/?api=1${from ? `&origin=${encodeURIComponent(from)}` : ""}&destination=AZPO+GROUP&destination_place_id=${PLACE[id]}&travelmode=driving`;

export function officePage(id: Office): OfficePage {
  const office = CONTACTS.offices.find((o) => o.id === id)!;
  const { lat, lng } = OFFICE_GEO[id];
  const links = { google: googleRoute(id), yandex: `https://yandex.ru/maps/?rtext=~${lat},${lng}&rtt=auto` };
  if (id === "alanya") {
    return {
      id, office, ...links,
      where: tr("в Алании", "in Alanya"),
      lead: tr(
        "Офис AZPO Estate стоит на бульваре Кейкубат, через дорогу от торгового центра Alanyum. Здесь подберут квартиру или виллу в Алании и соседних районах, проведут сделку и помогут после покупки.",
        "The AZPO Estate office is on Keykubat Boulevard, across the road from the Alanyum shopping centre. Here we find apartments and villas in Alanya and the areas around it, handle the deal and help after the purchase.",
      ),
      way: [
        { icon: "plane", name: tr("Аэропорт Газипаша", "Gazipaşa Airport"), text: tr("39 км, около 40 минут на машине", "39 km, about 40 minutes by car"), from: "Gazipaşa-Alanya Airport" },
        { icon: "plane", name: tr("Аэропорт Анталии", "Antalya Airport"), text: tr("127 км, около 2 часов на машине", "127 km, about 2 hours by car"), from: "Antalya Airport" },
        { icon: "pin", name: tr("Ориентир", "Landmark"), text: tr("Торговый центр Alanyum через дорогу, 110 метров", "The Alanyum shopping centre across the road, 110 metres away") },
        { icon: "car", name: tr("Парковка", "Parking"), text: tr("Гостевая, у входа в офис", "For guests, at the entrance") },
        { icon: "bus", name: tr("Автобус", "Bus"), text: tr("Остановка на бульваре, рядом с офисом", "A stop on the boulevard, next to the office") },
      ],
      cover: { src: img(id, 15), alt: tr("Бульвар Кейкубат и море, метка стоит над офисом AZPO", "Keykubat Boulevard and the sea; the pin marks the AZPO office") },
      gallery: [
        { src: img(id, 14), alt: tr("Вход в офис AZPO в Алании, снаружи", "The entrance of AZPO's Alanya office from outside") },
        { src: img(id, 3), alt: tr("Стойка администратора в офисе AZPO в Алании", "The reception of AZPO's Alanya office") },
        { src: img(id, 1), alt: tr("Кабинет для встреч в офисе AZPO в Алании", "A meeting room in AZPO's Alanya office") },
        { src: img(id, 17), alt: tr("Офис AZPO на бульваре Кейкубат, вид сверху", "The AZPO office on Keykubat Boulevard from above") },
      ],
      near: ["center", "oba", "tosmur", "cikcili"],
      nearText: tr("Центр Алании, Оба, Тосмур и Джикджилли: на просмотр можно поехать прямо из офиса.", "Alanya Centre, Oba, Tosmur and Cikcilli: a viewing can start right from the office."),
    };
  }
  return {
    id, office, ...links,
    where: tr("в Анталии", "in Antalya"),
    lead: tr(
      "Офис AZPO Estate находится в микрорайоне Фенер, в 9 минутах пешком от торгового центра TerraCity. Здесь подберут квартиру или виллу в Анталии и Белеке, проведут сделку и помогут после покупки.",
      "The AZPO Estate office is in the Fener neighbourhood, a 9-minute walk from the TerraCity shopping centre. Here we find apartments and villas in Antalya and Belek, handle the deal and help after the purchase.",
    ),
    way: [
      { icon: "plane", name: tr("Аэропорт Анталии", "Antalya Airport"), text: tr("13 км, около 20 минут на машине", "13 km, about 20 minutes by car"), from: "Antalya Airport" },
      { icon: "pin", name: tr("Ориентир", "Landmark"), text: tr("Торговый центр TerraCity, 650 метров, 9 минут пешком", "The TerraCity shopping centre, 650 metres, a 9-minute walk") },
      { icon: "car", name: tr("Парковка", "Parking"), text: tr("Гостевая, у входа в офис", "For guests, at the entrance") },
    ],
    cover: { src: img(id, "antalya-3"), alt: tr("Вывеска офиса AZPO в Анталии и минивэн компании", "The sign of AZPO's Antalya office and the company's minivan") },
    gallery: [
      { src: img(id, "antalya-1"), alt: tr("Вход в офис AZPO в Анталии, снаружи", "The entrance of AZPO's Antalya office from outside") },
      { src: img(id, "antalya-4"), alt: tr("Стойка администратора в офисе AZPO в Анталии", "The reception of AZPO's Antalya office") },
      { src: img(id, "antalya-8"), alt: tr("Переговорная в офисе AZPO в Анталии", "The meeting room in AZPO's Antalya office") },
      { src: img(id, "antalya-5"), alt: tr("Рабочий зал офиса AZPO в Анталии", "The open-plan floor of AZPO's Antalya office") },
    ],
    near: ["muratpasa"],
    nearText: tr("Офис стоит в Муратпаше: на просмотр можно поехать прямо из него.", "The office is in Muratpaşa: a viewing can start right from it."),
  };
}

const time = (s: string) => s.replace(/^0/, "");
/** "Пн–Пт 9:00–18:00, Сб 9:00–15:00". */
export const hoursLine = () => OFFICE_HOURS.map((h) => `${tr(h.ru, h.en)} ${time(h.opens)}–${time(h.closes)}`).join(comma(curLang()));

export function officeFaq(p: OfficePage): { q: string; a: string }[] {
  const { office: o, where } = p;
  const place = p.id === "alanya"
    ? tr("Офис стоит на бульваре Кейкубат, через дорогу от торгового центра Alanyum.", "It is on Keykubat Boulevard, across the road from the Alanyum shopping centre.")
    : tr("Офис стоит на бульваре Бюлента Эджевита, в 9 минутах пешком от торгового центра TerraCity.", "It is on Bülent Ecevit Boulevard, a 9-minute walk from the TerraCity shopping centre.");
  return [
    { q: tr(`Где находится агентство AZPO Estate ${where}?`, `Where is the AZPO Estate agency ${where}?`, { fa: `آژانس املاک AZPO Estate ${where} کجاست؟`, de: `Wo ist die Agentur AZPO Estate ${where}?` }), a: tr(`Адрес: ${o.addressRu}. ${place}`, `Address: ${o.address}. ${place}`, { fa: `آدرس: ${o.address}. ${place}`, de: `Adresse: ${o.address}. ${place}` }) },
    {
      q: tr("Когда можно прийти в офис?", "When can I visit the office?"),
      a: tr("С понедельника по пятницу с 9:00 до 18:00, в субботу с 9:00 до 15:00, воскресенье выходной. Лучше написать заранее, чтобы эксперт был в офисе, а не на показе.", "Monday to Friday from 9:00 to 18:00, Saturday from 9:00 to 15:00, closed on Sunday. It is better to write in advance, so that an expert is in the office and not at a viewing."),
    },
    { q: tr("На каких языках говорят в офисе?", "What languages do you speak?"), a: tr("На русском, английском и турецком.", "Russian, English and Turkish.", { fa: `فارسی، روسی، انگلیسی و ترکی. برای گفت‌وگو به فارسی تماس بگیرید یا در واتساپ پیام دهید: ${FA_LINE.name}، کارشناس فارسی‌زبان ما، پاسخ می‌دهد.`, de: "Russisch, Englisch und Türkisch." }) },
    {
      q: tr("Есть ли у агентства лицензия?", "Is the agency licensed?"),
      a: tr("Да. У AZPO Estate лицензия на торговлю недвижимостью № 0703734 (Taşınmaz Ticareti Yetki Belgesi) Министерства торговли Турции. Компания работает с 2003 года.", "Yes. AZPO Estate holds real estate trade licence no. 0703734 (Taşınmaz Ticareti Yetki Belgesi) of the Turkish Ministry of Trade. The company has worked since 2003."),
    },
    {
      q: tr("Можно ли заказать машину из аэропорта?", "Can I book a car from the airport?"),
      a: tr("Да. У AZPO свои машины: водитель встретит в аэропорту с табличкой и привезёт в офис, в отель или сразу на просмотр. Заявка оформляется на странице трансфера.", "Yes. AZPO has its own cars: the driver meets you at the airport with a name sign and takes you to the office, your hotel or straight to a viewing. Book it on the transfer page."),
    },
    ...(isEn() ? [] : [{
      q: tr("Можно ли посмотреть квартиру, не приезжая в Турцию?", "Can I see a flat without coming to Turkey?"),
      a: tr("Да. Эксперт приезжает на объект и показывает его по видеосвязи в WhatsApp или Telegram, а сделку можно провести по доверенности.", "Yes. An expert goes to the property and shows it by video call on WhatsApp or Telegram, and the deal can be done by power of attorney."),
    }]),
  ];
}

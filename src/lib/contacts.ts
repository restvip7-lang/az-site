// Company contacts (safe for client components).

/** Opening hours of both offices, Turkish time (Anuar, 26.12.2026). Sunday closed. */
export const OFFICE_HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], ru: "Пн–Пт", en: "Mon–Fri", opens: "09:00", closes: "18:00" },
  { days: ["Saturday"], ru: "Сб", en: "Sat", opens: "09:00", closes: "15:00" },
];

export const CONTACTS = {
  phone: "+90 545 555 0 555",
  phoneHref: "tel:+905455550555",
  whatsapp: "https://wa.me/905455550555",
  telegram: "https://t.me/AZPOproperties",
  email: "info@azpo.ru",
  instagram: "https://www.instagram.com/azpo_estate/",
  youtube: "https://www.youtube.com/@azpogroup",
  offices: [
    {
      id: "alanya", city: "Алания", cityIn: "Алании", cityEn: "Alanya", hint: { ru: "Бульвар Кейкубат, напротив Alanyum", en: "Keykubat Boulevard, opposite Alanyum" },
      address: "Cumhuriyet Mah., Keykubat Bulvarı 270A/14, Alanya/Antalya",
      addressRu: "мкр. Джумхуриет, бульвар Кейкубат, 270A/14, Алания",
      map: "https://maps.app.goo.gl/dGDjgEvqdE6rVY8C8", mapImg: "/img/about/maps/alanyamap.webp", photo: "/img/about/branch/alanya/14.webp",
      yandex: "https://yandex.ru/maps/org/azpo_group/132821999791/",
      photos: [14, 3, 1, 15].map((n) => `/img/about/branch/alanya/${n}.webp`),
      hours: OFFICE_HOURS,
      note: { ru: "У входа гостевая парковка.", en: "Guest parking at the entrance." } as null | { ru: string; en: string },
    },
    {
      id: "antalya", city: "Анталия", cityIn: "Анталии", cityEn: "Antalya", hint: { ru: "Фенер, 650 метров от TerraCity", en: "Fener, 650 metres from TerraCity" },
      address: "Fener Mah., Bülent Ecevit Bulvarı, Özdemir Plaza № 42/1, 07230 Muratpaşa/Antalya",
      addressRu: "мкр. Фенер, бульвар Бюлента Эджевита, Özdemir Plaza, 42/1, Муратпаша, Анталия",
      map: "https://maps.app.goo.gl/uEwvNmATVzCg7hXm6", mapImg: "/img/about/maps/antalyamap.webp", photo: "/img/about/branch/antalya/antalya-1.webp",
      yandex: "https://yandex.ru/maps/org/azpo_group/127980511778/",
      photos: [1, 5, 4, 8].map((n) => `/img/about/branch/antalya/antalya-${n}.webp`),
      hours: OFFICE_HOURS,
      note: { ru: "У входа гостевая парковка.", en: "Guest parking at the entrance." } as null | { ru: string; en: string },
    },
  ],
};

/** Naz Shaker, who speaks Persian, Turkish and English: the Persian pages lead to her phone and WhatsApp. */
export const FA_LINE = { name: "ناز شاکر", phone: "+90 530 051 55 35", phoneHref: "tel:+905300515535", whatsapp: "https://wa.me/905300515535" };
export const lineOf = (lang: string): Record<"phone" | "phoneHref" | "whatsapp", string> => (lang === "fa" ? FA_LINE : CONTACTS);

/** Ratings of the offices on the maps, checked on 21.12.2026. Later the admin keeps them up to date. */
export const RATINGS = [
  { id: "google-alanya", src: "Google", srcEn: "Google", city: "Алания", cityEn: "Alanya", value: 5.0, count: 17, reviews: true, url: "https://www.google.com/maps/search/?api=1&query=AZPO+GROUP&query_place_id=ChIJ44KtgQ6Z3BQRGI0h7bZUHDM" },
  { id: "google-antalya", src: "Google", srcEn: "Google", city: "Анталия", cityEn: "Antalya", value: 4.7, count: 15, reviews: true, url: "https://www.google.com/maps/search/?api=1&query=AZPO+GROUP&query_place_id=ChIJt5nLRfuTwxQROvzf8XqGpc0" },
  { id: "yandex-alanya", src: "Яндекс", srcEn: "Yandex", city: "Алания", cityEn: "Alanya", value: 4.4, count: 43, reviews: false, url: "https://yandex.ru/maps/org/azpo_group/132821999791/" },
];

/** Video reviews of clients on the AZPO YouTube channel. */
export const VIDEO_REVIEWS = ["5BJmAzgsDPY", "k_mQkthx6p8", "sJ4FiOORlzs", "7xTiMMHhbF8", "T688ZzBmlxQ", "WsJILAMZ3Ds", "MZacSG2miRA"];

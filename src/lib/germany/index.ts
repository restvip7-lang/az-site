// The page for buyers from Germany (/de/germany/, with a Russian copy): numbers and where they come from. Everything here
// was checked on GER_CHECKED. Check again: each January the tariffs, each month or quarter the sales by TÜİK, before a
// season the flights, each quarter the asking prices of German cities. The texts are in de.ts and ru.ts.
export const GER_CHECKED = "2027-01-02";

/** Homes bought by German citizens (TÜİK); the last year is January–November. */
export const GER_YEARS: [year: number, homes: number][] = [[2018, 1999], [2019, 1879], [2020, 1402], [2021, 2598], [2022, 2928], [2023, 1500], [2024, 1423], [2025, 1419], [2026, 1128]];
/** The same eleven months of 2026 by province. */
export const GER_PLACES = { antalya: 601, istanbul: 115, other: 412 };

export interface GerCity {
  de: string;
  ru: string;
  lon: number;
  lat: number;
  /** Direct flights to Antalya a week, December 2026. */
  week: number;
  /** Minutes in the air, where the timetable says so. */
  min?: number;
  /** Where the name stands on the map; without it the city is only a dot. */
  at?: "r" | "l" | "t" | "b";
  /** On the map only on a wide screen. */
  wide?: boolean;
  /** Planes take off from here on the map. */
  fly?: boolean;
  /** In season also to Gazipaşa, the airport of Alanya. */
  gzp?: boolean;
}
export const GER_CITIES: GerCity[] = [
  { de: "Köln/Bonn", ru: "Кёльн/Бонн", lon: 7.1, lat: 50.9, week: 14, gzp: true },
  { de: "Düsseldorf", ru: "Дюссельдорф", lon: 6.8, lat: 51.3, week: 13, at: "r", fly: true, gzp: true },
  { de: "Berlin", ru: "Берлин", lon: 13.5, lat: 52.4, week: 13, at: "r", fly: true },
  { de: "Hannover", ru: "Ганновер", lon: 9.7, lat: 52.5, week: 13, at: "t", wide: true },
  { de: "Frankfurt", ru: "Франкфурт", lon: 8.6, lat: 50, week: 12, min: 235, at: "r", fly: true },
  { de: "Hamburg", ru: "Гамбург", lon: 10, lat: 53.6, week: 11, min: 220, at: "r", fly: true },
  { de: "München", ru: "Мюнхен", lon: 11.8, lat: 48.35, week: 11, min: 200, at: "t", fly: true },
  { de: "Stuttgart", ru: "Штутгарт", lon: 9.2, lat: 48.7, week: 10, at: "b", wide: true },
  { de: "Leipzig", ru: "Лейпциг", lon: 12.2, lat: 51.4, week: 9, at: "t", wide: true },
  { de: "Nürnberg", ru: "Нюрнберг", lon: 11.1, lat: 49.5, week: 8, min: 215, gzp: true },
  { de: "Saarbrücken", ru: "Саарбрюккен", lon: 7.1, lat: 49.2, week: 3 },
  { de: "Münster/Osnabrück", ru: "Мюнстер/Оснабрюк", lon: 7.7, lat: 52.1, week: 2 },
  { de: "Dresden", ru: "Дрезден", lon: 13.8, lat: 51.1, week: 2, min: 235 },
  { de: "Paderborn", ru: "Падерборн", lon: 8.6, lat: 51.6, week: 2 },
  { de: "Bremen", ru: "Бремен", lon: 8.8, lat: 53, week: 1 },
  { de: "Erfurt", ru: "Эрфурт", lon: 11, lat: 51, week: 1 },
  { de: "Rostock", ru: "Росток", lon: 12.3, lat: 53.9, week: 0.5 },
];

/** Logos show who flies, as they stand on the board of the airport. */
export const GER_AIRLINES = {
  sunexpress: { name: "SunExpress", logo: "/img/airlines/sunexpress.svg", w: 96, h: 22 },
  pegasus: { name: "Pegasus", logo: "/img/airlines/pegasus.svg", w: 80, h: 14 },
  corendon: { name: "Corendon Airlines", logo: "/img/airlines/corendon.svg", w: 82, h: 25 },
  freebird: { name: "Freebird Airlines", logo: "/img/airlines/freebird.svg", w: 97, h: 20 },
} as const;
/** By road to the centre of Alanya. */
export const GER_AIRPORTS = [
  { code: "GZP", km: 40, minutes: 40, by: ["corendon"] },
  { code: "AYT", km: 125, minutes: 120, by: ["sunexpress", "pegasus", "corendon", "freebird"] },
] as const;

/** Asking prices of flats in German cities, €/m² (immowelt, 30.09.2026: 75 m², three rooms, built in the 1990s). */
export const GER_M2: { de: string; ru: string; eur: number; wide?: boolean }[] = [
  { de: "München", ru: "Мюнхен", eur: 8035 },
  { de: "Hamburg", ru: "Гамбург", eur: 6010 },
  { de: "Berlin", ru: "Берлин", eur: 5007 },
  { de: "Köln", ru: "Кёльн", eur: 4874, wide: true },
  { de: "Leipzig", ru: "Лейпциг", eur: 2607 },
];

/** Hours of sunshine a day in Antalya by month (MGM). */
export const SUN_DAY = [4.9, 5.7, 6.5, 7.7, 9.4, 11, 11.1, 10.5, 9.1, 7.5, 5.9, 4.7];
/** December to February: hours of sunshine and the average temperature of January; Germany by the DWD, 1991–2020. */
export const WINTER = { antalya: { sun: 459, jan: 9.8 }, germany: { sun: 170, jan: 0.9 } };

/** Payments to a seller abroad above this are reported to the Bundesbank, euros. */
export const AWV_LIMIT = 50_000;
export const AWV_PHONE = "+49 69 9566 14800";

/** Turkish inheritance tax of 2027: what a child or the spouse gets free of tax, lira. */
export const HEIR_FREE = 3_716_191;

/** Words that went from one language to the other. */
export const GER_WORDS: { de: string; tr: string; from: "de" | "tr"; ru: string }[] = [
  { de: "Joghurt", tr: "yoğurt", from: "tr", ru: "йогурт" },
  { de: "Autobahn", tr: "otoban", from: "de", ru: "автострада" },
  { de: "Kiosk", tr: "köşk", from: "tr", ru: "киоск" },
  { de: "Kaiser", tr: "kayzer", from: "de", ru: "кайзер" },
  { de: "Dolmetscher", tr: "dilmaç", from: "tr", ru: "переводчик" },
  { de: "heimatlos", tr: "haymatlos", from: "de", ru: "без родины" },
];

export const GER_CONSULATE = {
  address: "Çağlayan Mah., Barınaklar Bulvarı No: 54, 07235 Muratpaşa/Antalya",
  phone: "+90 242 314 11 01",
  web: "https://antalya.diplo.de/",
  help: "https://tuerkei.diplo.de/tr-de/service/hilfe-fuer-deutsche-1513832",
  query: "Konsulat der Bundesrepublik Deutschland, Barınaklar Bulvarı 54, Çağlayan, Antalya",
} as const;

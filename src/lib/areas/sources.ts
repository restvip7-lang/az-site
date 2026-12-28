import type { Source } from "../legal";
import { tr } from "../lang";

/** Where the facts of the guides come from. */
export const AREA_SOURCES = {
  map: () => ({ name: tr("Расстояния на машине: Google Карты, 28.12.2026", "Driving distances: Google Maps, 28.12.2026"), url: "https://www.google.com/maps/place/Antalya" }),
  people: () => ({ name: tr("Gazete Vatan: население муниципалитетов Анталии, 2026", "Gazete Vatan: population of Antalya's municipalities, 2026"), url: "https://www.gazetevatan.com/sehirler/antalya/nufus-verileri-aciklandi-antalyada-en-cok-hangi-ilden-insan-yasiyor-2392126" }),
  tram: () => ({ name: tr("RaillyNews, 12.2026: линии трамвая, остановки и планы", "RaillyNews, 12.2026: tram lines, stops and plans"), url: "https://raillynews.com/2026/12/antalya-tram-map-antray-stops-neighbourhoods-planned-lines/" }),
  closed: () => ({ name: tr("Habertürk: список кварталов, закрытых для ВНЖ в 2022 году", "Habertürk: neighbourhoods closed to residence permits in 2022"), url: "https://www.haberturk.com/turkiye-de-1169-mahalle-yuzde-25-i-gectigi-icin-yabanci-ikametine-kapatildi-yabanci-ikametine-kapali-olan-mahalleler-hangileri-3474538" }),
  goc: () => ({ name: tr("Миграционная служба (Göç İdaresi): объявление от 30.06.2022", "Migration service (Göç İdaresi): notice of 30.06.2022"), url: "https://www.goc.gov.tr/mahalle-kapatma-duyurusu-hk2" }),
  foreigners: () => ({ name: tr("DHA, 26.11.2026: иностранцы с ВНЖ в Анталии", "DHA, 26.11.2026: foreigners with residence permits in Antalya"), url: "https://www.dha.com.tr/yerel-haberler/antalya/yabancilarin-istanbuldan-sonraki-tercihi-antal-2988836" }),
  noise: () => ({ name: tr("Аэропорт Анталии: план управления шумом", "Antalya Airport: noise management plan"), url: "https://www.antalya-airport.aero/files/genisleme/Noise%20Management%20Plan_Rev3_Final_ENG.pdf" }),
  insulation: () => ({ name: tr("Аэропорт Анталии: программа шумоизоляции домов", "Antalya Airport: home insulation programme"), url: "https://www.antalya-airport.aero/sustainability-1/programs-and-initiatives/noise-2/voluntary-noise-insulation-program-2" }),
  konyaalti: () => ({ name: tr("KÜRE Ansiklopedi: Коньяалты", "KÜRE Ansiklopedi: Konyaaltı"), url: "https://kureansiklopedi.com/tr/detay/konyaalti-ilce-861f3" }),
  cliffs: () => ({ name: tr("Habertürk: пляжи на скалах Анталии", "Habertürk: Antalya's cliff beaches"), url: "https://www.haberturk.com/antalya-nin-falez-plajlari-3905805" }),
  blueFlag: () => ({ name: tr("Habertürk: «Голубые флаги» Анталии в 2026 году", "Habertürk: Antalya's Blue Flags in 2026"), url: "https://www.haberturk.com/antalya-mavi-bayrakli-plajda-dunyada-lider-3886613" }),
  laraBeach: () => ({ name: tr("Nomado Travel: пляж Лара", "Nomado Travel: Lara Beach"), url: "https://www.nomadotravel.app/en/attractions/lara-beach" }),
  altintas: () => ({ name: tr("Habertürk: дороги и сети в Алтынташе, слова городских властей", "Habertürk: roads and utilities in Altıntaş, by the city authorities"), url: "https://www.haberturk.com/antalya-haberleri/116535349-baskan-vekili-ozdemir-altintasa-cok-onemli-yatirimlar-yapildi" }),
  hospital: () => ({ name: tr("Минздрав Турции: городская больница Анталии на 1500 коек", "Turkish Ministry of Health: Antalya City Hospital, 1,500 beds"), url: "https://sygm.saglik.gov.tr/TR-102746/antalyaya-saglikta-dev-yatirim-1500-yatak-kapasiteli-sehir-hastanesi-hizmete-acildi.html" }),
  surYapi: () => ({ name: tr("Bloomberg HT, 15.05.2025: Sur Yapı Antalya", "Bloomberg HT, 15.05.2025: Sur Yapı Antalya"), url: "https://www.bloomberght.com/sur-yapi-antalyada-25000-kisi-yasiyor-3748566" }),
  climate: () => ({ name: tr("Open-Meteo: температуры последних лет по координатам районов", "Open-Meteo: temperatures of recent years by coordinates"), url: "https://open-meteo.com/en/docs/historical-weather-api" }),
  kemer: () => ({ name: tr("DHA: Кемер в 2025 году, жители и туристы", "DHA: Kemer in 2025, residents and visitors"), url: "https://www.dha.com.tr/foto-galeri/kemer-2025te-nufusunun-90-katini-agirladi-2802690" }),
  belek: () => ({ name: tr("Travelto: пляжи Белека", "Travelto: beaches of Belek (in Russian)"), url: "https://travelto.ru/blog/luchshie-plyazhi-belek/" }),
} satisfies Record<string, () => Source>;
export type AreaSource = keyof typeof AREA_SOURCES;

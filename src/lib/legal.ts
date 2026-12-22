// Residence permit and citizenship through property: when the rules on the site were last checked and against what.
import { tr } from "./lang";

export interface Source {
  name: string;
  url?: string;
}

// Answers on the residence permit, shared by services.ts, services-en.ts and landings.ts.
export const RESIDENCE_PRICE_RU = "Не меньше $200 000 за один жилой объект: так во всех городах Турции для покупок с 16 октября 2023 года. Считается цена продажи в ТАПУ, пересчитанная по курсу Центробанка Турции на день покупки. Земля, магазины и офисы не подходят, а жильё должно использоваться для жизни. Для покупок с 26 апреля 2022 по 15 октября 2023 года действовал прежний порог: $75 000 в крупных городах и $50 000 в остальных.";
export const RESIDENCE_CLOSED_RU = "С 2022 года миграционная служба закрывает для новых ВНЖ кварталы, где живёт много иностранцев; в Алании под это попали Махмутлар, Кестель, Авсаллар и Каргыджак. В июне 2026 года местная пресса и торговая палата Алании сообщили, что заявления в этих кварталах снова принимают, но официального документа миграционной службы мы не нашли. Поэтому адрес проверяем до задатка.";
export const RESIDENCE_FAMILY_RU = "Да, если они указаны в ТАПУ совладельцами: тогда супруг, несовершеннолетние дети и взрослые дети на иждивении подают на ВНЖ по этой же недвижимости. Без доли в ТАПУ семье нужен другой вид ВНЖ, например семейный, со своими условиями. Поэтому супруга удобно сразу вписать в ТАПУ; юрист AZPO подскажет до сделки.";
export const RESIDENCE_PRICE_EN = "At least $200,000 for one residential property: this applies in every Turkish city to purchases from 16 October 2023. What counts is the sale price in the title deed (TAPU), converted at the Central Bank of Turkey rate on the purchase date. Land, shops and offices do not qualify, and the home must be used to live in. For purchases from 26 April 2022 to 15 October 2023 the old threshold applied: $75,000 in metropolitan cities and $50,000 elsewhere.";
export const RESIDENCE_CLOSED_EN = "Since 2022 the migration service has closed neighbourhoods with many foreign residents to new residence permits; in Alanya these included Mahmutlar, Kestel, Avsallar and Kargıcak. In June 2026 the local press and the Alanya chamber of commerce reported that applications there are accepted again, but we have not found an official document from the migration service. So we check the address before the deposit.";
export const RESIDENCE_FAMILY_EN = "Yes, if they are co-owners in the title deed: then the spouse, minor children and dependent adult children apply for a residence permit on the same property. Without a share in the deed, the family needs another type of permit, such as a family residence permit, with its own conditions. So it is convenient to add your spouse to the deed straight away; an AZPO lawyer will advise before the deal.";

// Answers on citizenship through property (citizenship page, landings.ts).
export const CITIZEN_TERM_RU = "Обычно путь до паспорта занимает от 8 месяцев; точного срока закон не задаёт.";
export const CITIZEN_TERM_EN = "The path to a passport usually takes from 8 months; the law sets no exact term.";
export const CITIZEN_RULES_RU = "Да. Цена в ТАПУ — не меньше $400 000, валюту продают турецкому банку, а в ТАПУ записывают запрет продажи на 3 года. Объект можно использовать для гражданства только один раз, сельскохозяйственная земля не подходит. Если дом строится и покупается по договору обещания продажи, вся сумма должна быть в одном договоре и оплачена заранее.";
export const CITIZEN_RULES_EN = "Yes. The deed price must be at least $400,000, the currency is sold to a Turkish bank, and a 3-year ban on selling is recorded in the deed. A property can be used for citizenship only once, and agricultural land does not qualify. If the building is under construction and bought under a promise-to-sell contract, the whole amount must be in one contract and paid in advance.";
export const CITIZEN_SEVERAL_RU = "Да. При покупке готовых объектов их число не ограничено: суммы из всех ТАПУ складываются. Если объекты строятся и покупаются по договору обещания продажи, вся сумма должна быть в одном договоре.";
export const CITIZEN_SEVERAL_EN = "Yes. For finished properties there is no limit on their number: the amounts in all the deeds are added up. If the properties are under construction and bought under a promise-to-sell contract, the whole amount must be in one contract.";
export const CITIZEN_VALUE_RU = "Да. Стоимость подтверждают ТАПУ, банковские платежи и отчёт об оценке; земельный кадастр проверяет их и выдаёт справку о соответствии.";
export const CITIZEN_VALUE_EN = "Yes. The value is confirmed by the deed, the bank payments and a valuation report; the land registry checks them and issues a certificate of compliance.";

export const RULES_CHECKED = () => tr("декабрь 2026", "December 2026");

export const residenceSources = (): Source[] => [
  {
    name: tr("Миграционная служба Турции (Göç İdaresi): виды ВНЖ", "Turkish Presidency of Migration Management (Göç İdaresi): types of residence permit"),
    url: "https://www.goc.gov.tr/ikamet-izni-cesitleri17",
  },
  {
    name: tr("Göç İdaresi: закрытые кварталы, объявление от 30.06.2022", "Göç İdaresi: closed neighbourhoods, notice of 30.06.2022"),
    url: "https://www.goc.gov.tr/mahalle-kapatma-duyurusu-hk2",
  },
  {
    name: tr("Yeni Şafak, 30.10.2023: порог $200 000 с 16.10.2023", "Yeni Şafak, 30.10.2023: the $200,000 threshold from 16.10.2023"),
    url: "https://www.yenisafak.com/yabanciya-konut-satisinda-bir-kisitlama-daha-alt-sinir-75-bin-dolardan-200-bin-dolara-yukseltildi-h-4571304",
  },
];

export const citizenshipSources = (): Source[] => [
  {
    name: tr("Решение Президента Турции № 5554, Resmî Gazete № 31834 от 13.05.2022: порог $400 000", "Presidential Decision No. 5554, Resmî Gazete No. 31834 of 13.05.2022: the $400,000 threshold"),
  },
  {
    name: tr("Земельный кадастр Турции (TKGM): правила покупки для гражданства, 09.12.2024", "Turkish Land Registry (TKGM): purchase rules for citizenship, 09.12.2024"),
    url: "https://www.tkgm.gov.tr/sites/default/files/2024-12/Kilavuz-2.pdf",
  },
  {
    name: tr("Служба регистрации населения (NVİ): порядок гражданства для инвесторов", "Population and Citizenship Directorate (NVİ): procedure for investors"),
    url: "https://nvi.gov.tr/kurumlar/nvi.gov.tr/mevzuat/nufusmevzuat/talimat/yabanci-yatirimcilarin-istisnai-olarak-turk-vatandasligini-kazanmalarina-iliskin-usul-ve-esaslar.pdf",
  },
];

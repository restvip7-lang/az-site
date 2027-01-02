// Residence permit and citizenship through property: when the rules on the site were last checked and against what.
import { tr } from "./lang";

export interface Source {
  name: string;
  url?: string;
}

// Answers on the residence permit, shared by services.ts, services-en.ts and landings.ts.
export const RESIDENCE_PRICE_RU = "Не меньше $200 000 за один жилой объект: так во всех городах Турции для покупок с 16 октября 2023 года. Считается цена продажи в ТАПУ, пересчитанная по курсу Центробанка Турции на день покупки. Земля, магазины и офисы не подходят. В жилье нужно жить самому: сдавать его в аренду по правилам ВНЖ нельзя. Для покупок с 26 апреля 2022 по 15 октября 2023 года действовал прежний порог: $75 000 в крупных городах и $50 000 в остальных.";
export const RESIDENCE_CLOSED_RU = "С 2022 года миграционная служба закрывает для новых ВНЖ кварталы, где живёт много иностранцев; в Алании под это попали Махмутлар, Кестель, Авсаллар и Каргыджак. В июне 2026 года местная пресса и торговая палата Алании сообщили, что заявления в этих кварталах снова принимают, но официального документа миграционной службы мы не нашли. Поэтому адрес проверяем до задатка.";
export const RESIDENCE_FAMILY_RU = "Да, если они указаны в ТАПУ совладельцами: тогда супруг, несовершеннолетние дети и взрослые дети на иждивении подают на ВНЖ по этой же недвижимости. Без доли в ТАПУ семье нужен другой вид ВНЖ, например семейный, со своими условиями. Поэтому супруга удобно сразу вписать в ТАПУ. Исключение: если вы покупаете под гражданство, объект должен целиком принадлежать инвестору, доли там не засчитывают.";
export const RESIDENCE_PRICE_EN = "At least $200,000 for one residential property: this applies in every Turkish city to purchases from 16 October 2023. What counts is the sale price in the title deed (TAPU), converted at the Central Bank of Turkey rate on the purchase date. Land, shops and offices do not qualify. You must live in the home yourself: the permit rules do not allow renting it out. For purchases from 26 April 2022 to 15 October 2023 the old threshold applied: $75,000 in metropolitan cities and $50,000 elsewhere.";
export const RESIDENCE_CLOSED_EN = "Since 2022 the migration service has closed neighbourhoods with many foreign residents to new residence permits; in Alanya these included Mahmutlar, Kestel, Avsallar and Kargıcak. In June 2026 the local press and the Alanya chamber of commerce reported that applications there are accepted again, but we have not found an official document from the migration service. So we check the address before the deposit.";
export const RESIDENCE_FAMILY_EN = "Yes, if they are co-owners in the title deed: then the spouse, minor children and dependent adult children apply for a residence permit on the same property. Without a share in the deed, the family needs another type of permit, such as a family residence permit, with its own conditions. So it is convenient to add your spouse to the deed straight away. The exception is buying for citizenship: there the property must belong entirely to the investor, and shares do not count.";

export const RESIDENCE_TERM_RU = "Как правило, не больше чем на 2 года за один раз, а точный срок решает миграционная служба. Чтобы просить 2 года, нужна страховка на весь этот срок. Дальше ВНЖ продлевают, пока жильё остаётся в собственности и выполняются остальные условия.";
export const RESIDENCE_TERM_EN = "As a rule, no more than 2 years at a time; the migration service decides the exact period. To ask for 2 years you need insurance for the whole period. After that the permit is renewed while you own the home and meet the other conditions.";
/** Decision 11994: residence permits for investors, which do not include property. */
export const RESIDENCE_INVESTOR_RU = "Только за другие вложения. С 18 ноября 2026 года по решению Президента Турции № 11994 инвестор, который не работает в Турции, получает ВНЖ на 3 года при сумме от $150 000 и на 5 лет от $200 000. Недвижимости в этом решении нет: подходят вклад в турецком банке, государственные облигации, паи фондов недвижимости и венчурных фондов и взносы в пенсионную систему. Держать их нужно не меньше половины срока ВНЖ. По квартире или вилле оформляют обычный краткосрочный ВНЖ.";
export const RESIDENCE_INVESTOR_EN = "Only for other investments. Since 18 November 2026, under Presidential Decision No. 11994, an investor who does not work in Turkey gets a residence permit for 3 years with $150,000 or more and for 5 years with $200,000 or more. Property is not on that list: it covers a deposit in a Turkish bank, government bonds, units of real estate and venture capital funds, and pension system contributions, held for at least half of the permit period. With an apartment or a villa you apply for the ordinary short-term permit.";

// Answers on citizenship through property (citizenship page, landings.ts).
export const CITIZEN_TERM_RU = "Обычно путь до паспорта занимает от 8 месяцев; точного срока закон не задаёт.";
export const CITIZEN_TERM_EN = "The path to a passport usually takes from 8 months; the law sets no exact term.";
export const CITIZEN_RULES_RU = "Да. Цена в ТАПУ и оплата должны быть не меньше $400 000 каждая, валюту продают турецкому банку, а в ТАПУ записывают запрет продажи на 3 года. Подходят квартиры и другие помещения с отдельным ТАПУ или участок с построенным на нём домом. Не подходят пустая земля, доля в объекте и недвижимость, записанная на иностранца; один объект можно использовать для гражданства только один раз. Если дом строится и покупается по договору обещания продажи, вся сумма должна быть в одном договоре и оплачена заранее.";
export const CITIZEN_RULES_EN = "Yes. The deed price and the payment must each be at least $400,000, the currency is sold to a Turkish bank, and a 3-year ban on selling is recorded in the deed. Apartments and other units with their own title deed qualify, and so does a plot with a building on it. Empty land, a share in a property and property registered to a foreigner do not; one property can be used for citizenship only once. If the building is under construction and bought under a promise-to-sell contract, the whole amount must be in one contract and paid in advance.";
export const CITIZEN_SEVERAL_RU = "Да. При покупке готовых объектов их число не ограничено: суммы из всех ТАПУ складываются. Если объекты строятся и покупаются по договору обещания продажи, вся сумма должна быть в одном договоре.";
export const CITIZEN_SEVERAL_EN = "Yes. For finished properties there is no limit on their number: the amounts in all the deeds are added up. If the properties are under construction and bought under a promise-to-sell contract, the whole amount must be in one contract.";
export const CITIZEN_VALUE_RU = "Да. Сумму подтверждают цена в ТАПУ, банковские платежи и справка об оценке (Tutar Tespit Belgesi). С 28 сентября 2026 года оценку делает любая компания с лицензией SPK, справка действует 12 месяцев. Кадастр проверяет всё это и выдаёт справку о соответствии.";
export const CITIZEN_VALUE_EN = "Yes. The amount is confirmed by the deed price, the bank payments and a valuation certificate (Tutar Tespit Belgesi). Since 28 September 2026 any appraiser licensed by the SPK can prepare it, and it is valid for 12 months. The land registry checks everything and issues a certificate of conformity.";

export const RULES_CHECKED = () => tr("январь 2027", "January 2027");

export const residenceSources = (): Source[] => [
  {
    name: tr("e-İkamet: документы для краткосрочного ВНЖ и порог $200 000", "e-İkamet: documents for a short-term residence permit and the $200,000 threshold"),
    url: "https://e-ikamet.goc.gov.tr/Ikamet/BasvuruIstenenBelgeler/BasvuruFormuIstenenBelgeler?tur=0",
  },
  {
    name: tr("Миграционная служба Турции (Göç İdaresi): виды ВНЖ", "Turkish Presidency of Migration Management (Göç İdaresi): types of residence permit"),
    url: "https://www.goc.gov.tr/ikamet-izni-cesitleri17",
  },
  {
    name: tr("Göç İdaresi: ответы на частые вопросы о ВНЖ", "Göç İdaresi: questions and answers on residence permits"),
    url: "https://www.goc.gov.tr/ikamet-sss",
  },
  {
    name: tr("Göç İdaresi: цена карты ВНЖ на 2027 год", "Göç İdaresi: the price of the residence card in 2027"),
    url: "https://www.goc.gov.tr/belge-bedeli-ve-harc-miktari",
  },
  {
    name: tr("Решение Президента Турции № 11994, Resmî Gazete № 33434 от 18.11.2026: ВНЖ для инвесторов", "Presidential Decision No. 11994, Resmî Gazete No. 33434 of 18.11.2026: residence permits for investors"),
    url: "https://www.resmigazete.gov.tr/eskiler/2026/11/20261118-3.pdf",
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
    url: "https://www.tkgm.gov.tr/media-library/b9463be4696e4f83828ea22e321a85ff.pdf",
  },
  {
    name: tr("TKGM: циркуляр 2024/4 об оценке, с изменениями от 28.09.2026", "TKGM: circular 2024/4 on valuation, as amended on 28.09.2026"),
    url: "https://cms-api.tkgm.gov.tr/media/101815/view",
  },
  {
    name: tr("NVİ: ответы на частые вопросы о гражданстве", "NVİ: questions and answers on citizenship"),
    url: "https://www.nvi.gov.tr/sss-vatandaslik-hizmetleri",
  },
  {
    name: tr("Служба регистрации населения (NVİ): порядок гражданства для инвесторов", "Population and Citizenship Directorate (NVİ): procedure for investors"),
    url: "https://nvi.gov.tr/kurumlar/nvi.gov.tr/mevzuat/nufusmevzuat/talimat/yabanci-yatirimcilarin-istisnai-olarak-turk-vatandasligini-kazanmalarina-iliskin-usul-ve-esaslar.pdf",
  },
];

// Landings across all property types: /turkey[/city]/sale/<feature>/ ("Недвижимость под гражданство").
// Terms and answers come from the citizenship page and the residence-permit service; for Direct ads.

import { curLang } from "./lang";
import type { Query } from "./catalog";
import { LANDINGS_FA } from "./fa/landings";
import { LANDINGS_DE } from "./de/landings";
import { CITIZEN_RULES_EN, CITIZEN_RULES_RU, CITIZEN_SEVERAL_EN, CITIZEN_SEVERAL_RU, CITIZEN_TERM_EN, CITIZEN_TERM_RU, CITIZEN_VALUE_EN, CITIZEN_VALUE_RU, RESIDENCE_CLOSED_EN, RESIDENCE_CLOSED_RU, RESIDENCE_FAMILY_EN, RESIDENCE_FAMILY_RU, RESIDENCE_PRICE_EN, RESIDENCE_PRICE_RU } from "./legal";

export interface Landing {
  title: string;
  facts: [string, string][];
  service?: string;
  serviceLabel?: string;
  cta: string;
  ctaSub: string;
  faq: { q: string; a: string }[];
  /** Questions of the general FAQ this landing already answers. */
  skip?: RegExp;
  /** Own text under the listing instead of the generated one. */
  text?: { h: string; p: string[] }[];
  /** Own first lines of the page and search description; "n" is "5 объектов", "from" is " от 90 000 €". */
  lead?: (n: string, from: string) => string;
  description?: (n: string, from: string) => string;
  /** The first lines while there are no objects. */
  empty?: string;
}

const RU: Record<string, Landing> = {
  citizenship: {
    title: "Условия программы гражданства",
    facts: [
      ["от $400 000", "цена в ТАПУ: один готовый объект или несколько, суммы складываются"],
      ["3 года", "обязательство не продавать недвижимость"],
      ["Вся семья", "супруг и дети до 18 лет получают гражданство вместе с инвестором"],
      ["от 8 месяцев", "обычный срок до паспорта; точного срока закон не задаёт"],
    ],
    service: "citizenship",
    serviceLabel: "Подробнее о программе",
    cta: "Подберём объект под гражданство",
    ctaSub: "Расскажите о бюджете и составе семьи: эксперт AZPO пришлёт объекты, которые подходят под программу, и расскажет о шагах оформления.",
    faq: [
      { q: "Как быстро можно получить гражданство Турции при покупке недвижимости?", a: `Гражданство через инвестиции — самый быстрый способ, обязательного срока проживания в Турции нет. ${CITIZEN_TERM_RU}` },
      { q: "Какие требования к недвижимости под гражданство?", a: CITIZEN_RULES_RU },
      { q: "Можно ли купить несколько квартир на общую сумму $400 000?", a: CITIZEN_SEVERAL_RU },
      { q: "Проверяется ли стоимость недвижимости?", a: CITIZEN_VALUE_RU },
      { q: "Нужно ли отказываться от своего гражданства?", a: "Нет, Турция разрешает двойное гражданство." },
    ],
    skip: /гражданство/i,
  },
  "residence-permit": {
    title: "ВНЖ при покупке недвижимости",
    facts: [
      ["от $200 000", "цена жилья в ТАПУ: так во всех городах для покупок с 16.10.2023"],
      ["Проверка до задатка", "мы проверяем квартал: часть закрыли для новых ВНЖ иностранцев"],
      ["Для семьи", "супруг и дети получают ВНЖ по этой же недвижимости, если они совладельцы в ТАПУ"],
      ["Продление", "ВНЖ выдаётся на срок и продлевается, пока недвижимость в собственности"],
    ],
    service: "residence-permit",
    serviceLabel: "Как оформить ВНЖ",
    cta: "Подберём объект под ВНЖ",
    ctaSub: "Расскажите о бюджете и городе: эксперт AZPO пришлёт объекты, которые подходят для вида на жительство, и проверит их до задатка.",
    faq: [
      { q: "Сколько должна стоить недвижимость для ВНЖ в Турции?", a: RESIDENCE_PRICE_RU },
      { q: "Какие кварталы Алании закрыты для ВНЖ?", a: RESIDENCE_CLOSED_RU },
      { q: "Могут ли члены семьи получить ВНЖ по моей недвижимости?", a: RESIDENCE_FAMILY_RU },
      { q: "Даёт ли ВНЖ право работать в Турции?", a: "Нет. Вид на жительство по недвижимости даёт право жить в стране, но для работы нужно отдельное разрешение." },
      { q: "Нужно ли приезжать в Турцию для оформления?", a: "Покупку можно провести дистанционно по доверенности, но на подачу документов в миграционную службу заявитель обычно приходит лично." },
    ],
    skip: /ВНЖ/,
  },
  investment: {
    title: "Как мы отбираем объекты для инвестиций",
    facts: [
      ["Рост цены", "локация и стадия строительства: на раннем этапе цена у застройщика ниже"],
      ["Доход от аренды", "спрос арендаторов в районе круглый год, а не только в сезон"],
      ["Ликвидность", "объекты, которые проще перепродать в будущем"],
      ["Проверка", "каждый объект проходит юридическую проверку до задатка"],
    ],
    service: "due-diligence",
    serviceLabel: "Как мы проверяем объекты",
    cta: "Подберём объект для инвестиций",
    ctaSub: "Расскажите о бюджете и цели: доход от аренды, перепродажа или будущий переезд. Эксперт AZPO пришлёт подборку.",
    faq: [
      { q: "Как AZPO отбирает инвестиционные объекты?", a: "Специалисты AZPO смотрят на потенциал роста цены и доход от аренды: локацию, ликвидность и стадию строительства." },
      { q: "Можно ли купить на этапе строительства?", a: "Да. У многих застройщиков можно купить квартиру на этапе строительства с рассрочкой до сдачи дома. Условия по конкретному проекту уточнит эксперт AZPO." },
    ],
  },
  exclusive: {
    title: "Почему эти объекты есть только у AZPO",
    lead: (n, from) => `Только у AZPO: ${n}${from}. Продаём по договору с собственником или как владелец. Где есть с чем сравнить, рядом стоят цены похожих квартир в том же комплексе.`,
    description: (n, from) => `Эксклюзивы AZPO: ${n}${from}. Договор с собственником или собственный объект компании, сравнение цены с похожими квартирами в том же комплексе.`,
    empty: "Здесь собираем объекты, которые продаёт только AZPO: по договору с собственником или из собственности компании.",
    facts: [
      ["Договор с собственником", "продажу ведёт только AZPO: цена, показ и торг решаются с хозяином напрямую"],
      ["Наши объекты", "часть квартир компания находит по хорошей цене, выкупает и продаёт сама"],
      ["Цена в сравнении", "на странице объекта видно, сколько просят за похожие квартиры в этом же комплексе"],
      ["Проверка до задатка", "ТАПУ, долги и обременения юристы AZPO смотрят до того, как вы платите"],
    ],
    service: "due-diligence",
    serviceLabel: "Как мы проверяем",
    skip: /новостроек или вторичного/,
    text: [
      { h: "Что такое эксклюзивный объект", p: ["Это квартира, вилла или помещение, которое продаёт только AZPO. С собственником подписан договор, и другие агентства этот объект не предлагают. Или компания купила его сама и теперь продаёт как владелец."] },
      { h: "Почему это выгодно покупателю", p: ["Цена одна, её называет собственник, и её не меняют посредники. На ваше предложение отвечает сам хозяин, без цепочки агентств. И мы первыми знаем, свободен ли объект, поэтому не показываем уже проданное."] },
      { h: "Как читать сравнение цен", p: ["На странице объекта стоит таблица: наша цена и цены похожих квартир в этом же комплексе из открытых объявлений. Рядом указаны площадь, этаж, мебель и вид, чтобы сравнение было честным. Если выгоды по цене нет, таблицу мы не показываем."] },
      { h: "Как купить", p: ["Выберите объект и напишите эксперту. Он согласует показ с собственником, на месте или по видео. До задатка юристы AZPO проверяют ТАПУ, долги и обременения, потом стороны подписывают договор и оформляют переход права в кадастре."] },
    ],
    cta: "Узнавайте о новых эксклюзивах первыми",
    ctaSub: "Такие объекты уходят быстро. Оставьте контакт и бюджет: эксперт AZPO пришлёт новые объекты до того, как они появятся в рекламе.",
    faq: [
      { q: "Что значит «эксклюзив AZPO»?", a: "Это объект, который продаёт только AZPO: собственник подписал с компанией договор или AZPO выкупила объект сама. В других агентствах его купить нельзя." },
      { q: "Почему цена бывает ниже, чем в похожих объявлениях?", a: "Между покупателем и собственником нет цепочки агентств, а часть объектов AZPO покупает по выгодной цене сама. Если объект дешевле из-за этажа или вида, мы пишем об этом прямо на его странице." },
      { q: "Откуда цены в таблице сравнения?", a: "Из открытых объявлений о продаже в том же комплексе с такой же планировкой. У каждой таблицы стоит дата проверки. Это цены предложения, а не сделок." },
      { q: "Можно ли торговаться?", a: "Да. AZPO говорит с собственником напрямую, поэтому ответ на ваше предложение приходит быстро." },
    ],
  },
  hot: {
    title: "Как работают горячие предложения",
    facts: [
      ["Отбор экспертов", "объекты, которые эксперты AZPO отметили как самые выгодные сейчас"],
      ["Подборка меняется", "такие объекты уходят быстро, список обновляется часто"],
      ["Условия сразу", "эксперт подтвердит актуальную цену и наличие объекта"],
    ],
    cta: "Узнать о новых горячих предложениях",
    ctaSub: "Оставьте контакт: эксперт AZPO расскажет об условиях и пришлёт новые предложения, как только они появятся.",
    faq: [
      { q: "Что такое горячее предложение?", a: "Это объект, который эксперты AZPO отметили как один из самых выгодных сейчас, например из-за сниженной цены или особых условий от застройщика или собственника." },
      { q: "Почему условия нужно уточнять у эксперта?", a: "Горячие предложения быстро уходят, а условия могут меняться. Эксперт подтвердит цену и наличие конкретного объекта." },
    ],
  },
};

export const EN: Record<string, Landing> = {
  exclusive: {
    title: "Why only AZPO has these properties",
    lead: (n, from) => `Only at AZPO: ${n}${from}. We sell under a contract with the owner or as the owner. Where there is something to compare with, the prices of similar homes in the same complex are shown next to ours.`,
    description: (n, from) => `AZPO exclusives: ${n}${from}. A contract with the owner or our own property, with the price compared to similar homes in the same complex.`,
    empty: "This page is for properties sold only by AZPO: under a contract with the owner or owned by the company.",
    facts: [
      ["Contract with the owner", "only AZPO runs the sale: the price, viewings and offers are settled with the owner directly"],
      ["Our own properties", "some homes the company finds at a good price, buys and sells itself"],
      ["Price in comparison", "the property page shows what others ask for similar homes in the same complex"],
      ["Checked before the deposit", "AZPO lawyers check the title deed, debts and encumbrances before you pay"],
    ],
    skip: /new build or resale/i,
    text: [
      { h: "What an exclusive property is", p: ["It is an apartment, villa or commercial unit sold only by AZPO. The owner has signed a contract with us and other agencies do not offer it, or the company has bought it and now sells it as the owner."] },
      { h: "Why it is good for the buyer", p: ["There is one price, set by the owner and not changed by middlemen. The owner answers your offer personally, without a chain of agencies. And we are the first to know whether the property is still available, so we do not show what has already been sold."] },
      { h: "How to read the price comparison", p: ["The property page has a table: our price and the prices of similar homes in the same complex from public listings. The area, floor, furniture and view are given next to each price to keep the comparison fair. If there is no price advantage, we do not show the table."] },
      { h: "How to buy", p: ["Choose a property and write to an expert, who will arrange a viewing with the owner, on site or by video. Before the deposit AZPO lawyers check the title deed, debts and encumbrances; then the parties sign the contract and the transfer is registered at the land registry."] },
    ],
    cta: "Be the first to hear about new exclusives",
    ctaSub: "These properties go fast. Leave your contact and budget: an AZPO expert will send new ones before they are advertised.",
    faq: [
      { q: "What does “AZPO exclusive” mean?", a: "It is a property sold only by AZPO: the owner has signed a contract with the company, or AZPO has bought the property itself. Other agencies cannot sell it." },
      { q: "Why can the price be lower than in similar listings?", a: "There is no chain of agencies between the buyer and the owner, and some properties AZPO buys itself at a good price. If a property is cheaper because of its floor or view, we say so on its page." },
      { q: "Where do the prices in the comparison come from?", a: "From public sale listings in the same complex with the same layout. Every table has the date of the check. These are asking prices, not deal prices." },
      { q: "Can I negotiate?", a: "Yes. AZPO talks to the owner directly, so you get an answer to your offer quickly." },
    ],
  },
  citizenship: {
    title: "Citizenship programme terms",
    facts: [
      ["from $400,000", "deed price: one finished property or several, the amounts are added up"],
      ["3 years", "you undertake not to sell the property"],
      ["The whole family", "spouse and children under 18 get citizenship with the investor"],
      ["from 8 months", "the usual time to a passport; the law sets no exact term"],
    ],
    service: "citizenship",
    serviceLabel: "About the programme",
    cta: "We'll find a property for citizenship",
    ctaSub: "Tell us your budget and family: an AZPO expert will send properties that qualify and explain the steps.",
    faq: [
      { q: "How quickly can I get Turkish citizenship by buying property?", a: `Citizenship by investment is the fastest route, with no minimum residence period. ${CITIZEN_TERM_EN}` },
      { q: "What are the requirements for the property?", a: CITIZEN_RULES_EN },
      { q: "Can I buy several apartments worth $400,000 in total?", a: CITIZEN_SEVERAL_EN },
      { q: "Is the value of the property checked?", a: CITIZEN_VALUE_EN },
      { q: "Do I have to give up my current citizenship?", a: "No, Turkey allows dual citizenship." },
    ],
    skip: /citizenship/i,
  },
  "residence-permit": {
    title: "Residence permit through property",
    facts: [
      ["from $200,000", "the home price in the deed: in every city for purchases from 16.10.2023"],
      ["Checked before the deposit", "we check the neighbourhood: some were closed to new permits for foreigners"],
      ["For the family", "the spouse and children get permits on the same property if they are co-owners in the deed"],
      ["Renewal", "the permit is issued for a period and renewed while you own the property"],
    ],
    service: "residence-permit",
    serviceLabel: "How to get a permit",
    cta: "We'll find a property for a residence permit",
    ctaSub: "Tell us your budget and city: an AZPO expert will send suitable properties and check them before the deposit.",
    faq: [
      { q: "How much must a property cost for a Turkish residence permit?", a: RESIDENCE_PRICE_EN },
      { q: "Which Alanya neighbourhoods are closed to residence permits?", a: RESIDENCE_CLOSED_EN },
      { q: "Can my family get residence permits through my property?", a: RESIDENCE_FAMILY_EN },
      { q: "Does a residence permit let me work in Turkey?", a: "No. A property-based residence permit gives the right to live in the country; working requires a separate work permit." },
      { q: "Do I need to come to Turkey to apply?", a: "The purchase can be done remotely under a power of attorney, but applicants usually attend the migration office appointment in person." },
    ],
  },
  investment: {
    title: "How we select investment properties",
    facts: [
      ["Price growth", "location and construction stage: early on, developers' prices are lower"],
      ["Rental income", "tenant demand in the area all year, not only in season"],
      ["Liquidity", "properties that are easier to resell in the future"],
      ["Checks", "every property goes through a legal check before the deposit"],
    ],
    service: "due-diligence",
    serviceLabel: "How we check properties",
    cta: "We'll find an investment property",
    ctaSub: "Tell us your budget and goal: rental income, resale or a future move. An AZPO expert will send a selection.",
    faq: [
      { q: "How does AZPO select investment properties?", a: "AZPO specialists look at the potential for price growth and rental income: location, liquidity and construction stage." },
      { q: "Can I buy off-plan?", a: "Yes. Many developers sell apartments during construction with instalments until completion. An AZPO expert will confirm the terms of a specific project." },
    ],
  },
  hot: {
    title: "How hot offers work",
    facts: [
      ["Picked by experts", "properties AZPO experts have marked as the best deals right now"],
      ["Changes often", "these properties go fast and the list is updated often"],
      ["Terms first", "an expert will confirm the current price and availability"],
    ],
    cta: "Hear about new hot offers",
    ctaSub: "Leave your contact: an AZPO expert will explain the terms and send new offers as soon as they appear.",
    faq: [
      { q: "What is a hot offer?", a: "A property AZPO experts have marked as one of the best deals right now, for example because of a reduced price or special terms from the developer or owner." },
      { q: "Why should I check the terms with an expert?", a: "Hot offers go fast and terms can change. An expert will confirm the price and availability of a specific property." },
    ],
  },
};

/** The landing block of a page across all types, or null for other pages. */
export function landingOf(q: Pick<Query, "feature" | "type" | "complexes">): Landing | null {
  if (!q.feature || q.type || q.complexes) return null;
  return { ru: RU, en: EN, fa: LANDINGS_FA, de: LANDINGS_DE }[curLang()][q.feature] ?? null;
}

/** Questions of a landing in Russian, in the same order as in the other languages (lib/faq finds them by their text). */
export const landingFaqRu = (feature: string) => RU[feature]?.faq ?? [];

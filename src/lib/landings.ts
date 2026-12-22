// Landings across all property types: /turkey[/city]/sale/<feature>/ ("Недвижимость под гражданство").
// Terms and answers come from the citizenship page and the residence-permit service; for Direct ads.

import { isEn } from "./lang";
import type { Query } from "./catalog";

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
}

const RU: Record<string, Landing> = {
  citizenship: {
    title: "Условия программы гражданства",
    facts: [
      ["от $400 000", "стоимость недвижимости: один объект или несколько, желательно по одному договору"],
      ["3 года", "обязательство не продавать недвижимость"],
      ["Вся семья", "супруг и дети до 18 лет получают гражданство вместе с инвестором"],
      ["8+ месяцев", "примерный срок оформления гражданства через инвестиции"],
    ],
    service: "citizenship",
    serviceLabel: "Подробнее о программе",
    cta: "Подберём объект под гражданство",
    ctaSub: "Расскажите о бюджете и составе семьи: эксперт AZPO пришлёт объекты, которые подходят под программу, и расскажет о шагах оформления.",
    faq: [
      { q: "Как быстро можно получить гражданство Турции при покупке недвижимости?", a: "Гражданство через инвестиции — самый быстрый способ: процесс занимает примерно 8+ месяцев. Обязательного срока проживания в Турции нет." },
      { q: "Какие требования к недвижимости под гражданство?", a: "Стоимость не меньше $400 000; объект куплен у гражданина Турции или турецкой компании, без обременений и не использовался раньше для гражданства. Покупатель обязуется не продавать его три года." },
      { q: "Можно ли купить несколько квартир на общую сумму $400 000?", a: "Да, подходит одна или несколько квартир общей стоимостью не меньше $400 000, желательно по одному договору." },
      { q: "Проверяется ли стоимость недвижимости?", a: "Да, стоимость подтверждается обязательным отчётом оценщика, который затем проверяют государственные органы Турции." },
      { q: "Нужно ли отказываться от своего гражданства?", a: "Нет, Турция разрешает двойное гражданство." },
    ],
    skip: /гражданство/i,
  },
  "residence-permit": {
    title: "ВНЖ при покупке недвижимости",
    facts: [
      ["Своё жильё", "квартира или вилла в Турции — основание для вида на жительство"],
      ["Проверка до задатка", "юристы AZPO проверяют оценку и район: часть кварталов закрыта для новых ВНЖ иностранцев"],
      ["Для семьи", "как правило, супруг и несовершеннолетние дети собственника тоже могут оформить ВНЖ"],
      ["Продление", "ВНЖ выдаётся на срок и продлевается, пока недвижимость в собственности"],
    ],
    service: "residence-permit",
    serviceLabel: "Как оформить ВНЖ",
    cta: "Подберём объект под ВНЖ",
    ctaSub: "Расскажите о бюджете и городе: эксперт AZPO пришлёт объекты, которые подходят для вида на жительство, и проверит их до задатка.",
    faq: [
      { q: "Можно ли получить ВНЖ при покупке любой недвижимости?", a: "Нет. К объекту есть требования по оценочной стоимости, а часть кварталов закрыта для новых ВНЖ иностранцев. Требования меняются, поэтому объект нужно проверять до покупки, а не после." },
      { q: "Могут ли члены семьи получить ВНЖ по моей недвижимости?", a: "Как правило, супруг и несовершеннолетние дети собственника тоже могут оформить вид на жительство. Перечень документов для семьи уточнит специалист AZPO." },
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

const EN: Record<string, Landing> = {
  citizenship: {
    title: "Citizenship programme terms",
    facts: [
      ["from $400,000", "property value: one property or several, preferably under one contract"],
      ["3 years", "you undertake not to sell the property"],
      ["The whole family", "spouse and children under 18 get citizenship with the investor"],
      ["8+ months", "approximate time to get citizenship by investment"],
    ],
    service: "citizenship",
    serviceLabel: "About the programme",
    cta: "We'll find a property for citizenship",
    ctaSub: "Tell us your budget and family: an AZPO expert will send properties that qualify and explain the steps.",
    faq: [
      { q: "How quickly can I get Turkish citizenship by buying property?", a: "Citizenship by investment is the fastest route: the process takes about 8+ months. There is no minimum residence period." },
      { q: "What are the requirements for the property?", a: "It must be worth at least $400,000, be bought from a Turkish citizen or a Turkish company, be free of encumbrances and not have been used for citizenship before. You undertake not to sell it for three years." },
      { q: "Can I buy several apartments worth $400,000 in total?", a: "Yes, one or several apartments with a total value of at least $400,000 qualify, preferably under one contract." },
      { q: "Is the value of the property checked?", a: "Yes, it is confirmed by a mandatory valuation report, which is then reviewed by the Turkish authorities." },
      { q: "Do I have to give up my current citizenship?", a: "No, Turkey allows dual citizenship." },
    ],
    skip: /citizenship/i,
  },
  "residence-permit": {
    title: "Residence permit through property",
    facts: [
      ["Your own home", "an apartment or villa in Turkey is a basis for a residence permit"],
      ["Checked before the deposit", "AZPO lawyers check the valuation and the area: some neighbourhoods are closed to new permits"],
      ["For the family", "as a rule, the owner's spouse and minor children can also apply"],
      ["Renewal", "the permit is issued for a period and renewed while you own the property"],
    ],
    service: "residence-permit",
    serviceLabel: "How to get a permit",
    cta: "We'll find a property for a residence permit",
    ctaSub: "Tell us your budget and city: an AZPO expert will send suitable properties and check them before the deposit.",
    faq: [
      { q: "Can I get a residence permit with any property?", a: "No. There are requirements for the appraised value, and some neighbourhoods are closed to new residence permits for foreigners. The rules change, so the property should be checked before the purchase, not after." },
      { q: "Can my family get residence permits through my property?", a: "As a rule, the owner's spouse and minor children can also apply. An AZPO specialist will confirm the list of documents for your family." },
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
  return (isEn() ? EN : RU)[q.feature] ?? null;
}

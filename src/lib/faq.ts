// The «Вопросы и ответы» page: questions by topic. Most answers come from the service pages and landings,
// so each answer lives in one place; the rest are written here. Not in English yet.
import { tr, withLang } from "./lang";
import { landingFaqRu, landingOf } from "./landings";
import { R } from "./routes";
import { SERVICE_BY_SLUG, faqRu } from "./services";
import { transferFaq } from "./transfer";

type QA = { q: string; a: string };

export interface FaqTopic {
  id: string;
  name: string;
  items: QA[];
  more: [string, string];
}

/** Questions found by their Russian text, in the order of the patterns, taken from the list of the page's language. */
const pick = (ru: QA[], list: QA[], ...res: RegExp[]) => res.map((re) => list[ru.findIndex((f) => re.test(f.q))]).filter((f): f is QA => Boolean(f));
const svc = (slug: string, ...res: RegExp[]) => pick(faqRu(slug), SERVICE_BY_SLUG[slug]?.faq ?? [], ...res);
const landing = (feature: string, ...res: RegExp[]) => pick(landingFaqRu(feature), landingOf({ feature })?.faq ?? [], ...res);

export function faqTopics(): FaqTopic[] {
  return [
    {
      id: "purchase",
      name: tr("Покупка", "Buying"),
      items: [
        ...svc("legal-consultation", /иностранец/),
        ...svc("online-viewing", /без поездки/),
        ...svc("legal-consultation", /доверенности/, /переводчик/),
        ...svc("due-diligence", /ТАПУ/, /кат иртифакы/, /искан/),
      ],
      more: [tr("Покупка по шагам", "Buying step by step"), R.guide],
    },
    {
      id: "taxes",
      name: tr("Расходы и налоги", "Costs and taxes"),
      items: [
        {
          q: tr("Какие расходы есть при покупке, кроме цены объекта?", "What does a purchase cost on top of the price?"),
          a: tr("Основной платёж — сбор за регистрацию права собственности (ТАПУ), 4% от стоимости, указанной в сделке; по закону он делится между покупателем и продавцом, но на практике его часто оплачивает покупатель. Дополнительно оплачиваются перевод и нотариус, обязательная страховка от землетрясений DASK и подключение коммунальных услуг. Точный расчёт расходов специалист AZPO сделает для выбранного объекта.", "The main payment is the title deed (TAPU) fee, 4% of the price declared in the deal; by law it is split between the buyer and the seller, but in practice the buyer often pays it. On top come translation and the notary, the compulsory DASK earthquake insurance and connecting the utilities. An AZPO specialist will calculate the exact costs for the property you choose."),
        },
        ...svc("legal-consultation", /налоги/),
        {
          q: tr("Нужно ли платить налог на недвижимость каждый год?", "Is there a property tax every year?"),
          a: tr("Да. Владелец платит ежегодный налог на недвижимость в муниципалитет: небольшой процент от кадастровой стоимости, обычно двумя частями в году. Сумму для конкретного объекта подскажет специалист AZPO.", "Yes. The owner pays an annual property tax to the municipality: a small percentage of the cadastral value, usually in two parts a year. An AZPO specialist will tell you the amount for a particular property."),
        },
        ...svc("due-diligence", /долги/),
        ...svc("after-sales", /счета/),
        ...svc("sell-property", /налог/),
      ],
      more: [tr("Калькулятор расходов на покупку", "Purchase cost calculator"), R.guidePage("costs")],
    },
    {
      id: "residence-permit",
      name: tr("ВНЖ", "Residence permit"),
      items: SERVICE_BY_SLUG["residence-permit"]?.faq ?? [],
      more: [tr("ВНЖ при покупке недвижимости", "Residence permit through property"), R.service("residence-permit")],
    },
    {
      id: "citizenship",
      name: tr("Гражданство", "Citizenship"),
      items: landing("citizenship", /быстро/, /требования/, /несколько/, /стоимость/, /отказываться/),
      more: [tr("Гражданство за инвестиции", "Citizenship by investment"), R.service("citizenship")],
    },
    {
      id: "payment",
      name: tr("Рассрочка и оплата", "Instalments and payment"),
      items: [
        {
          q: tr("Можно ли купить недвижимость в Турции в рассрочку?", "Can I buy property in Turkey in instalments?"),
          a: tr("Да, рассрочку дают застройщики на квартиры в строящихся домах, обычно до сдачи дома. Первый взнос и срок у каждого проекта свои. На вторичном рынке рассрочка бывает редко, только по договорённости с продавцом.", "Yes, developers offer instalments on flats in buildings under construction, usually until completion. Each project has its own down payment and term. On the resale market instalments are rare and only by agreement with the seller."),
        },
        ...landing("investment", /строительства/),
        {
          q: tr("Дают ли турецкие банки ипотеку иностранцам?", "Do Turkish banks give mortgages to foreigners?"),
          a: tr("Некоторые банки кредитуют иностранцев, но ставки по кредитам в лирах высокие. Поэтому чаще покупают за свои средства или в рассрочку от застройщика. Актуальные условия уточняйте в банке.", "Some banks lend to foreigners, but rates on lira loans are high. So people usually buy with their own money or in instalments from the developer. Ask the bank for its current terms."),
        },
        {
          q: tr("В какой валюте указаны цены?", "What currency are prices in?"),
          a: tr("Застройщики и продавцы обычно называют цену в евро или долларах. На сайте можно переключить валюту: пересчёт примерный, по текущему курсу. Точную сумму к оплате эксперт AZPO подтвердит по конкретному объекту.", "Developers and sellers usually quote prices in euros or dollars. You can switch the currency on the site: the conversion is approximate, at the current rate. An AZPO expert will confirm the exact amount for a particular property."),
        },
        ...svc("due-diligence", /задаток/),
      ],
      more: [tr("Новостройки от застройщиков", "New builds from developers"), R.complexes],
    },
    {
      id: "viewing",
      name: tr("Просмотр объектов", "Viewing properties"),
      items: [
        ...svc("viewing-tour", /дней/, /семьёй/, /Обязательно/, /документы/),
        ...svc("online-viewing", /Какие объекты/, /родственников/),
      ],
      more: [tr("Ознакомительный тур", "Viewing trip"), R.service("viewing-tour")],
    },
    {
      id: "after",
      name: tr("После покупки", "After the purchase"),
      items: [
        ...svc("after-sales", /сдавать/, /обставить/, /принять/),
        ...svc("sell-property", /не приезжая/, /не через AZPO/),
      ],
      more: [tr("Сервис после покупки", "After-sales service"), R.service("after-sales")],
    },
    {
      id: "transfer",
      name: tr("Трансфер", "Transfer"),
      items: pick(withLang("ru", transferFaq), transferFaq(), /задержится/, /найти водителя/, /Сколько стоит/, /детские кресла/, /обратную/),
      more: [tr("VIP-трансфер", "VIP transfer"), R.transfer],
    },
  ];
}

// The «Вопросы и ответы» page: questions by topic. Most answers come from the service pages and landings,
// so each answer lives in one place; the rest are written here. Russian only for now.
import { landingOf } from "./landings";
import { R } from "./routes";
import { SERVICE_BY_SLUG } from "./services";
import { transferFaq } from "./transfer";

type QA = { q: string; a: string };

export interface FaqTopic {
  id: string;
  name: string;
  items: QA[];
  more: [string, string];
}

/** Questions of a list whose text matches, in the order of the patterns. */
const pick = (list: QA[], ...res: RegExp[]) => res.map((re) => list.find((f) => re.test(f.q))).filter((f): f is QA => Boolean(f));
const svc = (slug: string, ...res: RegExp[]) => pick(SERVICE_BY_SLUG[slug]?.faq ?? [], ...res);
const landing = (feature: string, ...res: RegExp[]) => pick(landingOf({ feature })?.faq ?? [], ...res);

export function faqTopics(): FaqTopic[] {
  return [
    {
      id: "purchase",
      name: "Покупка",
      items: [
        ...svc("legal-consultation", /иностранец/),
        ...svc("online-viewing", /без поездки/),
        ...svc("legal-consultation", /доверенности/, /переводчик/),
        ...svc("due-diligence", /ТАПУ/, /кат иртифакы/, /искан/),
      ],
      more: ["Консультация юриста", R.service("legal-consultation")],
    },
    {
      id: "taxes",
      name: "Расходы и налоги",
      items: [
        {
          q: "Какие расходы есть при покупке, кроме цены объекта?",
          a: "Основной платёж — сбор за регистрацию права собственности (ТАПУ), 4% от стоимости, указанной в сделке; по закону он делится между покупателем и продавцом, но на практике его часто оплачивает покупатель. Дополнительно оплачиваются перевод и нотариус, обязательная страховка от землетрясений DASK и подключение коммунальных услуг. Точную смету специалист AZPO рассчитает для выбранного объекта.",
        },
        ...svc("legal-consultation", /налоги/),
        {
          q: "Нужно ли платить налог на недвижимость каждый год?",
          a: "Да. Владелец платит ежегодный налог на недвижимость в муниципалитет: небольшой процент от кадастровой стоимости, обычно двумя частями в году. Сумму для конкретного объекта подскажет специалист AZPO.",
        },
        ...svc("due-diligence", /долги/),
        ...svc("after-sales", /счета/),
        ...svc("sell-property", /налог/),
      ],
      more: ["Консультация юриста", R.service("legal-consultation")],
    },
    {
      id: "residence-permit",
      name: "ВНЖ",
      items: SERVICE_BY_SLUG["residence-permit"]?.faq ?? [],
      more: ["ВНЖ при покупке недвижимости", R.service("residence-permit")],
    },
    {
      id: "citizenship",
      name: "Гражданство",
      items: landing("citizenship", /быстро/, /требования/, /несколько/, /стоимость/, /отказываться/),
      more: ["Гражданство за инвестиции", R.service("citizenship")],
    },
    {
      id: "payment",
      name: "Рассрочка и оплата",
      items: [
        {
          q: "Можно ли купить недвижимость в Турции в рассрочку?",
          a: "Да, рассрочку дают застройщики на квартиры в строящихся домах, обычно до сдачи дома. Первый взнос и срок у каждого проекта свои. На вторичном рынке рассрочка бывает редко, только по договорённости с продавцом.",
        },
        ...landing("investment", /строительства/),
        {
          q: "Дают ли турецкие банки ипотеку иностранцам?",
          a: "Некоторые банки кредитуют иностранцев, но ставки по кредитам в лирах высокие. Поэтому чаще покупают за свои средства или в рассрочку от застройщика. Актуальные условия уточняйте в банке.",
        },
        {
          q: "В какой валюте указаны цены?",
          a: "Застройщики и продавцы обычно называют цену в евро или долларах. На сайте можно переключить валюту: пересчёт примерный, по текущему курсу. Точную сумму к оплате эксперт AZPO подтвердит по конкретному объекту.",
        },
        ...svc("due-diligence", /задаток/),
      ],
      more: ["Новостройки от застройщиков", R.complexes],
    },
    {
      id: "viewing",
      name: "Просмотр объектов",
      items: [
        ...svc("viewing-tour", /дней/, /семьёй/, /Обязательно/, /документы/),
        ...svc("online-viewing", /Какие объекты/, /родственников/),
      ],
      more: ["Ознакомительный тур", R.service("viewing-tour")],
    },
    {
      id: "after",
      name: "После покупки",
      items: [
        ...svc("after-sales", /сдавать/, /обставить/, /принять/),
        ...svc("sell-property", /не приезжая/, /не через AZPO/),
      ],
      more: ["Сервис после покупки", R.service("after-sales")],
    },
    {
      id: "transfer",
      name: "Трансфер",
      items: pick(transferFaq(), /задержится/, /найти водителя/, /Сколько стоит/, /детские кресла/, /обратную/),
      more: ["VIP-трансфер", R.transfer],
    },
  ];
}

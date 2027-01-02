// Texts of the citizenship page (/services/citizenship/) and its example of the costs of a $400 000 purchase.
import { CITIZENSHIP_FA } from "./fa/citizenship";
import { CITIZENSHIP_DE } from "./de/citizenship";
import { CITIZENSHIP_USD, purchaseCosts, roundEstimate, type CostKey, type PerEur } from "./guide/costs";
import { CITIZEN_RULES_EN, CITIZEN_RULES_RU, CITIZEN_SEVERAL_EN, CITIZEN_SEVERAL_RU, CITIZEN_TERM_EN, CITIZEN_TERM_RU, CITIZEN_VALUE_EN, CITIZEN_VALUE_RU } from "./legal";
import { type Lang, locale } from "@/lib/lang";
import { withCur } from "@/lib/format";

/** State payments per person, lira: the residence card in 2027 (Göç İdaresi) and the citizenship application (NVİ: 2026, the new amount is not out yet). */
export const CARD_FEE = 1232;
export const APPLICATION_FEE = 135.45;

/** The example: a finished 100 m² flat for $400 000 and a family of three. */
export const EXAMPLE = { price: CITIZENSHIP_USD, area: 100, people: 3 } as const;
const EXAMPLE_KEYS = ["deed", "office", "valuation", "certificate", "translator", "papers", "dask", "utilities"] as const satisfies readonly CostKey[];
export type ExampleKey = (typeof EXAMPLE_KEYS)[number] | "people";

/** What the purchase costs on top of the price, dollars. The deed fee runs from the buyer's own half to both halves. */
export function citizenshipExample(r: PerEur): { rows: { key: ExampleKey; min: number; max: number }[]; min: number; max: number } {
  const input = { price: EXAMPLE.price / r.USD, area: EXAMPLE.area, isNew: false, remote: false, citizenship: true };
  const half = purchaseCosts({ ...input, wholeFee: false }, r.TRY).rows;
  const whole = purchaseCosts({ ...input, wholeFee: true }, r.TRY).rows;
  const rows: { key: ExampleKey; min: number; max: number }[] = EXAMPLE_KEYS.map((key) => ({
    key,
    min: half.find((x) => x.key === key)!.min * r.USD,
    max: whole.find((x) => x.key === key)!.max * r.USD,
  }));
  const people = (EXAMPLE.people * (CARD_FEE + APPLICATION_FEE) * r.USD) / r.TRY;
  rows.push({ key: "people", min: people, max: people });
  return { rows, min: rows.reduce((s, x) => s + x.min, 0), max: rows.reduce((s, x) => s + x.max, 0) };
}

/** "$8 000–16 000", "$540". */
export function usdRange(min: number, max: number, lang: Lang): string {
  const f = (n: number) => roundEstimate(n).toLocaleString(locale(lang));
  if (lang !== "ru" && lang !== "en") return withCur(f(min) === f(max) ? f(min) : `${f(min)}–${f(max)}`, "USD", lang);
  return f(min) === f(max) ? `$${f(min)}` : `$${f(min)}–${f(max)}`;
}

const RU = {
  EXPERT_POINTS: [
    "Работаем в Турции с 2003 года",
    "Офисы в Алании и Анталии",
    "Свой юрист в офисе",
    "Проверка объекта и документов до задатка",
    "Свой трансфер на показы и на сделку",
    "Обслуживание после покупки",
  ],
  GIVES: [
    { t: "Гражданство для семьи", d: "Вместе с инвестором гражданство получают супруг и дети до 18 лет, отдельная покупка им не нужна." },
    { t: "Образование", d: "Дети учатся в турецких школах и поступают в вузы на тех же условиях, что и граждане Турции." },
    { t: "Работа и бизнес", d: "Работать и вести дело можно без разрешения на работу." },
    { t: "Медицина", d: "Государственная медицина и страхование, как у всех граждан." },
    { t: "Недвижимость без ограничений", d: "На гражданина Турции не действуют запреты и лимиты для иностранцев." },
    { t: "Жизнь без продления ВНЖ", d: "Гражданство бессрочно даёт право жить в стране: не нужны ни карта, ни страховка для неё." },
  ],
  WAYS: [
    { h: "За инвестиции", d: "Без срока проживания и без экзамена по языку.", months: 8, label: "от 8 месяцев до паспорта" },
    { h: "Через брак с гражданином Турции", months: 36, label: "3 года до заявления" },
    { h: "После 5 лет жизни в Турции", d: "Без долгих выездов, с доходом и знанием турецкого.", months: 60, label: "5 лет до заявления" },
    { h: "По происхождению", d: "Если мать или отец граждане Турции. Само рождение в Турции гражданства не даёт." },
  ],
  INVEST: [
    "Недвижимость от $400 000",
    "Вклад в турецком банке от $500 000",
    "Вложения в бизнес от $500 000",
    "50 рабочих мест для граждан Турции",
    "Государственные облигации от $500 000",
    "Паи фондов недвижимости или венчурных фондов от $500 000",
    "Взносы в пенсионную систему от $500 000",
  ],
  FIT: {
    yes: [
      ["Квартира", "или другое помещение с отдельным ТАПУ"],
      ["Дом с участком", "земля и построенный на ней дом"],
      ["Несколько объектов", "готовые: их суммы складываются"],
      ["Строящаяся квартира", "вся сумма в одном договоре у нотариуса и оплачена заранее"],
    ],
    no: [
      ["Пустая земля", "участок без дома и сельхозземля"],
      ["Доля в объекте", "даже если второй владелец ваш супруг"],
      ["Объект иностранца", "или проданный им турецкому владельцу меньше трёх лет назад"],
      ["Уже использован", "по этому объекту гражданство получали раньше"],
    ],
  },
  STEPS: [
    ["Подбор и проверка", "Проверяем цену, собственника и историю объекта в кадастре до задатка."],
    ["Номер, счёт и оценка", "Вы получаете налоговый номер и счёт в банке. Оценщик с лицензией SPK готовит отчёт, справка об оценке действует 12 месяцев."],
    ["Обмен валюты и оплата", "Банк покупает вашу валюту и выдаёт справку (DAB). Деньги уходят продавцу через банк."],
    ["ТАПУ с запретом продажи", "Право собственности записывают на инвестора вместе с обязательством не продавать объект 3 года."],
    ["Справка о соответствии", "Кадастр проверяет цену, платежи и оценку и подтверждает, что вложение подходит."],
    ["ВНЖ инвестора", "Вы лично подаёте на вид на жительство, он нужен на время оформления."],
    ["Заявление на гражданство", "Документы подаёте лично в службу гражданства. Окончательное решение принимает Президент Турции."],
  ],
  DOCS: [
    ["Загранпаспорт", "с заверенным переводом"],
    ["Семейные свидетельства", "о рождении, браке или разводе, с заверенным переводом"],
    ["Справка об отсутствии судимости", "не старше 6 месяцев"],
    ["Справка о соответствии и карта ВНЖ", "вы получите их на шагах 5 и 6"],
    ["Анкета Vat-4", "с вашей подписью"],
    ["Квитанция за заявление", "135,45 ₺ за каждого человека по тарифу 2026 года, новый ещё не объявили"],
  ],
  COSTS: {
    deed: ["Сбор за ТАПУ", "2%, если вы платите свою половину, 4%, если платите за обе стороны"],
    office: ["Услуги кадастра", "тариф 2027 года для сделки с иностранцем"],
    valuation: ["Оценка для гражданства", "квартира меньше 150 м²"],
    certificate: ["Справка об обмене валюты", "зависит от банка"],
    translator: ["Переводчик на сделке", "присяжный, обязателен"],
    papers: ["Перевод паспорта и нотариус", "на одного покупателя"],
    dask: ["Страховка от землетрясений DASK", "на год, 100 м²"],
    utilities: ["Вода и электричество на ваше имя", "договоры и депозиты"],
    people: ["Карты ВНЖ и заявления на гражданство", "на троих, без пошлины за ВНЖ"],
  } satisfies Record<ExampleKey, [string, string]>,
  /** The same costs in five groups, for the drawing. */
  COST_GROUPS: [
    ["Сбор за ТАПУ: 2% за себя или 4% за обе стороны", ["deed"]],
    ["Кадастр, оценка и справка банка", ["office", "valuation", "certificate"]],
    ["Вода, электричество и страховка", ["utilities", "dask"]],
    ["Переводчик и нотариус", ["translator", "papers"]],
    ["Карты ВНЖ и заявления на троих", ["people"]],
  ] as [string, ExampleKey[]][],
  FAQ: [
    ["Как быстро можно получить гражданство Турции?", `Гражданство за инвестиции самый быстрый путь. ${CITIZEN_TERM_RU} Общий порядок требует 5 лет жизни в Турции, а через брак подать заявление можно через 3 года.`],
    ["Сколько стоит гражданство Турции за недвижимость?", "Главная сумма, от $400 000, остаётся в вашей недвижимости. Сверх цены платят сбор за ТАПУ, услуги кадастра, оценку, обмен валюты и переводы: обычно это 2–5% цены. Подробный пример есть выше на этой странице."],
    ["Могут ли россияне получить гражданство Турции за недвижимость?", "Да. Граждане России, Казахстана и большинства других стран подают заявление на общих условиях. По недвижимости не могут подать только граждане Сирии, потому что им запрещено покупать её в Турции."],
    ["Есть ли требования к недвижимости?", CITIZEN_RULES_RU],
    ["Можно ли купить несколько квартир на общую сумму $400 000?", CITIZEN_SEVERAL_RU],
    ["Проверяется ли стоимость недвижимости?", CITIZEN_VALUE_RU],
    ["Можно ли записать квартиру на супруга или на двоих?", "Для гражданства нет. Засчитывают только объекты, которые целиком записаны на самого инвестора: доля или покупка на имя супруга в сумму не входит. Супруг всё равно получит гражданство вместе с вами."],
    ["Как получить гражданство Турции для детей?", "Дети до 18 лет получают гражданство вместе с родителем-инвестором. Взрослого ребёнка включают, только если он на иждивении и это подтверждено документами. Если ребёнку исполнится 18, пока дело рассматривают, он считается взрослым, поэтому с подачей лучше не ждать."],
    ["Могут ли родители инвестора получить гражданство?", "По вашей инвестиции нет: закон говорит только о супруге и детях. Родители могут оформить вид на жительство на общих условиях."],
    ["Нужно ли приезжать в Турцию?", "Да. Купить объект можно по доверенности, но справку о соответствии, ВНЖ и заявление на гражданство инвестор оформляет лично."],
    ["Нужно ли жить в Турции и учить турецкий?", "Для гражданства за инвестиции нет ни минимального срока проживания, ни экзамена по языку. Оба условия действуют, если получать гражданство в общем порядке, после 5 лет жизни в стране."],
    ["Чем ВНЖ отличается от гражданства?", "ВНЖ даёт право жить в Турции ограниченный срок, его нужно продлевать, и работать по нему нельзя. Гражданство бессрочное и даёт все права гражданина. По недвижимости ВНЖ возможен от $200 000, гражданство от $400 000."],
    ["Нужно ли отказываться от старого гражданства?", "Турция этого не требует. Правила вашей страны могут быть другими: россиянин обязан уведомить МВД о втором гражданстве, а Казахстан двойное гражданство не признаёт."],
    ["Когда можно продать недвижимость?", "Через 3 года после записи в ТАПУ. Гражданство при этом сохраняется. Раньше продать объект не позволит запись о запрете в кадастре."],
  ],
};

export type CitizenshipTexts = Omit<typeof RU, "WAYS"> & { WAYS: { h: string; d?: string; months?: number; label?: string }[] };

const EN: CitizenshipTexts = {
  EXPERT_POINTS: [
    "Working in Turkey since 2003",
    "Offices in Alanya and Antalya",
    "Our own lawyer in the office",
    "Property and documents checked before the deposit",
    "Our own transfer to viewings and the deal",
    "Service after the purchase",
  ],
  GIVES: [
    { t: "Citizenship for the family", d: "The spouse and children under 18 get citizenship together with the investor, with no separate purchase." },
    { t: "Education", d: "Children study at Turkish schools and enter universities on the same terms as Turkish citizens." },
    { t: "Work and business", d: "You can work and run a business without a work permit." },
    { t: "Healthcare", d: "Public healthcare and insurance, like every citizen." },
    { t: "Property without limits", d: "The bans and limits for foreign buyers do not apply to a Turkish citizen." },
    { t: "No permits to renew", d: "Citizenship gives the right to live in the country for good: no residence card and no insurance for it." },
  ],
  WAYS: [
    { h: "By investment", d: "With no residence period and no language exam.", months: 8, label: "from 8 months to a passport" },
    { h: "Through marriage to a Turkish citizen", months: 36, label: "3 years before you apply" },
    { h: "After 5 years of living in Turkey", d: "Without long absences, with an income and some Turkish.", months: 60, label: "5 years before you apply" },
    { h: "By descent", d: "If your mother or father is a Turkish citizen. Being born in Turkey does not give citizenship by itself." },
  ],
  INVEST: [
    "Property from $400,000",
    "A deposit in a Turkish bank from $500,000",
    "Investment in a business from $500,000",
    "50 jobs for Turkish citizens",
    "Government bonds from $500,000",
    "Units of real estate or venture capital funds from $500,000",
    "Pension system contributions from $500,000",
  ],
  FIT: {
    yes: [
      ["Apartment", "or another unit with its own title deed"],
      ["House with land", "a plot and the building on it"],
      ["Several properties", "finished ones: their amounts are added up"],
      ["Under construction", "the whole amount in one notarised contract, paid in advance"],
    ],
    no: [
      ["Empty land", "a plot without a building, agricultural land"],
      ["A share", "even if the other owner is your spouse"],
      ["Owned by a foreigner", "or sold by one to a Turkish owner less than three years ago"],
      ["Already used", "someone has got citizenship through this property"],
    ],
  },
  STEPS: [
    ["Selection and checks", "We check the price, the owner and the property's history at the land registry before the deposit."],
    ["Tax number, account, valuation", "You get a tax number and a bank account. An appraiser licensed by the SPK prepares the report; the valuation certificate is valid for 12 months."],
    ["Currency exchange and payment", "The bank buys your currency and issues a certificate (DAB). The money goes to the seller through the bank."],
    ["Title deed with a ban on selling", "The property is registered to the investor together with the undertaking not to sell it for 3 years."],
    ["Certificate of conformity", "The land registry checks the price, the payments and the valuation and confirms that the investment qualifies."],
    ["Investor's residence permit", "You apply for a residence permit in person; it is needed while citizenship is processed."],
    ["Citizenship application", "You file the documents with the citizenship office in person. The President of Turkey makes the final decision."],
  ],
  DOCS: [
    ["Passport", "with a certified translation"],
    ["Family certificates", "birth, marriage or divorce, with a certified translation"],
    ["Criminal record certificate", "no older than 6 months"],
    ["Certificate of conformity and residence card", "you get them at steps 5 and 6"],
    ["Form Vat-4", "with your signature"],
    ["Receipt for the application", "TRY 135.45 per person by the 2026 tariff, the new one is not announced yet"],
  ],
  COSTS: {
    deed: ["Title deed fee", "2% if you pay your own half, 4% if you pay for both sides"],
    office: ["Land registry services", "the 2027 tariff for a deal with a foreigner"],
    valuation: ["Valuation for citizenship", "an apartment under 150 m²"],
    certificate: ["Currency exchange certificate", "depends on the bank"],
    translator: ["Interpreter at the deal", "sworn, required"],
    papers: ["Passport translation and notary", "for one buyer"],
    dask: ["Earthquake insurance (DASK)", "for a year, 100 m²"],
    utilities: ["Water and electricity in your name", "contracts and deposits"],
    people: ["Residence cards and citizenship applications", "for three people, without the residence fee"],
  },
  COST_GROUPS: [
    ["Title deed fee: 2% for yourself or 4% for both sides", ["deed"]],
    ["Land registry, valuation and the bank certificate", ["office", "valuation", "certificate"]],
    ["Water, electricity and insurance", ["utilities", "dask"]],
    ["Interpreter and notary", ["translator", "papers"]],
    ["Residence cards and applications for three", ["people"]],
  ],
  FAQ: [
    ["How quickly can I get Turkish citizenship?", `Citizenship by investment is the fastest route. ${CITIZEN_TERM_EN} The general route requires 5 years of living in Turkey, and through marriage you can apply after 3 years.`],
    ["How much does Turkish citizenship by investment cost?", "The main amount, from $400,000, stays in your property. On top of the price you pay the title deed fee, land registry services, the valuation, currency exchange and translations: usually 2–5% of the price. There is a detailed example above on this page."],
    ["Who can apply for Turkish citizenship by buying property?", "Citizens of most countries can apply on the same terms. Only citizens of Syria cannot apply through property, because they are not allowed to buy it in Turkey."],
    ["Are there requirements for the property?", CITIZEN_RULES_EN],
    ["Can I buy several apartments worth $400,000 in total?", CITIZEN_SEVERAL_EN],
    ["Is the value of the property checked?", CITIZEN_VALUE_EN],
    ["Can the property be registered to my spouse or to both of us?", "Not for citizenship. Only properties registered entirely to the investor count: a share or a purchase in the spouse's name is not included in the amount. Your spouse still gets citizenship together with you."],
    ["How do children get Turkish citizenship?", "Children under 18 get citizenship together with the investing parent. An adult child is included only if they are dependent and this is confirmed by documents. A child who turns 18 while the application is being processed is treated as an adult, so it is better not to delay."],
    ["Can the investor's parents get citizenship?", "Not through your investment: the law mentions only the spouse and children. Parents can apply for a residence permit on the general terms."],
    ["Do I need to come to Turkey?", "Yes. The property can be bought under a power of attorney, but the investor obtains the certificate of conformity, the residence permit and files the citizenship application in person."],
    ["Do I have to live in Turkey or learn Turkish?", "Citizenship by investment has no minimum residence period and no language exam. Both conditions apply to the general route, after 5 years of living in the country."],
    ["What is the difference between a residence permit and citizenship?", "A residence permit lets you live in Turkey for a limited period, has to be renewed and does not allow you to work. Citizenship is permanent and gives all the rights of a citizen. Through property, a residence permit is possible from $200,000 and citizenship from $400,000."],
    ["Do I have to give up my current citizenship?", "Turkey does not require it. The rules of your own country may differ: some countries do not allow dual citizenship or ask you to report it, so check before you apply."],
    ["When can I sell the property?", "Three years after the entry in the title deed. You keep your citizenship. Before that, the ban recorded at the land registry does not let you sell."],
  ],
};

export const CITIZENSHIP: Record<Lang, CitizenshipTexts> = { ru: RU, en: EN, fa: CITIZENSHIP_FA, de: CITIZENSHIP_DE };

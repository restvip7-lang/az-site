// Russian texts of the price pages. Every price is counted from the catalogue; laws and tariffs come from the buyer's guide.
import { eur, objectsN, price, times } from "../city-pages/ru";
import { routes } from "../routes";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR } from "./market";
import type { Cell, PlaceRow, PriceCtx, PriceTexts, SeaRow } from "./index";
import type { PriceCity, PriceSlug } from "./slugs";

const R = routes("ru");
const pct = (n: number) => `${Math.abs(n).toLocaleString("ru-RU")}%`;
const some = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const about = (c: Cell | null) => (c ? `${c.from ? "от " : ""}${eur(c.eur)}` : null);
const mln = (n: number) => `${(n / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} млн`;

/** "Квартира 1+1 в Алании обычно стоит около 98 000 €, в Анталии около 120 000 €." */
const inBoth = (c: PriceCtx, k: "one" | "two", what: string) => {
  const { alanya: a, antalya: b } = c.city;
  return a[k] && b[k] && `${what} в Алании обычно стоит около ${eur(a[k].eur)}, в Анталии около ${eur(b[k].eur)}.`;
};
const layouts = (c: PriceCtx) => c.layouts.slice(0, 3).map((r) => `${r.layout} около ${eur(r.median)}`).join(", ");
const spread = (c: PriceCtx, where = "") =>
  c.low && c.high && `Дешевле всего метр ${where}${c.low.in}, около ${eur(c.low.m2!)}, дороже всего ${c.high.in}, около ${eur(c.high.m2!)}: разница в ${times(c.high.m2!, c.low.m2!)} раза.`;
const sea = (rows: SeaRow[], where: string) =>
  rows.length > 0 && `${where} до 500 метров от моря метр обычно стоит около ${eur(rows[0].m2)}, дальше 2,5 км около ${eur(rows[rows.length - 1].m2)}.`;
const cheapest = (rows: PlaceRow[]) => [...rows].filter((r) => r.one && !r.one.from).sort((a, b) => a.one!.eur - b.one!.eur).slice(0, 3);
const costs = (c: PriceCtx) =>
  c.costs && `К цене готовой квартиры за ${eur(c.costs.price)} добавьте примерно ${(Math.round(c.costs.min / 100) * 100).toLocaleString("ru-RU")}\u2060–\u2060${eur(Math.round(c.costs.max / 100) * 100)}. Сюда входят сбор за ТАПУ 4%, услуги кадастра, переводчик, страховка и подключение воды и света.`;
const roubles = (c: PriceCtx, where: string) => {
  const r = c.layouts.slice(0, 2);
  return c.rub && r.length > 1 && {
    q: `Сколько стоит квартира ${where} в рублях?`,
    a: `По курсу Банка России на ${c.date} обычная квартира ${r[0].layout} стоит около ${mln(r[0].median * c.rub.EUR)} ₽, ${r[1].layout} около ${mln(r[1].median * c.rub.EUR)} ₽. В тенге это примерно ${mln((r[0].median * c.rub.EUR) / c.rub.KZT)} и ${mln((r[1].median * c.rub.EUR) / c.rub.KZT)} ₸. Валюту всех цен можно переключить в верхней части страницы.`,
  };
};
const falling = () => ({
  q: "Падают ли цены на недвижимость в Турции?",
  a: `В ценниках нет. По индексу Центрального банка Турции за год к ноябрю 2026 года жильё подорожало на ${pct(INDEX_YEAR.turkey)} в лирах и примерно на ${pct(INDEX_YEAR_EUR)} в евро. Но инфляция в Турции выше, и с поправкой на неё жильё подешевело на ${pct(INDEX_YEAR.real)}. Поэтому в новостях пишут и о росте, и о падении.`,
});
const forecast = (c: PriceCtx) => ({
  q: `Что будет с ценами на недвижимость в Турции в ${c.year + 1} году?`,
  a: `Прогнозов мы не даём: никто не знает будущий курс лиры и инфляцию, а от них цены зависят сильнее всего. Проверить рынок можно самому: Центральный банк Турции каждый месяц публикует индекс цен на жильё, а институт статистики TÜİK число продаж. Ссылки и свежие цифры есть в обзоре на этой странице.`,
});
const extra = (c: PriceCtx) => c.costs && { q: "Сколько денег нужно сверх цены квартиры?", a: `${costs(c)} Точную сумму для вашей цены покажет калькулятор в справочнике покупателя. Комиссия агентства, мебель и НДС у застройщика считаются отдельно.` };
const qa = (...x: ({ q: string; a: string } | false | null | undefined | 0 | "")[]) => x.filter((i): i is { q: string; a: string } => !!i && !!i.a);

const method = `
## Как мы считаем цены

- **Обычная цена** — это середина ряда: половина таких квартир дешевле, половина дороже. Одна дорогая квартира её не меняет.
- **Средняя цена метра** посчитана по готовым квартирам с одной ценой. Проекты застройщиков в неё не входят.
- **Цена «от» у проекта** — это цена самой маленькой квартиры в комплексе.
- Цены в долларах пересчитаны в евро по курсу Европейского центрального банка.
- Это цены объявлений в каталоге AZPO. Окончательную цену согласуют с продавцом.
- Прочерк значит, что предложений пока мало и считать по ним рано.
`;

const costPart = (c: PriceCtx) => c.costs && `
## Сколько добавить к цене

${costs(c)}

Дальше раз в месяц платят айдат — это взнос на содержание дома, а раз в год налог на недвижимость.

[Посчитать расходы](${R.guidePage("costs")}#calc) · [Айдат и коммунальные](${R.guidePage("aidat")}) · [Налоги](${R.guidePage("taxes")})
`;

const home: PriceTexts = (c) => {
  const { alanya: a, antalya: b } = c.city;
  const second = a.one && a.two && !a.two.from && a.two.eur - a.one.eur;
  const houses = c.places.filter((p) => p.house).map((p) => `${p.in} около ${eur(p.house!)}`);
  const low = [...cheapest(c.places), ...c.places.filter((p) => p.one?.from)].slice(0, 3);
  return {
    title: `Сколько стоит квартира в Турции в ${c.year} году: цены по городам`,
    description: `Цены на недвижимость в Турции по городам, районам и планировкам: 1+1, 2+1, виллы, цена м². Подбор по бюджету, рубли и тенге, обзор рынка ${c.year} года.`,
    h1: "Сколько стоит квартира в Турции",
    lead: some(
      c.median && `Обычная готовая квартира стоит около ${eur(c.median)}.`,
      inBoth(c, "one", "Квартира 1+1"),
      `Цены посчитаны по каталогу AZPO на ${c.date} и меняются вместе с ним.`,
    ),
    body: `
## От чего зависит цена

- **Город и район.** ${some(a.m2 && b.m2 && `В Анталии метр стоит в среднем ${eur(b.m2)}, в Алании ${eur(a.m2)}.`, "Внутри города разница между районами бывает ещё больше.")}
- **Море.** ${some(sea(c.sea.antalya, "В Анталии"), sea(c.sea.alanya, "В Алании")) || "Чем ближе пляж, тем дороже метр."}
- **Вторая спальня.** ${second ? `В Алании между обычными 1+1 и 2+1 примерно ${eur(second)}.` : "Чем больше квартира, тем дешевле в ней один метр."}
- **Комплекс.** Бассейн, охрана и спортзал повышают и цену, и ежемесячный взнос на содержание.
- **Готовая или строится.** Застройщик называет цену «от»: это самая маленькая квартира в комплексе. С готовой 2+1 её сравнивать нельзя.

[Районы Анталии на карте](${R.areas}) · [Цены в Алании по районам](${R.pricesCity("alanya")}) · [Цены в Анталии по районам](${R.pricesCity("antalya")})
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: "Сколько стоит квартира в Турции?",
        a: some(
          `На ${c.date} обычная готовая квартира в каталоге AZPO стоит около ${eur(c.median)}.`,
          c.range && `Восемь квартир из десяти стоят от ${eur(c.range[0])} до ${eur(c.range[1])}.`,
          c.flats.avgM2 && `Средняя цена квадратного метра ${eur(c.flats.avgM2)}.`,
        ),
      },
      {
        q: "Сколько стоит однокомнатная и двухкомнатная квартира?",
        a: some(
          "В Турции квартиры считают по спальням. 1+1 — это спальня и гостиная с кухней, у нас такую назвали бы двухкомнатной. 2+1 — это две спальни и гостиная. Студия пишется как 1+0, их продают мало.",
          inBoth(c, "one", "Квартира 1+1"),
          inBoth(c, "two", "Квартира 2+1"),
        ),
      },
      c.houses && {
        q: "Сколько стоит дом или вилла в Турции?",
        a: some(`Обычная цена дома или виллы в каталоге сейчас около ${eur(c.houses.middle)}, самые доступные от ${price(c.houses.from)}.`, houses.length > 1 && `По городам: ${houses.join(", ")}.`),
      },
      low.length > 1 && {
        q: "Где в Турции самые недорогие квартиры?",
        a: some(`Если смотреть на обычную цену 1+1: ${low.map((p) => `${p.in} ${p.one!.from ? "" : "около "}${about(p.one)}`).join(", ")}.`, low.some((p) => p.one!.from) && "Цена «от» относится к строящимся комплексам."),
      },
      roubles(c, "в Турции"),
      extra(c),
      falling(),
      forecast(c),
      {
        q: "Какая цена нужна для ВНЖ и гражданства?",
        a: `Для ВНЖ жильё должно стоить не меньше $200 000 по документам, для гражданства нужно $400 000. В каталоге AZPO от $200 000 стоят ${objectsN(c.permit)}, от $400 000 ${objectsN(c.citizen)}. Кроме цены есть и другие условия, их проверяют до задатка.`,
      },
    ),
  };
};

const CITY: Record<PriceCity, { in: string; of: string; also: string; meter: string }> = {
  alanya: { in: "в Алании", of: "Алании", also: "Аланье", meter: "mahmutlar" },
  antalya: { in: "в Анталии", of: "Анталии", also: "Анталье", meter: "konyaalti" },
};

const city = (slug: PriceCity): PriceTexts => (c) => {
  const t = CITY[slug];
  const row = c.city[slug];
  const other = c.city[slug === "alanya" ? "antalya" : "alanya"];
  const share = FOREIGN_PART.now.alanya / FOREIGN_PART.now.turkey;
  const low = cheapest(c.places);
  const known = c.places.find((p) => p.key === t.meter);
  return {
    title: `Сколько стоит квартира ${t.in}: цены по районам, ${c.year} год`,
    description: `Цены на недвижимость ${t.in} по районам: 1+1, 2+1, дома и виллы, цена м², цена у моря. Подбор по бюджету, рубли и тенге. Обновлено в ${c.year} году.`,
    h1: `Сколько стоит квартира ${t.in}`,
    lead: some(
      c.layouts.length > 0 && `Обычные цены: ${layouts(c)}.`,
      row.m2 && `Квадратный метр стоит в среднем ${eur(row.m2)}.`,
      `Цены посчитаны по каталогу AZPO на ${c.date} и меняются вместе с ним.`,
    ),
    body: `
## Где дешевле и где дороже

${some(spread(c), low.length > 1 && `Самые доступные обычные квартиры 1+1: ${low.map((p) => `${p.in} около ${eur(p.one!.eur)}`).join(", ")}.`)}

${row.m2 && other.m2 ? `Для сравнения: ${slug === "alanya" ? "в Анталии" : "в Алании"} метр стоит в среднем ${eur(other.m2)}. ` : ""}${slug === "alanya"
  ? `Алания — это ещё и самый популярный у иностранцев город: за ${FOREIGN_PART.months} месяцев ${FOREIGN_PART.year} года здесь купили ${Math.round(share * 100)}% всего жилья, проданного иностранцам в Турции.`
  : "Лару и Алтынташ мы считаем отдельно от их муниципалитетов: цены там заметно отличаются от соседних кварталов."}

[${slug === "alanya" ? "Гиды по районам Алании" : "Районы Анталии на карте"}](${slug === "alanya" ? `${R.blog}area-guides/#compare` : R.areas}) · [Все квартиры ${t.in}](/ru/turkey/${slug}/sale/apartments/)

## Сколько стоит жить у моря

${sea(c.sea[slug], c.in[0].toUpperCase() + c.in.slice(1)) || "Чем ближе пляж, тем дороже метр."} Перед покупкой проверьте расстояние по карте: в объявлениях его часто пишут по прямой, а дорога бывает длиннее.
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: `Сколько стоит квартира в ${t.also}?`,
        a: some(
          `На ${c.date} обычная готовая квартира ${t.in} стоит около ${eur(c.median)}.`,
          c.layouts.length > 0 && `По планировкам: ${layouts(c)}.`,
          c.range && `Восемь квартир из десяти стоят от ${eur(c.range[0])} до ${eur(c.range[1])}.`,
        ),
      },
      known?.m2 && {
        q: `Сколько стоит квадратный метр ${known.in}?`,
        a: some(`Около ${eur(known.m2)} в готовых квартирах.`, row.m2 && `В среднем по ${t.of} ${eur(row.m2)}.`, known.one && !known.one.from && `Обычная 1+1 ${known.in} стоит около ${eur(known.one.eur)}.`),
      },
      c.houses && {
        q: `Сколько стоит дом или вилла ${t.in}?`,
        a: `Обычная цена около ${eur(c.houses.middle)}, самые доступные от ${price(c.houses.from)}. В каталоге сейчас ${objectsN(c.houses.n)}.`,
      },
      low.length > 1 && { q: `Где ${t.in} самые недорогие квартиры?`, a: `По обычной цене 1+1: ${low.map((p) => `${p.in} около ${eur(p.one!.eur)}`).join(", ")}. ${some(spread(c))}` },
      c.sea[slug].length > 0 && { q: `Насколько дороже квартиры у моря ${t.in}?`, a: `${some(sea(c.sea[slug], c.in[0].toUpperCase() + c.in.slice(1)))} Это ${times(c.sea[slug][0].m2, c.sea[slug][c.sea[slug].length - 1].m2)} раза дороже за метр. Считаем по расстоянию, указанному в объявлениях.` },
      roubles(c, t.in),
      extra(c),
      {
        q: `Можно ли купить квартиру ${t.in} дешевле 100 000 €?`,
        a: `Да, сейчас в каталоге ${objectsN(c.upTo(100_000))} до 100 000 €, до 150 000 € уже ${c.upTo(150_000).toLocaleString("ru-RU")}. Для ВНЖ такая цена не подходит: нужно не меньше $200 000 по документам.`,
      },
      {
        q: `Как изменились цены ${t.in} за год?`,
        a: `Центральный банк Турции считает Анталью вместе с соседними Бурдуром и Ыспартой. За год к ноябрю 2026 года жильё там подорожало на ${pct(INDEX_YEAR.antalya)} в лирах. Евро за это время вырос к лире на ${pct(EURO_YEAR)}, поэтому в евро рост получился примерно ${pct(INDEX_YEAR_EUR)}.`,
      },
    ),
  };
};

export const RU_PRICES: Record<PriceSlug, PriceTexts> = { "": home, alanya: city("alanya"), antalya: city("antalya") };

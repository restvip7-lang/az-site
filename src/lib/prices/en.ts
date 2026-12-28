// English texts of the price pages: the same facts as in ru.ts, written for English-speaking buyers.
import { eur, price, propsN, times } from "../city-pages/en";
import { routes } from "../routes";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR } from "./market";
import type { Cell, PlaceRow, PriceCtx, PriceTexts, SeaRow } from "./index";
import type { PriceCity, PriceSlug } from "./slugs";

const R = routes("en");
const pct = (n: number) => `${Math.abs(n).toLocaleString("en-US")}%`;
const some = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const about = (c: Cell | null) => (c ? `${c.from ? "from " : "about "}${eur(c.eur)}` : null);

const inBoth = (c: PriceCtx, k: "one" | "two", what: string) => {
  const { alanya: a, antalya: b } = c.city;
  return a[k] && b[k] && `${what} usually costs about ${eur(a[k].eur)} in Alanya and about ${eur(b[k].eur)} in Antalya.`;
};
const layouts = (c: PriceCtx) => c.layouts.slice(0, 3).map((r) => `${r.layout} about ${eur(r.median)}`).join(", ");
const spread = (c: PriceCtx) =>
  c.low && c.high && `A square metre is cheapest ${c.low.in}, about ${eur(c.low.m2!)}, and most expensive ${c.high.in}, about ${eur(c.high.m2!)}: ${times(c.high.m2!, c.low.m2!)} times more.`;
const sea = (rows: SeaRow[], where: string) =>
  rows.length > 0 && `${where} a square metre within 500 m of the sea usually costs about ${eur(rows[0].m2)}, and further than 2.5 km about ${eur(rows[rows.length - 1].m2)}.`;
const cheapest = (rows: PlaceRow[]) => [...rows].filter((r) => r.one && !r.one.from).sort((a, b) => a.one!.eur - b.one!.eur).slice(0, 3);
const costs = (c: PriceCtx) =>
  c.costs && `On top of the price of a ready flat at ${eur(c.costs.price)}, allow about ${eur(Math.round(c.costs.min / 100) * 100)}\u2060–\u2060${(Math.round(c.costs.max / 100) * 100).toLocaleString("en-US")}. This covers the 4% title deed fee, the land registry service, an interpreter, insurance and connecting water and electricity.`;
const falling = () => ({
  q: "Are house prices falling in Turkey?",
  a: `Not on the price tags. By the Central Bank's index, homes became ${pct(INDEX_YEAR.turkey)} more expensive in lira over the year to November 2026, and about ${pct(INDEX_YEAR_EUR)} in euros. Inflation in Turkey is higher than that, so adjusted for inflation prices fell by ${pct(INDEX_YEAR.real)}. That is why the news speaks both of growth and of a fall.`,
});
const forecast = (c: PriceCtx) => ({
  q: `What will happen to property prices in Turkey in ${c.year + 1}?`,
  a: "We do not make forecasts: nobody knows the future lira rate and inflation, and prices depend on them most. You can check the market yourself: every month the Central Bank publishes its house price index and the statistical institute TÜİK the number of sales. The links and the latest figures are in the review on this page.",
});
const extra = (c: PriceCtx) => c.costs && { q: "How much money do I need on top of the price?", a: `${costs(c)} The calculator in our buyer's guide shows the exact sum for your price. The agent's commission, furniture and the developer's VAT are counted separately.` };
const qa = (...x: ({ q: string; a: string } | false | null | undefined | 0 | "")[]) => x.filter((i): i is { q: string; a: string } => !!i && !!i.a);

const method = `
## How we count the prices

- **The typical price** is the middle of the range: half of such flats cost less, half cost more. One expensive flat does not change it.
- **The average price per m²** is counted for ready flats with one price. Developers' projects are not included.
- **The “from” price of a project** is the price of the smallest flat in the complex.
- Dollar prices are converted to euros at the European Central Bank rate.
- These are the asking prices of the AZPO catalogue. The final price is agreed with the seller.
- A dash means there are too few offers to count.
`;

const costPart = (c: PriceCtx) => c.costs && `
## What to add to the price

${costs(c)}

After that you pay a monthly fee for the upkeep of the building (aidat) and the annual property tax.

[Count the costs](${R.guidePage("costs")}#calc) · [Aidat and utilities](${R.guidePage("aidat")}) · [Taxes](${R.guidePage("taxes")})
`;

const home: PriceTexts = (c) => {
  const { alanya: a, antalya: b } = c.city;
  const second = a.one && a.two && !a.two.from && a.two.eur - a.one.eur;
  const houses = c.places.filter((p) => p.house).map((p) => `about ${eur(p.house!)} ${p.in}`);
  const low = [...cheapest(c.places), ...c.places.filter((p) => p.one?.from)].slice(0, 3);
  return {
    title: `How much does a house or flat cost in Turkey? ${c.year} prices`,
    description: `Property prices in Turkey by city, district and layout: 1+1, 2+1, villas and the price per m². See what your budget buys and how the market changed in ${c.year}.`,
    h1: "Property prices in Turkey",
    lead: some(
      c.median && `A typical ready flat costs about ${eur(c.median)}.`,
      inBoth(c, "one", "A one-bedroom flat (1+1)"),
      `Prices are counted from the AZPO catalogue on ${c.date} and change with it.`,
    ),
    body: `
## What the price depends on

- **City and district.** ${some(a.m2 && b.m2 && `A square metre costs ${eur(b.m2)} on average in Antalya and ${eur(a.m2)} in Alanya.`, "Within a city the difference between districts can be even bigger.")}
- **The sea.** ${some(sea(c.sea.antalya, "In Antalya"), sea(c.sea.alanya, "In Alanya")) || "The closer the beach, the more a square metre costs."}
- **A second bedroom.** ${second ? `In Alanya the difference between a typical 1+1 and a 2+1 is about ${eur(second)}.` : "The larger the flat, the less one square metre costs."}
- **The complex.** A pool, security and a gym raise both the price and the monthly fee.
- **Ready or being built.** A developer gives a “from” price: it is the smallest flat in the complex. It cannot be compared with a ready 2+1.

[Areas of Antalya on the map](${R.areas}) · [Prices in Alanya by district](${R.pricesCity("alanya")}) · [Prices in Antalya by district](${R.pricesCity("antalya")})
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: "How much does a flat cost in Turkey?",
        a: some(
          `On ${c.date} a typical ready flat in the AZPO catalogue costs about ${eur(c.median)}.`,
          c.range && `Eight flats out of ten cost between ${eur(c.range[0])} and ${eur(c.range[1])}.`,
          c.flats.avgM2 && `The average price per square metre is ${eur(c.flats.avgM2)}.`,
        ),
      },
      {
        q: "How much does a one-bedroom or two-bedroom flat cost?",
        a: some("In Turkey a one-bedroom flat is written as 1+1 (a bedroom and a living room with a kitchen), a two-bedroom one as 2+1.", inBoth(c, "one", "A 1+1"), inBoth(c, "two", "A 2+1")),
      },
      c.houses && {
        q: "How much does it cost to buy a house or a villa in Turkey?",
        a: some(`The typical price of a house or a villa in our catalogue is now about ${eur(c.houses.middle)}, and the most affordable start from ${price(c.houses.from)}.`, houses.length > 1 && `By city: ${houses.join(", ")}.`),
      },
      low.length > 1 && {
        q: "Where in Turkey are flats the cheapest?",
        a: some(`By the typical price of a 1+1: ${low.map((p) => `${about(p.one)} ${p.in}`).join(", ")}.`, low.some((p) => p.one!.from) && "“From” prices are for complexes under construction."),
      },
      extra(c),
      falling(),
      forecast(c),
      {
        q: "What price qualifies for a residence permit and for citizenship?",
        a: `A residence permit needs a home worth at least $200,000 in the title deed, citizenship needs $400,000. The AZPO catalogue has ${propsN(c.permit)} from $200,000 and ${propsN(c.citizen)} from $400,000. There are other conditions besides the price, and we check them before the deposit.`,
      },
    ),
  };
};

const CITY: Record<PriceCity, { name: string; meter: string }> = {
  alanya: { name: "Alanya", meter: "mahmutlar" },
  antalya: { name: "Antalya", meter: "konyaalti" },
};

const city = (slug: PriceCity): PriceTexts => (c) => {
  const { name, meter } = CITY[slug];
  const row = c.city[slug];
  const other = c.city[slug === "alanya" ? "antalya" : "alanya"];
  const share = FOREIGN_PART.now.alanya / FOREIGN_PART.now.turkey;
  const low = cheapest(c.places);
  const known = c.places.find((p) => p.key === meter);
  return {
    title: `Property prices in ${name} ${c.year}: by district and per m²`,
    description: `What flats and villas cost in ${name}: prices by district, 1+1 and 2+1, per square metre and by the sea. See what your budget buys. Updated in ${c.year}.`,
    h1: `Property prices in ${name}`,
    lead: some(
      c.layouts.length > 0 && `Typical prices: ${layouts(c)}.`,
      row.m2 && `A square metre costs ${eur(row.m2)} on average.`,
      `Prices are counted from the AZPO catalogue on ${c.date} and change with it.`,
    ),
    body: `
## Where it is cheaper and where it is dearer

${some(spread(c), low.length > 1 && `The most affordable typical 1+1 flats: ${low.map((p) => `about ${eur(p.one!.eur)} ${p.in}`).join(", ")}.`)}

${row.m2 && other.m2 ? `For comparison, a square metre in ${CITY[slug === "alanya" ? "antalya" : "alanya"].name} costs ${eur(other.m2)} on average. ` : ""}${slug === "alanya"
  ? `Alanya is also the most popular place with foreign buyers: in the first ${FOREIGN_PART.months} months of ${FOREIGN_PART.year} it had ${Math.round(share * 100)}% of all homes sold to foreigners in Turkey.`
  : "We count Lara and Altıntaş separately from their municipalities: prices there differ noticeably from the neighbouring quarters."}

${slug === "antalya" ? `[Areas of Antalya on the map](${R.areas}) · ` : ""}[All flats in ${name}](/en/turkey/${slug}/sale/apartments/)

## What it costs to live by the sea

${sea(c.sea[slug], `In ${name}`) || "The closer the beach, the more a square metre costs."} Check the distance on a map before you buy: listings often give it in a straight line, and the walk can be longer.
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: `How much does a flat cost in ${name}?`,
        a: some(
          `On ${c.date} a typical ready flat in ${name} costs about ${eur(c.median)}.`,
          c.layouts.length > 0 && `By layout: ${layouts(c)}.`,
          c.range && `Eight flats out of ten cost between ${eur(c.range[0])} and ${eur(c.range[1])}.`,
        ),
      },
      known?.m2 && {
        q: `What is the price per square metre ${known.in}?`,
        a: some(`About ${eur(known.m2)} in ready flats.`, row.m2 && `The average for ${name} is ${eur(row.m2)}.`, known.one && !known.one.from && `A typical 1+1 ${known.in} costs about ${eur(known.one.eur)}.`),
      },
      c.houses && {
        q: `How much does a house or a villa cost in ${name}?`,
        a: `The typical price is about ${eur(c.houses.middle)}, and the most affordable start from ${price(c.houses.from)}. The catalogue now has ${propsN(c.houses.n)}.`,
      },
      low.length > 1 && { q: `Where in ${name} are flats the cheapest?`, a: `By the typical price of a 1+1: ${low.map((p) => `about ${eur(p.one!.eur)} ${p.in}`).join(", ")}. ${some(spread(c))}` },
      c.sea[slug].length > 0 && { q: `How much more do flats by the sea cost in ${name}?`, a: `${some(sea(c.sea[slug], `In ${name}`))} That is ${times(c.sea[slug][0].m2, c.sea[slug][c.sea[slug].length - 1].m2)} times more per square metre. We count by the distance given in the listings.` },
      extra(c),
      {
        q: `Can I buy a flat in ${name} for less than €100,000?`,
        a: `Yes. The catalogue now has ${propsN(c.upTo(100_000))} up to €100,000 and ${c.upTo(150_000).toLocaleString("en-US")} up to €150,000. Such a price does not qualify for a residence permit: that needs at least $200,000 in the title deed.`,
      },
      {
        q: `How have prices in ${name} changed over the year?`,
        a: `The Central Bank of Türkiye counts Antalya together with the neighbouring Burdur and Isparta. Over the year to November 2026 homes there became ${pct(INDEX_YEAR.antalya)} more expensive in lira. The euro rose ${pct(EURO_YEAR)} against the lira in the same time, so in euros the growth is about ${pct(INDEX_YEAR_EUR)}.`,
      },
    ),
  };
};

export const EN_PRICES: Record<PriceSlug, PriceTexts> = { "": home, alanya: city("alanya"), antalya: city("antalya") };

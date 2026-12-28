// English texts of the main city pages: the same facts as in ru.ts, written for English-speaking buyers.
import { formatPrice, pluralEn } from "../format";
import { RESIDENCE_CLOSED_EN } from "../legal";
import { routes } from "../routes";
import type { Property } from "../api";
import type { CityCtx, CityPages } from "./index";

const R = routes("en");
export const eur = (n: number) => `€${n.toLocaleString("en-US")}`;
export const price = (p: Property | null) => (p ? formatPrice(p.price, p.currency, "en") : "");
export const top = (p: Property | null) => (p ? formatPrice(p.priceMax ?? p.price, p.currency, "en") : "");
export const propsN = (n: number) => `${n} ${pluralEn(n, "property", "properties")}`;
export const flatsN = (n: number) => `${n} ${pluralEn(n, "apartment", "apartments")}`;
export const complexesN = (n: number) => `${n} ${pluralEn(n, "complex", "complexes")}`;
export const isAre = (n: number) => pluralEn(n, "is", "are");
export const times = (a: number, b: number) => (a / b).toLocaleString("en-US", { maximumFractionDigits: 1 });
export const list = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const geo = (city: string, rest = "") => `/en/turkey/${city}/${rest}`;

/** "A typical 1+1 apartment costs about €98,000, a 2+1 about €163,000." */
export const typical = (c: CityCtx) => {
  const rows = c.layouts.slice(0, 3);
  return rows.length ? `A typical ${rows.map((r, i) => `${r.layout}${i ? "" : " apartment costs"} about ${eur(r.median)}`).join(", a ")}.` : "";
};
const spread = (c: CityCtx) =>
  c.low && c.high
    ? `The most affordable square metre is now ${c.low.in}, about ${eur(c.low.m2!)}, and the most expensive ${c.high.in}, about ${eur(c.high.m2!)}. That is ${times(c.high.m2!, c.low.m2!)} times more, so choose the district first and the property second.`
    : "";
const ones = (c: CityCtx) =>
  c.oneLow && c.oneHigh && `The district matters a lot: a typical 1+1 costs about ${eur(c.oneLow.one!)} ${c.oneLow.in} and about ${eur(c.oneHigh.one!)} ${c.oneHigh.in}.`;
export const meter = (c: CityCtx) => c.flats.avgM2 && `Ready apartments cost ${eur(c.flats.avgM2)} per square metre on average.`;

export const CHECK_LINKS: [string, string][] = [["How we check a property", R.service("due-diligence")], ["Residence permit through property", R.service("residence-permit")]];
const residence = (closed: boolean, inCity: string) =>
  `Yes, if the price of the home in the title deed (TAPU) is at least $200,000 and you buy it to live in. ${closed ? RESIDENCE_CLOSED_EN : `The address matters too: some neighbourhoods in Turkey are closed to new residence permits for foreigners. That is why we check an address ${inCity} before the deposit.`}`;
export const citizenship = (c: CityCtx, inCity: string) =>
  `Yes, if you buy property worth at least $400,000 and do not sell it for three years. Several finished properties can add up to this amount. ${c.st.citizenship ? `The catalogue now has ${propsN(c.st.citizenship)} ${inCity} marked as suitable for citizenship.` : "We will find suitable properties on request."}`;
const foreigner = (inCity: string) => ({
  q: `Can foreigners buy property ${inCity}?`,
  a: "Yes. Citizens of most countries, including the UK, the US and EU states, can buy a home in Turkey in their own name. Property in military and special zones is not available to foreigners, so the address is checked before the deal. After payment the buyer receives the TAPU, the title deed.",
});
export const remote = (inCity: string) => ({
  q: `Can I buy property ${inCity} without travelling?`,
  a: "Yes. First an AZPO specialist shows you the property on a video call: the rooms, the view, the grounds and the way to the sea. Then the documents are checked, and the deal can be signed with a notarised power of attorney.",
});
export const installment = (c: CityCtx) => ({
  q: "Can I pay for an apartment in instalments?",
  a: `Yes, but only with a developer and usually until the building is completed. ${c.flats.projects ? `The catalogue now has ${c.flats.projects} developer ${pluralEn(c.flats.projects, "project", "projects")} with apartments. ` : ""}Each project has its own down payment and term. On the resale market instalments are rare and depend on the seller.`,
});
/** The 4% deed fee on a typical 1+1 of the page (or on the middle "from" price where there are only projects). */
export const costs = (c: CityCtx, inCity: string) => {
  const base = c.layouts[0]?.median ?? c.middle;
  return {
    q: `What are the costs of buying an apartment ${inCity} besides the price?`,
    a: list(
      "The main one is the title deed (TAPU) fee, 4% of the price in the deal. By law the buyer and the seller share it, but in practice the buyer often pays all of it.",
      base && `For an apartment at ${eur(base)} this is up to ${eur(Math.round(base * 0.04))}.`,
      "You will also pay for translation, the notary, DASK earthquake insurance and connecting water, electricity and gas.",
    ),
  };
};

export const EN_AREAS: Record<string, Record<string, string>> = {
  alanya: {
    center: "castle, harbour and promenade, everything on foot",
    kleopatra: "west of the centre, next to Cleopatra Beach",
    oba: "2 km from the centre, hospitals and schools",
    cikcili: "3 km, on the hills, not by the sea",
    tepe: "4 km, in the hills above the town",
    tosmur: "5 km, small, by the Dimçay river",
    kestel: "7 km east, by the sea",
    mahmutlar: "9.5 km east, a large district with a promenade",
    kargicak: "14 km east, quiet, hillsides with sea views",
    demirtas: "22 km east, a quiet village by the sea",
    gazipasa: "43 km east, a separate town with an airport",
    ciplakli: "away from the sea, quiet residential streets",
    konakli: "10 km west, beaches and shops",
    payallar: "13 km west, quiet, by the sea",
    turkler: "17 km west, quiet, by the sea",
    avsallar: "22 km west, the sandy beaches of İncekum",
  },
  antalya: {
    konyaalti: "west of the city, a long pebble beach and mountain views",
    muratpasa: "the centre, Kaleiçi old town and Lara",
    aksu: "east, next to the airport, many new builds",
    kepez: "north, a large residential district, not by the sea",
    dosemealti: "north, houses and villas among pine trees",
    kemer: "a resort to the south-west, between mountains and sea",
    kas: "a small town in the west of the coast, villas with views",
  },
};

export const EN: CityPages = {
  alanya: {
    city: {
      title: (st) => `Property for sale in Alanya, Turkey: ${st.n} homes | AZPO`,
      description: (st) => `Property for sale in Alanya, Turkey: ${propsN(st.n)} from ${price(st.min)}. Prices by district, apartments, villas and new builds, document checks, online viewings.`,
      about: "About Alanya",
      parts: (c) => [
        {
          h: "How much does property in Alanya cost?",
          p: [
            list(`Prices start from ${price(c.st.min)}.`, typical(c), meter(c)),
            spread(c),
            "Within a district the price depends on the distance to the sea, the age of the building, the view and the grounds: a pool, a gym, security. Owners pay for the grounds every month, and this fee is called aidat. Ask how much it is before you pay a deposit.",
          ],
          links: [["Apartments in Alanya", geo("alanya", "sale/apartments/")], ["Villas in Alanya", geo("alanya", "sale/villas/")]],
        },
        {
          h: "Who is Alanya for?",
          p: [
            "About 362,000 people live in the Alanya district, and more than 36,000 of them are foreigners (2024 data). There is a large international community, so it is easier to settle in after the move.",
            "People choose Alanya when they want to live by the sea but not in a big city. For living here all year, look at the centre, Oba, Cikcilli and Mahmutlar. For holidays, the centre and Cleopatra are handy. For quiet, go to Kargıcak, Demirtaş or Türkler.",
            "There are downsides too. July and August are hot, the town is much quieter in winter, and Antalya airport is about two hours away.",
          ],
        },
        {
          h: "Districts of Alanya",
          p: [
            "Alanya stretches along the coast. West of the centre are Konaklı, Payallar, Türkler and Avsallar, and to the east Oba, Tosmur, Kestel, Mahmutlar, Kargıcak and Demirtaş. Gazipaşa is the next town, but we show its apartments here as well.",
          ],
          links: [["Mahmutlar", geo("alanya", "mahmutlar/")], ["Oba", geo("alanya", "oba/")], ["Alanya Centre", geo("alanya", "center/")], ["Kargıcak", geo("alanya", "kargicak/")]],
        },
        {
          h: "How to get there",
          p: [
            "The nearest airport, Gazipaşa-Alanya, is 42 km from the centre, a drive of 45 to 50 minutes. Antalya airport is further away, about 125 km and two hours, but it has more flights.",
            "AZPO meets its buyers with its own cars.",
          ],
          links: [["Airport transfer", R.transfer]],
        },
        {
          h: "Climate and sea",
          p: [
            "The sea is warmer than 20 °C from about May to November. There is almost no rain in summer, and most of it falls from November to March.",
            "If you view a home in summer, ask how it is heated in winter and look at the corners and the walls by the windows: damp is hard to see in the dry season.",
          ],
        },
        {
          h: "Alanya or Antalya?",
          p: [
            list(
              "Antalya is larger, with more jobs, universities and hospitals, and its airport is in the city itself. Alanya is smaller and calmer.",
              c.m2.alanya && c.m2.antalya && c.m2.alanya < c.m2.antalya && `Apartments here cost less per square metre: ${eur(c.m2.alanya)} on average against ${eur(c.m2.antalya)} in Antalya.`,
            ),
          ],
          links: [["Property in Antalya", geo("antalya")], ["Property in Mersin", geo("mersin")]],
        },
        {
          h: "What to check before the deposit",
          p: [
            "Four things: who is named as the owner in the TAPU, whether there is a mortgage or a seizure on it, whether the building has an iskan (the occupancy permit), and whether there are unpaid aidat or utility bills.",
            "If you need a residence permit, check the address separately: in 2022 some neighbourhoods of Alanya were closed to new permits.",
          ],
          links: CHECK_LINKS,
        },
        {
          h: "AZPO office in Alanya",
          p: ["AZPO has worked in Turkey since 2003. The Alanya office is on Keykubat Boulevard, near the sea. You can come for a meeting and view properties in person or on a video call."],
          links: [["Address and opening hours", R.contacts], ["Our team", R.team]],
        },
      ],
      faq: (c) => [
        {
          q: "How much does a home in Alanya cost?",
          a: list(
            `The AZPO catalogue now has ${propsN(c.st.n)} priced from ${price(c.st.min)} to ${top(c.st.max)}.`,
            c.flats.n && `Apartments start from ${price(c.flats.min)}${c.villas.n ? `, villas from ${price(c.villas.min)}` : ""}.`,
            meter(c),
          ),
        },
        foreigner("in Alanya"),
        {
          q: "Which district of Alanya is best to buy in?",
          a: list(
            "It depends on your goal. The centre, Oba, Cikcilli and Mahmutlar suit living all year: they have shops, schools and hospitals. The centre and Cleopatra are popular for holidays, Kargıcak and Demirtaş for quiet.",
            c.low && c.high && `By price per square metre, ${c.low.name} is now the most affordable and ${c.high.name} the most expensive.`,
          ),
        },
        {
          q: "What can I buy in Alanya for under €100,000?",
          a: c.under100
            ? `${propsN(c.under100)} now ${pluralEn(c.under100, "costs", "cost")} €100,000 or less. Usually these are 1+1 apartments outside the very centre or in older buildings. Such a purchase does not give a residence permit: the threshold is $200,000.`
            : "There are no such properties in the catalogue right now, but prices change. Send a request and we will write to you when a suitable one appears.",
        },
        { q: "Do I get a residence permit if I buy property in Alanya?", a: residence(true, "in Alanya") },
        { q: "Can I get Turkish citizenship by buying property in Alanya?", a: citizenship(c, "in Alanya") },
        {
          q: "Are there more new builds or resale homes in Alanya?",
          a: `Resale homes and new builds are both on offer: of ${propsN(c.st.n)}, ${c.st.resaleCount} ${isAre(c.st.resaleCount)} resale and ${c.st.newCount} ${isAre(c.st.newCount)} new builds. ${c.st.seaView} have a sea view and ${c.st.firstLine} ${isAre(c.st.firstLine)} on the seafront.`,
        },
        {
          q: "When is the best time to come for a viewing?",
          a: "Spring and autumn are the most comfortable: it is warm but not hot, and the roads are quieter than in summer. A winter visit is useful too: you can see how the building is heated, whether there is damp, and which shops and cafés stay open out of season.",
        },
        remote("in Alanya"),
      ],
    },
    apartments: {
      title: (st) => `Apartments for sale in Alanya, Turkey: ${st.n} flats from ${price(st.min)}`,
      description: (st) => `${flatsN(st.n)} for sale in Alanya, Turkey, from ${price(st.min)}. Prices of 1+1, 2+1 and 3+1 flats by district, furnished resale homes and new builds from developers.`,
      lead: (c) => list(`${flatsN(c.st.n)} for sale in Alanya from ${price(c.st.min)}.`, typical(c)),
      about: "About apartments in Alanya",
      parts: (c) => [
        {
          h: "Apartment prices in Alanya",
          p: [
            list(`The catalogue has ${flatsN(c.st.n)}, and the most affordable one costs ${price(c.st.min)}.`, typical(c)),
            list(meter(c), ones(c)),
          ],
          links: [["Apartments under €100,000", geo("alanya", "sale/apartments/price-to-100000/")], ["Affordable apartments", geo("alanya", "sale/apartments/cheap/")]],
        },
        {
          h: "What 1+1, 2+1 and 3+1 mean",
          p: [
            "The first number is the bedrooms and the second is the living room, usually with an open kitchen. So a 1+1 is a one-bedroom flat and a 2+1 is a two-bedroom flat.",
            "Listings usually give the gross area: with walls, balconies and sometimes a share of the common areas. The net area is smaller. When you compare two flats, ask for the same figure for both.",
          ],
          links: [["One-bedroom flats", geo("alanya", "sale/apartments/1-bedroom/")], ["Two-bedroom flats", geo("alanya", "sale/apartments/2-bedrooms/")], ["Three-bedroom flats", geo("alanya", "sale/apartments/3-bedrooms/")]],
        },
        {
          h: "Resale home or new build",
          p: [
            `The catalogue has ${c.st.resaleCount} resale apartments and ${c.st.newCount} new builds. You can inspect a ready flat and move in straight away. Most of these flats are sold furnished.`,
            "A new build usually comes with a kitchen, bathroom fittings and finished walls and floors, but without furniture. On the other hand, a developer may offer instalments until completion.",
          ],
          links: [["Resale apartments", geo("alanya", "sale/apartments/resale/")], ["Apartments from developers", geo("alanya", "sale/apartments/from-developer/")]],
        },
        {
          h: "How to choose an apartment",
          p: [
            "For holidays the beach and the pool matter more, for living here it is shops, a school and heating. Visit the building in the morning and in the evening to hear the road, nearby construction and hotels.",
            "Ask to see recent bills and the amount of the aidat, the monthly maintenance fee. Check that the building has an iskan: without it, it is harder to put water and electricity in your name.",
          ],
          links: [["Sea view apartments", geo("alanya", "sale/apartments/sea-view/")], ["Seafront apartments", geo("alanya", "sale/apartments/first-line/")], ["Property checks", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        { q: "How much is an apartment in Alanya?", a: list(`From ${price(c.st.min)} to ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Where are the cheapest apartments in Alanya?",
          a: c.low && c.high
            ? `By price per square metre it is now ${c.low.name}, ${eur(c.low.m2!)} on average. For comparison, ${c.high.name} costs about ${eur(c.high.m2!)}. Districts further from the centre and buildings further from the sea are usually cheaper.`
            : "Districts further from the centre and buildings further from the sea are usually cheaper. Send us your budget and we will find options.",
        },
        costs(c, "in Alanya"),
        installment(c),
        {
          q: "Are apartments in Alanya sold furnished?",
          a: "Resale flats mostly are: the furniture and appliances stay as in the photos. New builds usually have a kitchen and bathroom fittings, and you buy the furniture separately. Put the list of what stays into the contract.",
        },
        {
          q: "Can I buy an apartment in Alanya directly from the owner?",
          a: "Yes, the law allows it. But then you check the TAPU, mortgages, iskan and debts yourself, and arrange the translation and the land registry appointment. If you buy directly, at least order a document check before the deposit.",
        },
        {
          q: "Can I live in an Alanya apartment all year round?",
          a: "Yes, if you choose a district with shops, a school and a hospital: the centre, Oba, Cikcilli or Mahmutlar. Before you buy, ask how the flat is heated, what the aidat is, and how many neighbours live in the building permanently.",
        },
      ],
    },
  },

  antalya: {
    city: {
      title: (st) => `Property for sale in Antalya, Turkey: ${st.n} homes | AZPO`,
      description: (st) => `Property for sale in Antalya, Turkey: ${propsN(st.n)} from ${price(st.min)}. Prices by district: Konyaaltı, Lara, Aksu, Kepez. Document checks and online viewings.`,
      about: "About Antalya",
      parts: (c) => [
        {
          h: "How much does property in Antalya cost?",
          p: [
            list(`Prices start from ${price(c.st.min)}.`, typical(c), meter(c)),
            spread(c),
            "The most expensive homes are near the beaches of Konyaaltı and Lara. In Kepez the same money buys a larger flat, but you will have to drive to the sea.",
          ],
          links: [["Apartments in Antalya", geo("antalya", "sale/apartments/")], ["Villas in Antalya", geo("antalya", "sale/villas/")]],
        },
        {
          h: "Who is Antalya for?",
          p: [
            "Antalya is a large regional capital: more than a million people live in the districts of Kepez and Muratpaşa alone, and about 2.7 million in the whole province.",
            "It suits people who move with children, work all year or want a hospital, a university and an airport nearby. Life here does not stop in winter.",
            "The downsides are those of a big city: traffic in the season, higher prices per square metre than in Alanya, and not every district is within walking distance of the sea.",
          ],
        },
        {
          h: "Districts of Antalya",
          p: [
            "People choose Konyaaltı in the west for the beach, the parks and the mountain views. Muratpaşa is the centre: Kaleiçi old town, shops and the Lara coast. Aksu in the east has most of the new complexes in our catalogue.",
            "Kepez and Döşemealtı are in the north, further from the sea. Kepez has more affordable flats, Döşemealtı more houses and villas. Kemer and Kaş are separate resort towns.",
          ],
          links: [["Konyaaltı", geo("antalya", "konyaalti/")], ["Muratpaşa and Lara", geo("antalya", "muratpasa/")], ["Aksu", geo("antalya", "aksu/")], ["Kepez", geo("antalya", "kepez/")]],
        },
        {
          h: "New builds: Altıntaş and Aksu",
          p: [
            "Altıntaş is a part of the Aksu district between the city and the airport. Almost all the new complexes we offer in Aksu are there.",
            "The advantages are new buildings with large grounds and instalments from the developer. Before you buy, look at what is already built around, when the neighbouring buildings will be finished and whether you can hear the planes.",
          ],
          links: [["New builds in Antalya", geo("antalya", "sale/complexes/")], ["Apartments from developers", geo("antalya", "sale/apartments/from-developer/")]],
        },
        {
          h: "How to get there",
          p: ["The airport is 13 km from the centre, 15 to 25 minutes by car, and there is a tram as well. From the airport it is 28 km to Belek and 57 km to Kemer."],
          links: [["Airport transfer", R.transfer]],
        },
        {
          h: "Beaches",
          p: ["The city has two large beaches, and they are different. Konyaaltı is a pebble beach with a promenade and parks. Lara in the east is sandy with a gentle slope into the sea, and the large hotels are there."],
          links: [["Sea view apartments", geo("antalya", "sale/apartments/sea-view/")]],
        },
        {
          h: "What to check before the deposit",
          p: ["For a ready home, check the owner in the TAPU, mortgages and seizures, the iskan (occupancy permit) and the building's debts. For a new build, look at the construction permit, who owns the land, and what exactly you will receive on completion."],
          links: CHECK_LINKS,
        },
        {
          h: "AZPO office in Antalya",
          p: ["AZPO has worked in Turkey since 2003. The Antalya office is in the Fener neighbourhood of Muratpaşa, near Lara. Come for a meeting or ask us to show a property on a video call."],
          links: [["Address and opening hours", R.contacts], ["Our team", R.team]],
        },
      ],
      faq: (c) => [
        {
          q: "How much does a home in Antalya cost?",
          a: list(
            `The AZPO catalogue now has ${propsN(c.st.n)} priced from ${price(c.st.min)} to ${top(c.st.max)}.`,
            c.villas.n && `Villas start from ${price(c.villas.min)}.`,
            meter(c),
          ),
        },
        {
          q: "Which district of Antalya is best to buy in?",
          a: list(
            "Look at Konyaaltı and Lara to live by the sea, Muratpaşa to live in the centre, Aksu to buy from a developer and Kepez for a smaller budget.",
            c.low && c.high && `By price per square metre, ${c.low.name} is now the most affordable and ${c.high.name} the most expensive.`,
          ),
        },
        foreigner("in Antalya"),
        { q: "Do I get a residence permit if I buy property in Antalya?", a: residence(false, "in Antalya") },
        { q: "Can I get Turkish citizenship by buying property in Antalya?", a: citizenship(c, "in Antalya") },
        {
          q: "Is Antalya more expensive than Alanya?",
          a: c.m2.alanya && c.m2.antalya && c.m2.antalya > c.m2.alanya
            ? `Yes. Ready apartments in Antalya cost ${eur(c.m2.antalya)} per square metre on average, and in Alanya ${eur(c.m2.alanya)}. But prices differ a lot within Antalya: Kepez is much cheaper than the districts by the sea.`
            : "Usually yes, but it depends on the district: Kepez is much cheaper than the districts by the sea.",
        },
        {
          q: "What can I buy in Antalya for under €100,000?",
          a: c.under100
            ? `${propsN(c.under100)} now ${pluralEn(c.under100, "costs", "cost")} €100,000 or less. Most often these are flats in Kepez or small flats in buildings under construction.`
            : "There are no such properties in the catalogue right now. Send a request and we will write to you when a suitable one appears.",
        },
        remote("in Antalya"),
      ],
    },
    apartments: {
      title: (st) => `Apartments for sale in Antalya, Turkey: ${st.n} from ${price(st.min)}`,
      description: (st) => `${flatsN(st.n)} for sale in Antalya, Turkey, from ${price(st.min)}. Prices by district and layout: flats in Konyaaltı, Lara, Aksu and Kepez, resale and new builds.`,
      lead: (c) => list(`${flatsN(c.st.n)} for sale in Antalya from ${price(c.st.min)}.`, typical(c)),
      about: "About apartments in Antalya",
      parts: (c) => [
        {
          h: "Apartment prices in Antalya",
          p: [
            list(`The catalogue has ${flatsN(c.st.n)}, and the most affordable one costs ${price(c.st.min)}.`, typical(c)),
            list(meter(c), ones(c)),
          ],
          links: [["Apartments under €150,000", geo("antalya", "sale/apartments/price-to-150000/")], ["Affordable apartments", geo("antalya", "sale/apartments/cheap/")]],
        },
        {
          h: "Apartments near the beach",
          p: ["The flats closest to the beach are in Konyaaltı and on the Lara coast. Konyaaltı has a pebble beach, Lara a sandy one. Prices fall as you move away from the promenade, so a flat 15 minutes' walk from the sea is often better value than one in the first row."],
          links: [["Sea view apartments", geo("antalya", "sale/apartments/sea-view/")], ["Apartments in Konyaaltı", geo("antalya", "konyaalti/sale/apartments/")], ["Apartments in Muratpaşa", geo("antalya", "muratpasa/sale/apartments/")]],
        },
        {
          h: "New build or ready apartment",
          p: [
            `The catalogue has ${c.st.newCount} new-build and ${c.st.resaleCount} resale listings. Most new builds are in Aksu, and most ready flats in Konyaaltı and Muratpaşa.`,
            "With a developer you can pay in stages until completion. A ready flat can be seen in full, but in Antalya it is sold without furniture more often than in Alanya, so allow for that in your budget.",
          ],
          links: [["From developers", geo("antalya", "sale/apartments/from-developer/")], ["Resale apartments", geo("antalya", "sale/apartments/resale/")]],
        },
        {
          h: "How to choose an apartment",
          p: [
            "For a family look at the school, the clinic and the way to work, and for letting at the tram, the university and the beach. Check the heating: it can be gas, underfloor heating or air conditioners, and winter bills differ.",
            "Before the deposit find out the aidat, the monthly maintenance fee, whether the building has an iskan and whether the seller has any debts.",
          ],
          links: [["Property checks", R.service("due-diligence")], ["Airport transfer", R.transfer]],
        },
      ],
      faq: (c) => [
        { q: "How much is an apartment in Antalya?", a: list(`From ${price(c.st.min)} to ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Where are the cheapest apartments in Antalya?",
          a: c.low && c.high
            ? `By price per square metre it is now ${c.low.name}, ${eur(c.low.m2!)} on average. For comparison, ${c.high.name} costs about ${eur(c.high.m2!)}.`
            : "Usually in Kepez and other districts further from the sea. Send us your budget and we will find options.",
        },
        installment(c),
        costs(c, "in Antalya"),
        {
          q: "Which district of Antalya is best for families?",
          a: "Most families look at Konyaaltı and Muratpaşa: there are many schools, parks and clinics, and the sea is close. If you need a larger flat for the same money, look at Kepez. A house with a garden is easier to find in Döşemealtı.",
        },
        {
          q: "Can I rent out an apartment in Antalya?",
          a: "Long-term letting is allowed. Letting to tourists for up to 100 days needs a permit, and its conditions depend on the building, including the consent of the neighbours. If you buy to let, check this before the deal.",
        },
        {
          q: "Can I buy an apartment in Antalya directly from the owner?",
          a: "Yes, the law allows it. But then you check the owner, mortgages, iskan and debts yourself. If you agree on a deal directly, at least order a document check before the deposit.",
        },
      ],
    },
  },

  mersin: {
    city: {
      title: (st) => `Property for sale in Mersin, Turkey: ${st.n} projects | AZPO`,
      description: (st) => `Property for sale in Mersin, Turkey: ${propsN(st.n)} from ${price(st.min)}. New complexes by the sea in Tömük, Tece and Erdemli, areas of the city, airport, what to check.`,
      lead: (c) => list(`${propsN(c.st.n)} in Mersin from ${price(c.st.min)}, mostly apartments in new complexes by the sea.`, c.middle && `In half of the complexes prices start at ${eur(c.middle)} or less.`, "Online viewings, document checks and support until you receive the title deed (TAPU)."),
      about: "About Mersin",
      parts: (c) => [
        {
          h: "How much does property in Mersin cost?",
          p: [
            list(
              `Prices start from ${price(c.st.min)}.`,
              c.middle && `In half of the complexes the most affordable flat costs ${eur(c.middle)} or less.`,
              "It is one of the most affordable seaside cities in our catalogue.",
            ),
            "Almost everything we offer in Mersin is a developer's complex, so each listing shows two prices: for the smallest and for the largest flat.",
          ],
          links: [["Apartments in Mersin", geo("mersin", "sale/apartments/")]],
        },
        {
          h: "What kind of city is it?",
          p: [
            "Mersin is a large port city in the east of the Mediterranean coast. About 1.9 million people live in the province (2023 data). It has a port, a university and large hospitals, and life does not depend on the tourist season.",
            "Adnan Menderes Boulevard runs along the sea for 7 km, with parks, cafés and a marina. There are fewer foreign visitors than in Alanya, so daily life is harder without some Turkish.",
          ],
        },
        {
          h: "Areas where we offer apartments",
          p: ["The city is growing west along the coast, and most new complexes are built there."],
          list: [
            ["Tömük (Erdemli)", "27 km from the centre of Mersin, new neighbourhoods right by the sea, many complexes with pools"],
            ["Kocahasanlı (Erdemli)", "5 km from the centre of Erdemli, a sandy beach"],
            ["Tece (Mezitli)", "West of the city, near Soli beach"],
            ["Çiftlikköy (Yenişehir)", "A residential area by Mersin University"],
          ],
        },
        {
          h: "How to get there",
          p: ["Çukurova airport opened in August 2024 and serves both Mersin and Adana. It is about 45 km from the centre of Mersin, and Tömük is about 27 km further."],
          links: [["Transfer", R.transfer]],
        },
        {
          h: "Beaches",
          p: ["The city centre has the promenade and the port, so people usually go west to swim. There are sandy beaches in Mezitli (Soli) and in Erdemli, and the best known is by the castle of Kızkalesi."],
        },
        {
          h: "Mersin and the Akkuyu nuclear plant",
          p: [
            "The Akkuyu plant is being built near the village of Büyükeceli, about 140 km from Mersin by road. As of December 2026 the first unit is being prepared for start-up, and its electricity is promised for 2027.",
            "The construction supports demand for rented homes near the plant. Tömük and Mersin itself are far from it, so do not count on tenants from the construction site here.",
          ],
        },
        {
          h: "Mersin or Alanya?",
          p: ["Mersin has lower starting prices and more new buildings. Alanya has more ready homes, a larger foreign community and more resort life. If you want a viewing and a deal near our office, start with Alanya or Antalya."],
          links: [["Property in Alanya", geo("alanya")], ["Property in Antalya", geo("antalya")]],
        },
        {
          h: "How to view and buy",
          p: ["AZPO offices are in Alanya and Antalya, so we first show properties in Mersin on a video call and arrange a visit in advance. Before the deposit we check the developer, the construction permit, the land and the contract."],
          links: [["Contact us", R.contacts], ["How we check a property", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        {
          q: "How much does a home in Mersin cost?",
          a: list(
            `The AZPO catalogue now has ${propsN(c.st.n)} priced from ${price(c.st.min)} to ${top(c.st.max)}.`,
            c.middle && `In half of the complexes prices start at ${eur(c.middle)} or less.`,
            "The upper end is large premium flats in the city.",
          ),
        },
        foreigner("in Mersin"),
        {
          q: "Are there houses and villas for sale in Mersin?",
          a: c.villas.n
            ? `Yes, ${c.villas.n} ${pluralEn(c.villas.n, "villa", "villas")} from ${price(c.villas.min)} at the moment.`
            : "The catalogue now has only flats in new complexes. If you need a house, send us your budget and the area, and we will look for one.",
        },
        { q: "Do I get a residence permit if I buy property in Mersin?", a: residence(false, "in Mersin") },
        { q: "Can I get Turkish citizenship by buying property in Mersin?", a: citizenship(c, "in Mersin") },
        { q: "How far is Akkuyu from Mersin?", a: "About 140 km by road. The plant is being built near the village of Büyükeceli in the Gülnar district, west of the city." },
        remote("in Mersin"),
      ],
    },
    apartments: {
      title: (st) => `Apartments for sale in Mersin, Turkey: ${complexesN(st.n)} from ${price(st.min)}`,
      description: (st) => `Apartments for sale in Mersin, Turkey: ${complexesN(st.n)} from ${price(st.min)}. Studios, 1+1, 2+1 and 3+1 flats near the sea, developer prices and instalments.`,
      lead: (c) =>
        list(
          `${complexesN(c.st.n)} with apartments for sale in Mersin, prices from ${price(c.st.min)}.`,
          c.middle && `In half of them the most affordable flat costs ${eur(c.middle)} or less.`,
        ),
      about: "About apartments in Mersin",
      parts: (c) => [
        {
          h: "Apartment prices in Mersin",
          p: [
            list(`The most affordable flat in the catalogue costs ${price(c.st.min)}.`, c.middle && `In half of the complexes prices start at ${eur(c.middle)} or less.`),
            "The price depends most on the distance to the sea and the completion date. Flats in the centre of Mersin and on the seafront cost much more than in Tömük and Erdemli.",
          ],
          links: [["Affordable apartments", geo("mersin", "sale/apartments/cheap/")]],
        },
        {
          h: "What is being built",
          p: [
            "Most often these are large complexes of one hundred to five hundred flats with a pool, a gym and a playground. Studios and 1+1 flats are bought for holidays and letting, 2+1 and 3+1 for a family.",
            "The completion date is in the listing. If the building is already finished, ask to see the iskan (occupancy permit) and the flat itself on a video call, not only renders.",
          ],
        },
        {
          h: "Where to buy",
          p: ["For holidays by the sea look at Tömük and Erdemli: the beach is close and prices are lower. For living here all year Mezitli and Yenişehir are better: schools, hospitals, the university and jobs are closer."],
          links: [["More about the areas of Mersin", geo("mersin")]],
        },
        {
          h: "What to check with the developer",
          p: ["The construction permit, who owns the land, which buildings the company has already completed, and what the contract says about dates and penalties. Tie the payments to the stages of construction."],
          links: [["Property checks", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        {
          q: "How much is an apartment in Mersin?",
          a: list(`From ${price(c.st.min)} to ${top(c.st.max)} in our catalogue.`, c.middle && `In half of the complexes the most affordable flat costs ${eur(c.middle)} or less.`),
        },
        {
          q: "Are there resale apartments in Mersin?",
          a: c.st.resaleCount
            ? `Yes, the catalogue now has ${c.st.resaleCount} resale ${pluralEn(c.st.resaleCount, "apartment", "apartments")}.`
            : "Our catalogue now has only developers' flats in Mersin, and some of the buildings are already finished. We look for resale homes on request: tell us the area, the layout and your budget.",
        },
        installment(c),
        {
          q: "Are there apartments near the beach in Mersin?",
          a: list(
            "Yes, most complexes in the catalogue are 150 to 750 metres from the water.",
            c.st.seaView && `${c.st.seaView} ${isAre(c.st.seaView)} marked as having a sea view${c.st.firstLine ? `, ${c.st.firstLine} as seafront` : ""}.`,
            "The exact distance is in the listing.",
          ),
        },
        costs(c, "in Mersin"),
        {
          q: "Is it worth buying an apartment in Mersin as an investment?",
          a: "It depends on your goal. Starting prices are lower than in Alanya and Antalya, but many new buildings are going up, so a quick resale is not guaranteed. It is safer to count on long-term rent and choose a building near the sea, the university or jobs.",
        },
      ],
    },
  },
};

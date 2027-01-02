// English texts of the country-wide pages: the same facts as in ru-turkey.ts, written for English-speaking buyers.
import { pluralEn } from "../format";
import { routes } from "../routes";
import type { CityCtx, CountryPages } from "./index";
import { CHECK_LINKS, citizenship, complexesN, eur, flatsN, installment, isAre, list, meter, price, propsN, times, top, typical } from "./en";

const R = routes("en");
const tr = (rest = "") => `/en/turkey/${rest}`;
const flats = (feature = "") => tr(`sale/apartments/${feature && `${feature}/`}`);
const optionsN = (n: number) => `${n} ${pluralEn(n, "option", "options")}`;
const projectsN = (n: number) => `${n} ${pluralEn(n, "project", "projects")}`;

const row = (c: CityCtx, city: string) => c.areas.find((a) => a.slug === city);
const from = (c: CityCtx, city: string) => {
  const a = row(c, city);
  return a?.from && `Prices start from ${price(a.from)}.`;
};
const metre = (c: CityCtx, city: string) => {
  const a = row(c, city);
  return a?.m2 && `Ready apartments cost ${eur(a.m2)} per square metre on average.`;
};
/** The cities with most objects of the page: "in Antalya (105), in Istanbul (51)". */
const where = (c: CityCtx, n = 4) => c.areas.slice(0, n).map((a) => `${a.in} (${a.n})`).join(", ");
const cheapest = (c: CityCtx) => [...c.areas].filter((a) => a.from?.priceEur).sort((a, b) => a.from!.priceEur! - b.from!.priceEur!)[0];
const due = (c: CityCtx) => c.due.map(([y, n]) => `${n} in ${y}`).join(", ");
const CURRENCY = "The currency switch at the top of the site shows prices in euros, dollars, roubles, tenge or lira. The conversion is a guide only: deals are usually paid in euros, dollars or lira.";

const FOREIGNERS =
  "Yes. Citizens of most countries, including the UK, the US and EU states, can buy a home in Turkey in their own name. There are limits: no property in military and special security zones, no more than 30 hectares per person in the whole country, and foreigners together can own no more than 10% of the private land in a district.";
const RESIDENCE = "Yes, if the price in the title deed (TAPU) is at least $200,000, you buy the home to live in, and the address is not in a closed neighbourhood. Some neighbourhoods in Turkey are closed to new residence permits for foreigners, so we check the address before the deposit.";

export const EN_CITIES: Record<string, string> = {
  alanya: "a seaside town with a large international community",
  antalya: "a big city with an airport and universities",
  istanbul: "a megacity for work and business",
  fethiye: "bays and Ölüdeniz beach, mostly villas",
  belek: "a golf resort near Antalya airport",
  mersin: "a port city, new complexes by the sea",
  bodrum: "an upmarket resort on the Aegean Sea",
};

export const EN_TURKEY: CountryPages = {
  home: {
    title: (st) => `Property for sale in Turkey: ${st.n} listings from ${price(st.min)} | AZPO`,
    description: (st) => `Buy property in Turkey: ${propsN(st.n)} from ${price(st.min)}. Prices by city, apartments, villas and new developments, document checks and online viewings.`,
    lead: (c) => list(
      `${propsN(c.st.n)} for sale in Turkey from ${price(c.st.min)}: apartments, villas and new developments in ${c.areas.length} ${pluralEn(c.areas.length, "city", "cities")}.`,
      typical({ ...c, layouts: c.layouts.slice(0, 2) }),
      "We show homes online, check the documents and guide the deal until you receive the title deed.",
    ),
    about: "About property in Turkey",
    parts: (c) => [
      {
        h: "How much does property in Turkey cost?",
        p: [
          list(`Prices in the catalogue start from ${price(c.st.min)}.`, typical(c), meter(c), c.villas.n && `Villas and houses cost from ${price(c.villas.min)}.`),
          "The price depends most on the city, the distance to the sea and the age of the building. So choose the city first, then the district, and only then the home.",
        ],
        links: [["Apartments in Turkey", flats()], ["Villas and houses", tr("sale/villas/")], ["New developments", tr("sale/complexes/")]],
      },
      {
        h: "Which city should you choose?",
        p: ["A short guide to the cities where we sell homes:"],
        list: ([
          ["alanya", "Alanya", "A relaxed seaside town with a large international community, so it is easy to settle in. Winters are quiet, and Antalya airport is about two hours away."],
          ["antalya", "Antalya", "A big city with an international airport, universities and hospitals, busy all year round. The downsides are traffic and the price per metre near the beaches."],
          ["mersin", "Mersin", "A port city in the east of the coast. New complexes by the sea and a low entry price, but fewer tourists and fewer foreign neighbours."],
          ["istanbul", "Istanbul", "A megacity for work, study and business. Here you choose a district and its transport links, not a beach."],
          ["fethiye", "Fethiye", "Bays, islands and Ölüdeniz beach. People come here for a villa and for quiet."],
          ["belek", "Belek", "Golf courses and large hotels about 30 km from Antalya airport. Good for holidays and a house with a garden."],
          ["bodrum", "Bodrum", "An upmarket resort on the Aegean Sea, where most buyers look for a villa with a view."],
        ] as const).filter(([slug]) => row(c, slug)).map(([slug, name, text]) => [name, list(text, from(c, slug), metre(c, slug))]),
        links: [["Property in Alanya", tr("alanya/")], ["Property in Antalya", tr("antalya/")], ["Property in Mersin", tr("mersin/")]],
      },
      {
        h: "How buying works",
        p: [
          "You choose a home, the documents are checked, you sign a contract and pay a deposit. Then come the tax number, currency exchange at a bank, DASK earthquake insurance and the deal at the land registry. On the day of the deal the buyer receives the TAPU, the title deed.",
          "If you can't travel, we show homes on a video call, and the deal can be signed with a notarised power of attorney.",
        ],
        links: [["How we check a property", R.service("due-diligence")], ["After-sales service", R.service("after-sales")]],
      },
      {
        h: "Residence permit and citizenship",
        p: [
          "For a residence permit the price in the title deed must be at least $200,000. For citizenship you need to buy property worth at least $400,000 and keep it for three years. Both programmes have other conditions too, so tell us your goal before you choose a home.",
        ],
        links: [["Homes for a residence permit", tr("sale/residence-permit/")], ["Homes for citizenship", tr("sale/citizenship/")]],
      },
      {
        h: "About AZPO",
        p: ["AZPO has worked in Turkey since 2003. We only sell property, and we have offices in Alanya and Antalya. Homes in other cities are first shown on a video call, and a visit is arranged in advance."],
        links: [["About the company", R.about], ["Offices and phones", R.contacts]],
      },
    ],
    faq: (c) => [
      {
        q: "How much does property in Turkey cost?",
        a: list(
          `The AZPO catalogue now has ${propsN(c.st.n)} from ${price(c.st.min)}.`,
          c.flats.n && `Apartments start from ${price(c.flats.min)}${c.villas.n ? `, villas and houses from ${price(c.villas.min)}` : ""}.`,
          meter(c),
        ),
      },
      { q: "Can foreigners buy property in Turkey?", a: FOREIGNERS },
      {
        q: "Where is the best place to buy property in Turkey?",
        a: "It depends on your goal. For quiet life by the sea people often choose Alanya, for life in a big city Antalya, for a small budget and new buildings Mersin. For work and business look at Istanbul, for a villa at Fethiye, Belek and Bodrum.",
      },
      {
        q: "Which is cheaper: Alanya, Antalya or Mersin?",
        a: list(
          c.m2.alanya && c.m2.antalya && `Ready apartments cost ${eur(c.m2.alanya)} per square metre on average in Alanya and ${eur(c.m2.antalya)} in Antalya.`,
          !c.m2.mersin && row(c, "mersin")?.from && `In Mersin the catalogue has only new complexes, and prices start from ${price(row(c, "mersin")!.from)}.`,
          "Compare the monthly fee, the age of the building and the way to the sea too, not only the price per metre.",
        ),
      },
      { q: "Can I get a residence permit by buying property in Turkey?", a: RESIDENCE },
      { q: "Can I get Turkish citizenship by buying property?", a: citizenship(c, "in Turkey") },
      {
        q: "What is a TAPU?",
        a: "A TAPU is the title deed to property in Turkey. The land registry issues it on the day of the deal. It shows the owner, the address and the share. It is also used to check who is selling and whether there is a mortgage or a seizure on the property.",
      },
      { q: "In which currency do I pay?", a: CURRENCY },
      {
        q: "Can I buy property in Turkey without visiting?",
        a: "Yes. An AZPO specialist shows you the home on a video call, then the documents are checked. The deal can be signed with a power of attorney, made by a notary in Turkey or in your country with an apostille and a translation.",
      },
    ],
  },

  apartments: {
    tables: ["layouts"],
    title: (st) => `Apartments for sale in Turkey: ${st.n} flats from ${price(st.min)} | AZPO`,
    description: (st) => `Apartments and flats for sale in Turkey: ${optionsN(st.n)} from ${price(st.min)}. Prices of 1+1, 2+1 and 3+1 by city, by the sea, cheap, furnished and new-build.`,
    lead: (c) => list(`${flatsN(c.st.n)} and flats in complexes for sale in Turkey from ${price(c.st.min)}.`, typical(c), "Compare prices by city and by layout below."),
    about: "About apartments in Turkey",
    parts: (c) => {
      const low = cheapest(c);
      return [
        {
          h: "Apartment prices in Turkey",
          p: [
            list(`The most affordable apartment in the catalogue costs ${price(c.st.min)}${low?.from === c.st.min ? ` and is ${low.in}` : ""}.`, typical(c), meter(c)),
            c.low && c.high ? `Ready apartments are cheapest ${c.low.in}, about ${eur(c.low.m2!)} per square metre, and most expensive ${c.high.in}, about ${eur(c.high.m2!)}. That is ${times(c.high.m2!, c.low.m2!)} times more.` : "",
          ],
          links: [["Apartments in Alanya", tr("alanya/sale/apartments/")], ["Apartments in Antalya", tr("antalya/sale/apartments/")], ["Apartments in Mersin", tr("mersin/sale/apartments/")]],
        },
        {
          h: "Apartments by the sea",
          p: [
            list(
              c.sea(500) && `${optionsN(c.sea(500))} ${isAre(c.sea(500))} within 500 metres of the sea, and ${c.sea(1000)} within a kilometre.`,
              c.st.firstLine && `${c.st.firstLine} ${isAre(c.st.firstLine)} on the beachfront, and ${c.st.seaView} have a sea view.`,
            ),
            "Each listing shows the distance to the sea. Check the way there too: sometimes a main road lies between the building and the beach, and the nearest crossing is far away.",
          ],
          links: [["Beachfront", flats("first-line")], ["With a sea view", flats("sea-view")]],
        },
        {
          h: "Cheap apartments",
          p: [
            list(
              c.under100 && `Up to €100,000 there ${isAre(c.under100)} now ${optionsN(c.under100)}, and ${c.upTo(150_000)} up to €150,000.`,
              "For this money people usually buy a 1+1: in Alanya away from the very centre or in an older building, in Mersin in a new complex.",
            ),
            "Check a cheap apartment as carefully as an expensive one. Unpaid monthly fees, a missing occupancy permit and old pipes can cost more than you saved.",
          ],
          links: [["Cheap apartments", flats("cheap")], ["Up to €100,000", flats("price-to-100000")], ["Up to €150,000", flats("price-to-150000")]],
        },
        {
          h: "What 1+1 and 2+1 mean",
          p: ["The first number is the bedrooms, the second is the living room, usually with an open kitchen. So a 1+1 is a one-bedroom apartment, a 2+1 has two bedrooms, and a studio is written as 1+0."],
          links: [["One bedroom", flats("1-bedroom")], ["Two bedrooms", flats("2-bedrooms")], ["Three bedrooms", flats("3-bedrooms")], ["Four bedrooms", flats("4-bedrooms")]],
        },
        {
          h: "Resale or new build?",
          p: [
            list(
              `The resale market now has ${flatsN(c.st.resaleCount)}, new buildings ${optionsN(c.st.newCount)}.`,
              c.furnished && `${c.furnished} ${isAre(c.furnished)} sold furnished.`,
            ),
            "With a resale apartment you see exactly what you get and can move in at once. A new build has less wear and sometimes instalments from the developer, but furniture is usually bought separately.",
          ],
          links: [["Resale apartments", flats("resale")], ["New-build apartments", flats("new")], ["From developers", flats("from-developer")]],
        },
        {
          h: "What to check before the deposit",
          p: ["Who is the owner in the title deed, whether there is a mortgage or a seizure, whether the building has an iskan (an occupancy permit), and whether monthly fees and bills are paid. If you need a residence permit, check the address separately."],
          links: CHECK_LINKS,
        },
      ];
    },
    faq: (c) => {
      const low = cheapest(c);
      return [
        { q: "How much does an apartment in Turkey cost?", a: list(`In the AZPO catalogue from ${price(c.st.min)} to ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Where are the cheapest apartments in Turkey?",
          a: list(
            low && `The lowest price in the catalogue is now ${low.in}: from ${price(low.from)}.`,
            c.low && `By the price per metre of ready apartments, ${c.low.name} is the most affordable: ${eur(c.low.m2!)} on average.`,
            "Within a city, districts away from the sea and older buildings are cheaper.",
          ),
        },
        {
          q: "What documents do I need to buy an apartment in Turkey?",
          a: "A passport with a translation and a Turkish tax number, which the tax office issues on your passport. The deal also needs DASK earthquake insurance. A valuation report is required only if you buy for citizenship or with a mortgage. Most buyers open an account in a Turkish bank to pay.",
        },
        installment(c),
        {
          q: "Can I buy directly from the owner?",
          a: "Yes, the law allows it. But first make sure that the seller is the owner in the title deed and that the apartment has no mortgage, seizure or debts. Do not send a deposit before the documents are checked and a written contract is signed.",
        },
        {
          q: "Does any apartment qualify for a residence permit?",
          a: "No. The price in the title deed must be at least $200,000, and the address must not be in a neighbourhood closed to new residence permits. Cheaper apartments are fine for holidays and letting, but not for a permit based on property.",
        },
        {
          q: "How much does it cost to keep an apartment?",
          a: "Every month the owner pays aidat, a fee for cleaning, security, the pool, the lift and the garden. It depends on the complex, so ask how much it is before the deposit. Water, electricity, internet, the yearly property tax and DASK insurance are paid separately.",
        },
      ];
    },
  },

  houses: {
    h1: "Villas and houses for sale in Turkey",
    tables: ["houses"],
    title: (st) => `Villas and houses for sale in Turkey: ${st.n} from ${price(st.min)} | AZPO`,
    description: (st) => `Villas and houses for sale in Turkey: ${optionsN(st.n)} from ${price(st.min)}. Prices by city and bedrooms, homes by the sea, with a pool and land, document checks.`,
    lead: (c) => list(
      `Villas and houses for sale in Turkey: ${optionsN(c.st.n)} from ${price(c.st.min)}.`,
      c.middle && `Half of them cost no more than ${eur(c.middle)}.`,
      "There are homes by the sea, with a pool and with land.",
    ),
    about: "About villas and houses in Turkey",
    parts: (c) => [
      {
        h: "How much does a villa in Turkey cost?",
        p: [
          list(
            `Prices start from ${price(c.st.min)}.`,
            c.middle && `Half of the homes in the catalogue cost no more than ${eur(c.middle)}.`,
            c.houses.length > 1 && `A ${c.houses.map((h, i) => `${h.layout}${h.layout === "5+1" ? " or larger" : ""}${i ? "" : " villa usually costs"} about ${eur(h.median)}`).join(", a ")}.`,
          ),
          list(c.low && c.high && `By the price per metre ${c.low.name} is the most affordable, about ${eur(c.low.m2!)}, and ${c.high.name} the most expensive, about ${eur(c.high.m2!)}.`, "The plot, the view and the distance to the sea matter most."),
        ],
        links: [["Villas in Alanya", tr("alanya/sale/villas/")], ["Villas in Antalya", tr("antalya/sale/villas/")], ["Villas in Fethiye", tr("fethiye/sale/villas/")]],
      },
      {
        h: "Villa, house or townhouse?",
        p: [
          "In Turkish listings almost any home with its own entrance is called a villa. It can be a house on its own plot, half of a semi-detached house or a villa inside a complex. So ask three things: are there shared walls, whose land is it, and whose pool.",
          "In a complex you pay a monthly fee for security, the garden and the roads. With a separate house all of this is up to you, and so are the decisions.",
        ],
      },
      {
        h: "Houses by the sea",
        p: [
          list(
            c.sea(500) && `${c.sea(500)} ${isAre(c.sea(500))} within 500 metres of the sea, ${c.sea(1000)} within a kilometre.`,
            c.st.seaView && `${c.st.seaView} have a sea view.`,
            "A house right on the beach is rare and expensive, because there is little land by the water.",
          ),
          "Many villas stand on hillsides: the view is better, but you need a car to get to the beach. Check the road, the parking and the stairs.",
        ],
        links: [["With a sea view", tr("sale/villas/sea-view/")]],
      },
      {
        h: "Cheap villas and houses",
        p: [
          list(
            c.upTo(300_000) && `Up to €300,000 there ${isAre(c.upTo(300_000))} now ${optionsN(c.upTo(300_000))}${c.upTo(200_000) ? `, ${c.upTo(200_000)} of them up to €200,000` : ""}.`,
            "The lowest prices are usually for small houses in complexes and homes away from the sea.",
          ),
          "Most houses in the catalogue are on the coast. If you want a village house or a large plot, send us a request and we will look for one.",
        ],
        links: [["Cheap villas", tr("sale/villas/cheap/")]],
      },
      {
        h: "Buying land to build on",
        p: [
          "A foreigner can buy land without a building, but must submit a building project to the ministry within two years. If this is not done, the land has to be sold.",
          "Find out what the land is zoned for before you buy. A house usually can't be built on farmland, and a house that already stands there may have no permit.",
        ],
      },
      {
        h: "What to check in a house",
        p: [
          "The iskan (occupancy permit) for the house and permits for extensions, the pool and the garage. The borders of the plot in the land registry. Mortgages, seizures and debts. Where the water comes from and whether there is a sewer.",
          "Ask when the house was built: new earthquake standards have applied in Turkey since 2019. Find out how it is heated: winters on the coast are damp, and a detached house cools down faster than an apartment.",
        ],
        links: CHECK_LINKS,
      },
    ],
    faq: (c) => [
      { q: "How much does a house in Turkey cost?", a: list(`In the AZPO catalogue from ${price(c.st.min)} to ${top(c.st.max)}.`, c.middle && `Half of the villas and houses cost no more than ${eur(c.middle)}.`) },
      {
        q: "Where in Turkey are villas cheaper?",
        a: list(c.low && `By the price per metre it is now ${c.low.name}: ${eur(c.low.m2!)} on average.`, cheapest(c) && `The lowest price for a whole house is ${cheapest(c)!.in}: from ${price(cheapest(c)!.from)}.`, c.high && `The most expensive are homes ${c.high.in} and on plots right by the sea.`),
      },
      {
        q: "Can a foreigner buy a house with land?",
        a: "Yes, a house is bought together with the plot it stands on. You can't buy in military and special zones, and one foreigner can own no more than 30 hectares of land in Turkey in total.",
      },
      {
        q: "Can I buy a plot and build a house?",
        a: "Yes, if homes are allowed on the plot. The project must be submitted for approval within two years after the purchase, otherwise the land has to be sold. Before the deal, check the zoning and the building rules with the municipality.",
      },
      {
        q: "Are there houses on the beach in the catalogue?",
        a: c.st.firstLine || c.sea(500)
          ? `${c.st.firstLine ? `The beachfront now has ${optionsN(c.st.firstLine)}` : "There are no beachfront houses now"}, and ${c.sea(500)} ${isAre(c.sea(500))} within 500 metres of the sea. Each listing shows the distance.`
          : "Not at the moment, but the catalogue changes. Send us a request, and we will write to you when a suitable house appears.",
      },
      {
        q: "How much does it cost to run a house in Turkey?",
        a: "You pay for electricity, water, heating, the garden and the pool, DASK insurance and property tax. In a complex the monthly fee covers part of this, in a separate house you hire people yourself. Ask the seller for the bills of the last year.",
      },
      { q: "Can I get a residence permit by buying a house?", a: RESIDENCE },
    ],
  },

  complexes: {
    h1: "New developments in Turkey",
    tables: ["entry"],
    title: (st) => `New developments in Turkey: ${projectsN(st.n)} from ${price(st.min)} | AZPO`,
    description: (st) => `New developments and residential complexes in Turkey: ${projectsN(st.n)} from ${price(st.min)}. Cities, completion dates, facilities, developer and contract checks.`,
    lead: (c) => list(
      `${projectsN(c.st.n)} in Turkey, apartments from ${price(c.st.min)}.`,
      c.middle && `In half of them prices start at ${eur(c.middle)} or less.`,
      "Each page shows layouts, the completion date and the facilities.",
    ),
    about: "About new developments in Turkey",
    parts: (c) => [
      {
        h: "How much do new developments cost?",
        p: [
          list(`The most affordable apartment costs ${price(c.st.min)}.`, c.middle && `In half of the complexes the first price is ${eur(c.middle)} or less.`),
          "A complex has two prices: for its smallest and its largest apartment. To compare two buildings, take the same layout, floor and view.",
        ],
        links: [["New-build apartments", flats("new")], ["Apartments from developers", flats("from-developer")]],
      },
      {
        h: "Where are they built?",
        p: [
          list(c.areas.length > 0 && `Most complexes in the catalogue are ${where(c)}.`, "In Antalya many new buildings are in Aksu, next to the airport, in Alanya all along the coast, and in Mersin to the west of the city."),
        ],
        links: [["New developments in Antalya", tr("antalya/sale/complexes/")], ["New developments in Alanya", tr("alanya/sale/complexes/")], ["New developments in Istanbul", tr("istanbul/sale/complexes/")]],
      },
      {
        h: "Completion dates",
        p: [
          list(
            c.due.length > 0
              ? `${complexesN(c.due.reduce((s, [, n]) => s + n, 0))} ${isAre(c.due.reduce((s, [, n]) => s + n, 0))} due this year or later: ${due(c)}. The others should already be finished according to plan.`
              : "According to plan most complexes in the catalogue should already be finished.",
            "Plans and reality do not always match, so before the viewing we find out what stage the building is at and whether it has an iskan, an occupancy permit.",
          ),
        ],
      },
      {
        h: "What the complexes offer",
        p: [
          list(
            c.extras.pool && `${c.extras.pool} of ${c.st.n} have an outdoor pool.`,
            c.extras.gym && c.extras.sauna && c.extras.kids && `${c.extras.gym} have a gym, ${c.extras.kids} a playground and ${c.extras.sauna} a sauna.`,
            c.extras.indoor && `${c.extras.indoor} have an indoor pool, which works in winter too.`,
          ),
          "Residents pay for all this through the monthly fee. The larger the grounds and the more services there are, the higher the fee, so choose what you will really use.",
        ],
      },
      {
        h: "How to check a complex",
        p: [
          "Look at the building permit, at who owns the land and at what the developer has already finished. Visit a completed building of the same company and talk to the residents. The contract should state the completion date, the area, the materials and the penalty for a delay.",
        ],
        links: [["How we check a property", R.service("due-diligence")]],
      },
    ],
    faq: (c) => [
      { q: "How much does a new-build apartment in Turkey cost?", a: list(`Prices in the complexes start from ${price(c.st.min)}.`, c.middle && `In half of them the most affordable apartment costs ${eur(c.middle)} or less.`) },
      {
        q: "Which developments are still under construction?",
        a: c.due.length
          ? `By the dates in the listings: ${due(c)}. Ask our specialist, who will find out the stage of construction and which apartments are left.`
          : "According to plan the complexes in the catalogue should already be finished. If you need an early stage, send us a request and we will look for projects that are not on the site yet.",
      },
      {
        q: "Are there new developments by the sea?",
        a: list(c.sea(500) && `Yes. ${complexesN(c.sea(500))} ${isAre(c.sea(500))} within 500 metres of the sea and ${c.sea(1000)} within a kilometre.`, c.st.seaView && `${c.st.seaView} have a sea view.`, "The page of each complex shows the exact distance."),
      },
      {
        q: "What does the monthly fee cover?",
        a: "Usually cleaning, security, light in shared areas, the lift, the pool and the garden. Heating and water in your apartment are mostly paid separately. The owners' meeting approves the list and the amount; in a new building the developer does it at first.",
      },
      {
        q: "Is a new build better than a resale home?",
        a: "You get new pipes, lifts and insulation, modern earthquake standards, shared grounds and sometimes instalments. The downsides: there may still be construction around, there is usually no furniture, and completion can be delayed.",
      },
      { q: "Can I get citizenship by buying a new build?", a: "Yes, if the total price is at least $400,000 and you do not sell the property for three years. If the building is not finished, the whole amount must be paid at once under a notarised sale promise. The conditions are checked before the deposit." },
    ],
  },

  new: {
    tables: ["layouts"],
    title: (st) => `New-build apartments in Turkey: ${optionsN(st.n)} from ${price(st.min)}`,
    description: (st) => `New apartments for sale in Turkey: ${optionsN(st.n)} from ${price(st.min)}. Prices of 1+1, 2+1 and 3+1 in new buildings, finishing, handover and document checks.`,
    lead: (c) => list(`${optionsN(c.st.n)} in new buildings in Turkey from ${price(c.st.min)}.`, typical(c), "These are finished apartments and apartments in developers' complexes."),
    about: "About new-build apartments",
    parts: (c) => {
      const pair = c.layouts[0] && c.resale.find((r) => r.layout === c.layouts[0].layout);
      return [
        {
          h: "New or resale: the difference in price",
          p: [
            list(
              typical(c),
              pair && `For comparison, a typical resale ${pair.layout} costs about ${eur(pair.median)}.`,
              "This is only a rough comparison: new buildings are often further from the centre, and their apartments can be smaller.",
            ),
          ],
          links: [["Resale apartments", flats("resale")], ["All apartments", flats()]],
        },
        {
          h: "What a new apartment includes",
          p: ["It usually comes finished: tiles or laminate, doors, kitchen units and bathroom fittings. Furniture, curtains and appliances are often not included. The contract should have an exact list with brands and materials."],
        },
        {
          h: "How to accept a new apartment",
          p: [
            "Check the windows and doors, the water pressure and drains, the sockets, the extractor fan and the slope of the floor in the bathroom and on the balcony. After rain you can see whether the roof or the windows leak. Write your remarks in the handover report before you sign it.",
            "Ask for the iskan. Without this occupancy permit it is harder to connect water and electricity in your name, to apply for a residence permit and to sell the apartment later.",
          ],
          links: [["How we check a property", R.service("due-diligence")], ["Help after the purchase", R.service("after-sales")]],
        },
        {
          h: "Who sells it",
          p: ["An apartment in a new building is sold by the developer or by its first owner. A developer may offer instalments and a choice of floors. With an owner the price is open to discussion, and the apartment is often ready."],
          links: [["Apartments from developers", flats("from-developer")], ["All new developments", tr("sale/complexes/")]],
        },
      ];
    },
    faq: (c) => [
      { q: "How much does a new apartment in Turkey cost?", a: list(`In the catalogue from ${price(c.st.min)}.`, typical(c), meter(c)) },
      {
        q: "Are new apartments sold furnished?",
        a: list("Usually not: a new building has finished walls and floors, a kitchen and a bathroom, and furniture is bought separately.", c.furnished && `But the catalogue also has furnished options, now ${c.furnished}.`, "We help with furniture and repairs after the purchase."),
      },
      {
        q: "When can I move in?",
        a: "Into a finished building right after the deal, when water and electricity are connected in your name. If the building is under construction, after completion and the occupancy permit. The date is in the listing and in the contract.",
      },
      {
        q: "What is an iskan?",
        a: "An iskan is an occupancy permit. The municipality issues it after checking that the building follows the approved project. New buildings sometimes get it a few months after construction ends, so ask what stage the documents are at.",
      },
      {
        q: "Can I let a new apartment right away?",
        a: "Long-term letting is possible once the apartment is ready and furnished. Letting to tourists for up to 100 days needs a permit, and its conditions depend on the building, including the consent of the neighbours. If you buy to let, check this before the deal.",
      },
      {
        q: "How do I know that nothing will be built next door?",
        a: "Look at the neighbouring plots on the map and ask the municipality what can be built there. A sea view is safe only if there is a road, a park or a plot with a height limit in front of the building.",
      },
    ],
  },

  developer: {
    h1: "Off-plan and new apartments from developers in Turkey",
    tables: ["entry"],
    title: (st) => `Off-plan apartments in Turkey from developers: ${optionsN(st.n)}`,
    description: (st) => `Buy an apartment in Turkey from a developer: ${optionsN(st.n)} from ${price(st.min)}. Off-plan and ready homes, instalments, developer checks and buyer's rights.`,
    lead: (c) => list(`${optionsN(c.st.n)} from developers in Turkey, prices from ${price(c.st.min)}.`, "There are finished buildings and buildings under construction.", "We check the developer and the contract before the deposit."),
    about: "About buying from a developer",
    parts: (c) => [
      {
        h: "Why buy from a developer?",
        p: [
          "You can choose the floor and the view while there are apartments left, and you can often pay in parts until completion. At an early stage the price is usually lower than after completion.",
          "In return you wait and take a risk. The building may be late, and you will see the finished apartment only at the end.",
        ],
        links: [["New-build apartments", flats("new")], ["New developments", tr("sale/complexes/")]],
      },
      {
        h: "How the law protects off-plan buyers",
        p: ["If an apartment is sold before the building is finished, the consumer protection law applies. The main points are:"],
        list: [
          ["A permit before a sale", "A developer can't sign a contract until the building permit has been issued."],
          ["A notary or the land registry", "A paper signed only in the sales office is not valid. You need a notarised sale promise or an entry in the land registry."],
          ["14 days to change your mind", "In this period you can withdraw without a reason or a penalty by notifying the seller through a notary."],
          ["Up to 24 months to leave the contract", "You can leave later too, but the developer keeps from 2% to 8% of the price, taxes and fees."],
          ["No longer than 48 months", "This is the maximum time from the contract to the handover."],
          ["A guarantee for large projects", "In a project of 30 or more homes the developer must insure its completion or give another guarantee, such as a bank one."],
        ],
      },
      {
        h: "How to check a developer",
        p: [
          "Ask for the building permit (yapı ruhsatı) and the title deed of the land. Make sure that the company in the contract is the one in the documents. Find out which buildings it has finished and whether they were on time, and visit one of them.",
          "Check that the land is not mortgaged to a bank. Send money only to the account of the company in the contract, never to a private card.",
        ],
        links: [["How we check a property", R.service("due-diligence")]],
      },
      {
        h: "Instalments",
        p: ["The usual scheme is a down payment and then equal payments until completion. Each developer sets its own amount and term. Ask whether the price goes up with instalments, which currency you pay in and what happens if you are late with a payment."],
      },
      {
        h: "When is the best time to buy?",
        p: [
          "At the foundation stage it is cheaper, but you wait longer and risk more. Once the frame is up, you can see that work is going on. In a finished building you pay more, but you see the apartment and the occupancy permit.",
          c.due.length ? `By the listings in the catalogue, these are due this year or later: ${due(c)}. The other buildings should already be finished according to plan.` : "",
        ],
      },
    ],
    faq: (c) => [
      { q: "How much does an apartment from a developer cost in Turkey?", a: list(`In the catalogue from ${price(c.st.min)}.`, c.middle && `In half of the offers the first price is ${eur(c.middle)} or less.`, "This is the price of the smallest apartment in a complex, larger layouts cost more.") },
      {
        q: "Is it safe to buy off-plan in Turkey?",
        a: "It is safer when the documents are in order: a building permit, land without a seizure, a notarised contract and a completion guarantee. Visit finished buildings of the same developer. Be careful if the price is far below the neighbours, if you are asked to pay before a contract or if the seller does not want to go to a notary.",
      },
      {
        q: "What if the building is not finished on time?",
        a: "By law the apartment must be handed over no later than 48 months after the contract, even if the contract says otherwise. If the developer misses the deadline, you can leave the contract without deductions. Agree on a penalty for each month of delay in the contract.",
      },
      {
        q: "Do I pay VAT when I buy from a developer?",
        a: "VAT applies to new homes, so ask at once whether it is included in the price. A foreigner who does not live in Turkey permanently may be exempt if the developer sells the apartment and it has had no owner before. The money must come from abroad in foreign currency, and the apartment can't be sold for three years. Whether this fits your case is checked before the contract.",
      },
      {
        q: "Can I buy off-plan with a power of attorney?",
        a: "Yes. Your representative can sign the sale promise and the deal at the land registry with a notarised power of attorney. Before that we show you the site and the developer's finished buildings on a video call.",
      },
      {
        q: "Does an off-plan apartment qualify for a residence permit?",
        a: "You can apply when the apartment is ready and you have the title deed. The price in the deed must be at least $200,000, and the address must not be in a closed neighbourhood.",
      },
    ],
  },
};

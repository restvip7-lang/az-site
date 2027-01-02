// English texts of the buyer's guide. Rules and amounts were checked on 28.12.2026, the tariffs of 2027 on 02.01.2027, the sources are listed on every page.
import { FOREIGN_FEE, OFFICE_FEE, PAPERS, PROXY, TRANSLATOR, UTILITIES_NEW, UTILITIES_RESALE, VALUATION } from "./costs";
import { SOURCES_EN as S } from "./sources";
import { routes } from "../routes";
import type { GuideTexts } from "./index";

const R = routes("en");
const G = R.guidePage;

export const EN_GUIDE: GuideTexts = {
  "": (c) => ({
    title: "How to buy property in Turkey: a step-by-step guide",
    description: "How to buy property in Turkey as a foreigner: 8 steps from the choice to the title deed, documents, currency exchange, the land registry, costs and mistakes.",
    h1: "How to buy property in Turkey, step by step",
    lead: "Foreigners can buy a flat or a house in Turkey in their own name. You check the property, get a tax number, exchange your currency at a Turkish bank and sign at the land registry. The title deed (TAPU) is issued the same day.",
    facts: [["4%", "title deed fee on the sale price"], ["1 day", "is what the signing itself takes"], ["$200,000", "home price from which a residence permit is possible"], ["$400,000", "amount from which citizenship is possible"]],
    steps: [
      { h: "Goal and budget", p: `Decide what the flat is for: living, holidays, renting out or a residence permit. The city, the area and the lowest suitable price depend on it. Add the paperwork to the price at once, usually 4.5–8% on top. The [cost calculator](${G("costs")}) gives a closer figure.` },
      { h: "Viewing", p: "See the flats in person or by video call with an AZPO specialist. Besides the flat itself, check the noise, the way to the sea and who lives in the building in winter." },
      { h: "Checks before the deposit", p: `A lawyer looks at who owns the property, whether there is a seizure, a mortgage or a debt on it, and whether the building has an occupancy permit (iskan). For a residence permit the neighbourhood is checked too. The full list is on the [property check](${R.service("due-diligence")}) page.` },
      { h: "Tax number", p: "The tax office issues it against your passport. You need it for the deal, for a bank account and for the water and electricity contracts." },
      { h: "Contract and deposit", p: "The contract sets the price, the payment schedule, the date and what happens to the deposit if the deal falls through. A flat in a building under construction is bought under a promise-to-sell contract, certified by a notary." },
      { h: "Money and currency exchange", p: "A Turkish bank exchanges your currency into lira and issues a certificate (döviz alım belgesi, DAB). Since January 2022 the land registry does not register a purchase by a foreigner without it." },
      { h: "Signing at the land registry", p: "The seller and the buyer sign the deed in front of a registry officer. By that day you need earthquake insurance (DASK) and the municipality's value certificate. If you do not speak Turkish, a sworn interpreter is present. The TAPU is handed over at once." },
      { h: "After the purchase", p: `Put the water and electricity in your name, declare the property to the municipality and, if the home qualifies, apply for a residence permit. Our [after-sales service](${R.service("after-sales")}) helps with this.` },
    ],
    body: `
## Can foreigners buy property in Turkey?

Yes. Citizens of most countries, including the UK, the EU, the USA, Russia and Kazakhstan, buy homes in Turkey in their own name and with full ownership. You do not need a Turkish company or a residence permit.

There are limits, but they rarely touch an ordinary flat:

- Property in military and special security zones is not sold to foreigners. This is checked before the deal.
- One foreigner can own up to 30 hectares of land in the whole country.
- In one district (ilçe) foreigners can own up to 10% of the private land.
- For a plot without a building you must submit a project within two years.

## Documents you need

- Passport and its Turkish translation certified by a notary.
- Turkish tax number.
- The bank's currency exchange certificate (DAB).
- Earthquake insurance (DASK), compulsory for a finished home.
- Two biometric photos.
- A power of attorney if someone signs for you.

The seller brings the TAPU, an ID and the municipality's value certificate (rayiç bedel). The price in the deed cannot be lower than the amount in this certificate.

**A valuation report is no longer needed for an ordinary purchase.** The land registry dropped this rule on 9 December 2024. The report is still compulsory for citizenship and for a mortgage.

## How to pay safely

Send the money through a bank, so that there is proof of every payment. For a residence permit and citizenship this is a must: the price in the TAPU is compared with the payments.

On 1 December 2026 Turkey launched a state secure payment system. The money sits in a protected account and goes to the seller at the moment the ownership passes to you. The Ministry of Trade has made the first stage voluntary and will announce later when it becomes compulsory. Its guide has no separate rules for foreigners, and you need the currency exchange certificate (DAB) in any case. The system charges ${c.lira(600)} for a deal, taken from the seller.

Agree on the transfer with your own bank in advance: banks have different rules and timing.

## How to buy without travelling

The deal can be done under a power of attorney. You sign it at a notary in Turkey or in your own country. In the second case it needs an apostille and a Turkish translation.

The document lists what your representative may do: buy a particular property, sign at the land registry, connect water and electricity. It is better to avoid a general power "for everything".

## What the purchase gives you

- **Residence permit.** Possible if the home is worth at least $200,000 in the TAPU and you buy it to live in. The terms and the closed neighbourhoods are on the [residence permit](${R.service("residence-permit")}) page.
- **Citizenship.** Possible from $400,000 if you do not sell for three years. See [citizenship by investment](${R.service("citizenship")}).
- **Income.** You can rent the flat out. Lets of up to 100 days need a permit from the Ministry of Culture and Tourism, and the income is [taxed](${G("taxes")}).

## Common mistakes

- Paying a deposit before the documents are checked.
- Agreeing to write a price below the real one in the TAPU. It risks an extra charge and a penalty, and raises the tax when you sell.
- Not asking about the [aidat](${G("aidat")}), the monthly maintenance fee.
- Buying a flat without an iskan and then failing to get an ordinary water contract.
- Choosing a neighbourhood where residence permits are not given and learning it at the application.
`,
    faq: [
      { q: "How long does it take to buy property in Turkey?", a: "The signing at the land registry takes one day. Before it you need time for the checks, the passport translation, the tax number and the money transfer. The bank is usually what takes longest." },
      { q: "Do I need a valuation report?", a: "Not for an ordinary purchase: the land registry dropped the rule on 9 December 2024. You need it for citizenship or a mortgage. You can always order one for yourself to check the price." },
      { q: "Is property in Turkey freehold or leasehold?", a: "Freehold. The ownership has no end date: you can sell the property, give it away or leave it to your heirs." },
      { q: "Can two people own a flat together?", a: "Yes, both are written in the TAPU with their shares. It is convenient for a residence permit: your spouse applies on the same property." },
      { q: "Do I need a notary?", a: "A finished flat is transferred at the land registry, without a notary. A notary is needed for the passport translation, a power of attorney and a promise-to-sell contract for a building under construction." },
      { q: "Do I need a residence permit to buy?", a: "No. A passport and a Turkish tax number are enough." },
    ],
    sources: [S.valuation, S.guide2026, S.dab, S.gos, S.tariff],
    links: [["Apartments in Alanya", "/en/turkey/alanya/sale/apartments/"], ["Apartments in Antalya", "/en/turkey/antalya/sale/apartments/"], ["New builds from developers", R.complexes], ["Property check", R.service("due-diligence")]],
  }),

  costs: (c) => ({
    title: "Costs of buying property in Turkey: calculator",
    description: "What it costs to buy property in Turkey: a calculator and a table of fees. The 4% title deed fee, land registry service, interpreter, DASK, VAT, commission.",
    h1: "Costs of buying property in Turkey",
    lead: "On top of the price you usually pay 4.5–8%. The largest part is the title deed fee, 4% of the sale price. The rest hardly depends on the price: the land registry service, the interpreter, the currency exchange, insurance and connecting water and electricity.",
    facts: [["4%", "title deed fee, the seller's and the buyer's halves together"], [c.eur(OFFICE_FEE + FOREIGN_FEE).replace("≈ ", ""), "land registry service when a foreigner buys"], ["4.5–8%", "all the costs together, of the price"]],
    body: `
## What the costs are made of

| Cost | How much | Set by |
| Title deed fee (tapu harcı) | 4% of the price in the deed: by law the buyer and the seller pay 2% each | Fees Law No. 492 |
| Land registry service (döner sermaye) | ${c.lira(OFFICE_FEE + FOREIGN_FEE)} | Land registry tariff for 2027 |
| Currency exchange certificate (DAB) | €150–600 | The bank |
| Sworn interpreter at the signing | ${c.lira(...TRANSLATOR)} | The market |
| Passport translation and certification | ${c.lira(...PAPERS)} | Notary and translator |
| DASK insurance, per year | ${c.lira(900, 3600)} for 100 m² | DASK tariff |
| Water and electricity in your name | ${c.lira(UTILITIES_RESALE[0], UTILITIES_NEW[1])} | The suppliers |
| Occupancy permit (iskan) in a new build | up to ${c.lira(40000)} if it is not in the price | Contract with the developer |
| Power of attorney, if you do not travel | ${c.lira(...PROXY)} | Notary |
| Valuation report, for citizenship only | from ${c.lira(VALUATION[0])} | Minimum SPK tariff |

Where a tariff or a law is named, the amount is exact for January 2027. The rest are market guide prices and depend on the bank, the notary and the building.

## Title deed fee: who pays the 4%

The law splits the fee in half: the buyer pays 2% and the seller 2%. In practice the buyer is often asked to pay the whole 4%, so agree on it before the deposit and write it into the contract. The fee is paid on the day of the deal, and without it the registry does not transfer the ownership.

It is counted from the price you declare at the registry. That price cannot be lower than the value in the municipality's certificate. If the price is understated, the tax office charges the missing fee and a penalty of the same size, to both the buyer and the seller. There is another drawback: for a residence permit and citizenship only the price in the TAPU counts.

## Land registry service

Besides the fee, the registry charges for its work. In Alanya and Antalya in 2027 it has two parts:

- ${c.lira(OFFICE_FEE)} for registering one property. In other districts it starts from TRY 2,847.
- ${c.lira(FOREIGN_FEE)} extra when one of the parties is a foreigner. It is the same all over Turkey.

VAT is included. The tariff goes up every January: in 2027 it rose by 27.83%.

## VAT on property

A resale home usually has no VAT: a private seller does not charge it. In a new build the VAT is normally inside the developer's price, but check it in the contract.

For buildings with a permit issued after 1 April 2022 the rate is 10% on the first 150 m² of net area and 20% on the rest.

A foreigner who does not live in Turkey can buy from a developer without VAT. The conditions are:

- it is the first sale of the flat, straight from the developer;
- at least half of the price came to Turkey in foreign currency before the invoice, and the rest within a year;
- you do not sell the flat for three years, otherwise the VAT is paid back with interest.

The developer arranges the exemption, so ask about it before the contract.

## Estate agent's commission

Turkish rules limit the commission to 4% of the price plus VAT for both sides together. Unless agreed otherwise, it is split in half: 2% plus VAT each. Ask how much it is and who pays it before the viewing, and have it written into the contract.

## What people forget

- **Aidat.** The maintenance fee is sometimes asked for several months ahead. The amounts are on the [aidat](${G("aidat")}) page.
- **Furniture and appliances.** New flats are often handed over without them.
- **The first water bill.** In a new flat it includes a one-off connection charge.
- **Property tax.** It is paid every year, and the previous owner's debt can be claimed from the new one. See [taxes](${G("taxes")}).
`,
    faq: [
      { q: "How much does the TAPU cost for a €100,000 flat?", a: `If you pay the whole 4%, the fee is €4,000. The land registry takes another ${c.eur(OFFICE_FEE + FOREIGN_FEE)} for registering a foreign buyer. The calculator on this page adds the other costs.` },
      { q: "Is there a property purchase tax in Turkey?", a: "There is no separate tax. The title deed fee, 4% of the sale price, plays its role. In a new build the price may also include VAT." },
      { q: "How much is the interpreter?", a: `Usually ${c.lira(...TRANSLATOR)}. A sworn interpreter is compulsory if the buyer does not speak Turkish.` },
      { q: "How much is a valuation report?", a: `By the 2027 tariff at least ${c.lira(VALUATION[0])} for a flat under 150 m², and from ${c.lira(27491)} for 150–250 m². Since December 2024 an ordinary purchase does not need it, only citizenship and a mortgage do.` },
      { q: "How did the costs change in 2027?", a: `The title deed fee is still 4%. The land registry service for a deal with a foreigner went up from TRY 27,549 to ${c.lira(OFFICE_FEE + FOREIGN_FEE)}. On 1 January the notaries raised their tariff by 32%, and the minimum price of a valuation report grew too.` },
      { q: "Can I save on the costs?", a: "The honest ways: agree with the seller to split the deed fee, buy from a developer without VAT and compare the exchange terms of two or three banks. Understating the price in the TAPU is dangerous." },
    ],
    sources: [S.deedFee, S.tariff, S.coefficients, S.guide2026, S.valuation, S.valuationFee, S.vat, S.commission, S.notary, S.dask, S.utilities, S.market],
    links: [["How to buy, step by step", R.guide], ["Taxes after the purchase", G("taxes")], ["Property check", R.service("due-diligence")], ["Prices by city and district", R.prices]],
  }),

  taxes: (c) => ({
    title: "Property taxes in Turkey for foreign owners",
    description: "Property tax in Turkey in plain words: 0.1–0.2% a year, tax on rental income and on resale, luxury home tax, VAT and income tax. Rates, dates and examples.",
    h1: "Property taxes in Turkey",
    lead: "Every year the owner of a flat pays property tax, 0.1% or 0.2% of its official value. If you rent the flat out or sell it within five years, income tax is added. Below are the rates, the dates and examples.",
    facts: [["0.2%", "property tax in Antalya, Alanya and Mersin"], ["TRY 74,000", "of rent for 2027 is free of tax"], ["5 years", "after them a sale is free of income tax"]],
    body: `
## Which taxes the owner pays

| Tax | Rate | When |
| Property tax (emlak vergisi) | 0.1% of the official value, 0.2% in metropolitan areas | every year: by the end of May and in November |
| On rent | 15–40% of what exceeds the allowance | declared in March |
| On resale | 15–40% of the gain | only if you owned the flat for less than 5 years |
| On expensive homes (değerli konut) | 0.3–1% of what exceeds the threshold | February and August |
| Waste collection | TRY 5 per m³ of water | inside the water bill |

The 4% title deed fee is paid once, at the purchase. See [costs](${G("costs")}).

## Annual property tax

Homes are taxed at 0.1% of their official value a year. Inside metropolitan areas the rate is double, 0.2%. These include the whole province of Antalya with Alanya, and all of Mersin. Another 10% of the tax goes to the protection of monuments.

Example: the official value of a flat is TRY 3,000,000. The tax is TRY 6,000, with the addition ${c.lira(6600)} a year. The official value is usually below the market price; the municipality knows it.

You pay in two parts: the first from March to May, the second in November. Late payment is charged with interest.

In 2027 the official values went up by 27.83%, the revaluation rate for the year. The tax grew by the same amount.

## How and where to pay

- At the desk of the municipality (belediye) your building belongs to.
- On the municipality's website or through the e-Devlet portal.
- At some banks and PTT post offices, if the municipality works with them.

A new owner first declares the property to the municipality and starts paying from the year after the purchase. For past years the municipality can claim from both the seller and the buyer, so a no-debt certificate is requested before the deal.

## Tax on rental income

Rent from a home for 2027 is free of tax up to TRY 74,000. For 2026 the allowance is smaller, TRY 58,000: it is used in the return filed in March 2027. From the rest you can deduct 15% as expenses without receipts, or your real expenses with documents. What is left is taxed from 15%.

Example for 2027: the flat is let for TRY 20,000 a month, TRY 240,000 a year. Minus the allowance of TRY 74,000 and minus 15% for expenses, TRY 141,100 is left. The tax is 15%, that is ${c.lira(21165)}.

The return is filed in March of the next year and the tax is paid in two parts, in March and July. The rule is the same for residents and non-residents.

Lets of up to 100 days also need a permit from the Ministry of Culture and Tourism.

## Tax when you sell

If you owned the flat for more than five years, the sale is free of income tax. If less, the tax is taken from the gain, not from the whole price.

The gain is the sale price minus the purchase price, raised by the growth of producer prices, and minus the costs of the deal. Then an allowance is deducted: TRY 190,000 for a sale in 2027, TRY 150,000 for a sale in 2026. This is why the real price should stand in the TAPU when you buy.

A person who does not live in Turkey files the return within 15 days after the sale.

## Tax on expensive homes

It applies to homes with an official value in 2027 above ${c.lira(20175000)}. The rate is 0.3–1% and only on what exceeds the threshold. The owner of a single home is exempt.

## Other taxes in Turkey

- **Income tax.** Brackets for 2027: 15% up to TRY 240,000 a year, 20% up to 500,000, 27% up to 1,270,000, 35% up to 6,700,000 and 40% above.
- **VAT (KDV).** The main rate is 20%, some goods and services are taxed at 10% and 1%.
- **Corporate tax.** 25%, for banks and insurers 30%.
- **Accommodation tax.** 2% of the hotel price.

You become a tax resident if you live in Turkey for more than six months a year. A resident declares all income, a non-resident only the Turkish part. Turkey has double tax treaties with the UK, Germany, Russia, Kazakhstan and many other countries, so the same income is not taxed twice.
`,
    faq: [
      { q: "How much is property tax in Turkey?", a: "In Antalya, Alanya and Mersin it is 0.2% of the official value a year, plus 10% of the tax itself for the protection of monuments. In small towns outside metropolitan areas the rate is 0.1%." },
      { q: "When is property tax paid?", a: "In two parts: the first from March to the end of May, the second in November. You can also pay the whole amount in spring." },
      { q: "Do foreigners pay more tax than Turkish citizens?", a: "No. The rates on property, rent and resale are the same for foreigners and Turkish citizens." },
      { q: "Do I pay tax if the flat is empty?", a: "Property tax is always paid, even if nobody lives in the flat. There is no rental tax in this case." },
      { q: "What happens if I do not pay?", a: "The municipality adds interest for every month. A debt also blocks a sale: a no-debt certificate is requested before the deal." },
      { q: "Do I also pay tax in my own country?", a: "It depends on where you are a tax resident. Many countries take into account the tax you have already paid in Turkey. Check the rules with a tax adviser in your country." },
    ],
    sources: [S.propertyTax, S.homeValue, S.rentGuide, S.saleTax, S.incomeTax, S.corporateTax, S.waste],
    links: [["Costs of buying", G("costs")], ["Aidat and utilities", G("aidat")], ["After-sales service", R.service("after-sales")], ["Apartments for investment", "/en/turkey/sale/apartments/investment/"]],
  }),

  tapu: () => ({
    title: "TAPU: the title deed in Turkey, its types and checks",
    description: "What a TAPU is, what is written in a Turkish title deed, how kat mülkiyeti differs from kat irtifakı, red and blue deeds, the iskan and how to check a deed.",
    h1: "TAPU, the title deed in Turkey",
    lead: "TAPU (tapu senedi) is the certificate of property ownership in Turkey. The land registry issues it on the day of the deal. It names the owner, the address, the share of the land and the kind of right: to a finished home or to one under construction.",
    facts: [["The same day", "the registry issues a TAPU in your name"], ["No end date", "the ownership is freehold"], ["2 types", "for a finished building and for a new one"]],
    body: `
## What is written in a TAPU

- Province, district and neighbourhood, the block (ada) and the plot (parsel).
- The area of the plot and the share of the land that belongs to the flat (arsa payı).
- Building, floor and flat number.
- Use: a home (konut or mesken), a shop, an office or land. Only a home qualifies for a residence permit.
- Kind of right: kat mülkiyeti or kat irtifakı.
- The owner's name, share and the date of the record.

The area of the flat itself is usually not in the TAPU; look for it in the building's project. What counts is the record in the registry, not the paper: if the document is lost, the property is still yours.

## Types of title deeds

| Type | Colour | What it means |
| Kat mülkiyeti | red | the building is finished and accepted, the flat is registered as a separate home |
| Kat irtifakı | blue | a right to a flat in a building that is still being built or not yet accepted |
| Land (arsa, tarla) | blue | a building plot or farmland |
| Shared (hisseli) | any | the property has several owners, each with a share |

Kat irtifakı is normal for a new build. In a building where people have lived for many years it is a reason to ask why it was never changed to kat mülkiyeti: usually the iskan is missing or the building differs from its project.

## Red and blue TAPU

The colour shows what stands behind the document. A red one is issued for a flat in an accepted building. A blue one is for land and for flats registered before the building was accepted. When the building gets its iskan, the blue deed is changed for a red one.

The colour is only a hint. Look at the line with the kind of right and at the record in the registry.

## TAPU and iskan: the difference

The TAPU answers whose flat it is. The iskan (yapı kullanma izin belgesi) answers whether people may live in the building: it is the occupancy permit the municipality gives when the building matches its project.

You can get a TAPU without an iskan, but it is hard to sign an ordinary water contract. So for a finished flat both documents are checked.

## How to check a TAPU before you buy

- Compare the name in the TAPU with the seller's passport.
- Ask the registry for a record of encumbrances (takyidat): a mortgage, a seizure, a ban on selling, another person's right of use.
- Compare the flat number in the TAPU with the project and with the door you were shown.
- Check the use and the kind of right.
- If there are several owners, get the consent of each.

The record comes from the Web Tapu system or from the registry itself, usually with the owner's consent. This is part of the [property check](${R.service("due-diligence")}) done by AZPO's legal department.

## How you get a TAPU

The seller and the buyer sign at the land registry, pay the fee and receive the document the same day. If the buyer is not in Turkey, a representative signs under a power of attorney. The whole order is on the [step-by-step](${R.guide}) page, and the amounts are on the [costs](${G("costs")}) page.

Two or more owners can be written in one TAPU. A spouse who wants a residence permit through this flat must have a share.
`,
    faq: [
      { q: "What if the TAPU is lost?", a: "The ownership is confirmed by the record in the land registry, not by the paper. The registry issues a new document against the owner's passport." },
      { q: "Can I buy a flat without an iskan?", a: "You can, but be careful. First find out why it is missing. Without an iskan it is harder to connect water, get a mortgage and sell the flat." },
      { q: "Which is safer, a red or a blue TAPU?", a: "Both are genuine. Red means the building is accepted. Blue is normal for a new build, but in an old building it is a reason for questions." },
      { q: "What language is the TAPU in?", a: "Turkish. You can order a translation for yourself, and if you need the document in another country, an apostille as well." },
      { q: "Can I see my TAPU online?", a: "Yes. The owner sees the property in the Web Tapu system and on the e-Devlet portal." },
      { q: "What does a shared TAPU mean?", a: "The property has several owners, and each has a share. When a share is sold, the other owners have the right to buy it first, so such deals are checked with extra care." },
    ],
    sources: [S.guide2026, S.valuation, S.tariff, S.utilities],
    links: [["Property check", R.service("due-diligence")], ["How to buy, step by step", R.guide], ["Resale homes", "/en/turkey/sale/apartments/resale/"], ["New builds from developers", R.complexes]],
  }),

  aidat: (c) => ({
    title: "Aidat in Turkey: maintenance fees and running costs",
    description: "What aidat is and how much it costs in Alanya, what is included and whether you can skip it. Prices of water, electricity and gas and yearly running costs.",
    h1: "Aidat and running costs of a flat in Turkey",
    lead: `Aidat is the monthly fee owners pay to run the building: security, cleaning, the pool, the lift and the garden. In a complex with a pool in Alanya it is usually ${c.lira(1500, 5000)} a month. On top come water and electricity bills and a few yearly costs.`,
    facts: [[c.eur(1500, 5000).replace("≈ ", ""), "usual aidat in Alanya, a month"], ["5% a month", "interest on a late payment"], ["Once a year", "the owners' meeting approves the amount"]],
    body: `
## What aidat includes

- Cleaning of the entrances and the yard, waste collection.
- Electricity in shared areas, the lift and the generator.
- The pool and the garden.
- Security, a concierge, the management company.
- The gym, the sauna and other facilities.

Water and electricity in the flat itself are not included. Major repairs are usually paid separately too, for example a new facade or a new lift.

## How much aidat is in Alanya

| Building | A month |
| Small building without a pool | from ${c.lira(1500)} |
| Complex with a pool, security and a gym | ${c.lira(2500, 5000)} |
| Large complex with hotel services | from ${c.lira(7000)} |

These are guide prices. Two buildings next to each other can differ twofold, because it depends on the number of flats: the fewer there are, the more each pays for security and the pool. Ask the seller for the latest receipt and the minutes of the owners' meeting.

## Who sets the amount

The owners' meeting approves it together with the yearly budget. Security, the gardener and the concierge are shared equally, while insurance, repairs and management are shared by the portion of the land, unless the building's rules say otherwise.

The law changed in spring 2026. While the budget is not yet approved by the meeting, the manager can raise the aidat by no more than the official revaluation rate. For 2027 it is 27.83%.

## Can you skip paying aidat?

No, even if you do not live in the flat or use the pool. Every month of delay adds 5%. The manager can collect the debt through the enforcement office and the court. Before you buy, ask the manager for a certificate that the flat has no debt.

## Water, electricity and gas

| Service | Price | A month |
| Electricity | TRY 3.24 per kWh up to 240 kWh a month, then TRY 4.86 | about ${c.lira(780)} for 240 kWh |
| Water | TRY 16.64 per m³ up to 5 m³, then TRY 34 up to 20 m³ | about ${c.lira(250)} for 10 m³ |
| Gas, if the building has it | by the supplier's tariff | depends on the heating |
| Internet | by the operator's tariff | the contract is usually for a year or two |

In summer and winter the electricity bill grows: flats are cooled and heated with air conditioning. From 2027 a flat that uses more than 3,000 kWh a year moves to the price without the state subsidy, which is higher.

## Putting water and electricity in your name

- **Electricity.** You need a passport or a residence card, the meter number and a DASK policy. The deposit is from ${c.lira(1710)}.
- **Water.** You need the TAPU, the iskan, a DASK policy and an ID. In Alanya it costs noticeably more without a residence permit: about ${c.lira(11085, 13533)} against ${c.lira(705, 3153)} with one.
- **Gas.** Connecting a new address costs ${c.lira(10492)} plus VAT, and ${c.lira(5329)} is the deposit for a boiler.

The previous owner's debts are closed before the deal. AZPO's [after-sales service](${R.service("after-sales")}) helps with the contracts.

## What it comes to in a year

- Aidat: ${c.lira(18000, 60000)}.
- DASK insurance for a 100 m² flat: ${c.lira(900, 3600)}.
- Property tax: 0.2% of the official value. An example is on the [taxes](${G("taxes")}) page.
- Water and electricity: by the meters. An empty flat uses almost nothing.
`,
    faq: [
      { q: "What is aidat in Turkey?", a: "It is the monthly fee for the shared parts of the building: cleaning, security, the lift, the pool and the garden. It is like a service charge, but the owners set the amount themselves at their meeting." },
      { q: "How much is aidat in Alanya?", a: `Usually ${c.lira(1500, 5000)} a month. In large complexes with hotel services it can be from ${c.lira(7000)}.` },
      { q: "Do I pay aidat if I do not use the pool?", a: "Yes. All owners pay, even if the flat is empty. A late payment adds 5% a month." },
      { q: "Who pays aidat if the flat is let?", a: "Usually the tenant, and it is written into the rental contract. But the owner answers to the building, so check that it is paid." },
      { q: "How much does an empty flat cost?", a: "You pay the aidat, DASK insurance and property tax. Water and electricity are hardly used, though small fixed charges may remain." },
      { q: "How do I find out the aidat before buying?", a: "Ask the seller or the manager for the latest receipt, the minutes of the owners' meeting and a no-debt certificate. We request these papers during the property check." },
    ],
    sources: [S.condominium, S.aidatPress, S.electricity, S.electricityLimit, S.water, S.utilities, S.dask, S.revaluation],
    links: [["Taxes for owners", G("taxes")], ["After-sales service", R.service("after-sales")], ["Apartments in Alanya", "/en/turkey/alanya/sale/apartments/"], ["Costs of buying", G("costs")]],
  }),

  mortgage: (c) => ({
    title: "Mortgages in Turkey for foreigners: rates and terms",
    description: "Can foreigners get a mortgage in Turkey: rates of about 3% a month, up to 10 years, 30–50% down payment, documents, and a developer's payment plan instead.",
    h1: "Mortgages in Turkey for foreigners",
    lead: "Mortgages exist in Turkey, but they are expensive: at the end of December 2026 banks ask for about 3% a month. A foreigner has a better chance with a residence permit and proven income. So most people buy with their own money or on a developer's payment plan.",
    facts: [["2.84–2.99%", "a month, December 2026"], ["Up to 10 years", "the usual term of a loan in lira"], ["30–50%", "down payment banks usually ask for"]],
    body: `
## Mortgage rates

At the end of December 2026 Turkish banks offered 10-year loans at 2.84–2.99% a month. According to the Central Bank of Turkey, the average rate on new home loans in November was 41.15% a year.

Example: a loan of TRY 3,000,000 for 10 years at 2.9% a month. The payment is ${c.lira(89900)} a month, and over 10 years you pay back TRY 10,800,000, which is 3.6 times more.

Loans are given in lira. Loans in euros or dollars to people who live in Turkey are not allowed.

## Can foreigners get a mortgage?

The law does not stop banks from lending to foreigners, and the rules have no limits by nationality. But every bank decides for itself. In practice:

- Many banks work only with people who live in Turkey and ask for a residence card.
- You prove your income with translated documents: a letter from work, bank statements, a credit report.
- A bank can refuse without giving a reason. So get its answer in writing first and pay the deposit after that.

## How much a bank can lend

The banking regulator BDDK sets the ceiling. It depends on the valuation of the flat and on the energy class of the building:

| Valuation of the flat | Class A and B | Class C | Others |
| up to TRY 5m (${c.eur(5e6)}) | 90% | 80% | 70% |
| TRY 5–7m (${c.eur(7e6)}) | 80% | 70% | 60% |
| TRY 7–10m (${c.eur(10e6)}) | 70% | 60% | 50% |
| TRY 10–20m (${c.eur(20e6)}) | 50% | 40% | 30% |
| over TRY 20m | 40% | 30% | 20% |

If the family already owns two or more homes, these shares are cut by 75%. A bank can also lend less: foreigners are usually offered 50–70% of the valuation.

## Documents

- Passport with a translation, tax number, residence card if you have one.
- An account at the lending bank.
- Proof of income and statements for 3–6 months, all with a sworn translation.
- A valuation report. It is compulsory for a mortgage, and the bank orders it itself.
- The TAPU, the iskan and a DASK policy.

It is hard to get a mortgage on a new build without an iskan.

## What to use instead of a mortgage

**A developer's payment plan.** Usually without interest and until the building is finished. The first payment and the term differ from project to project. You need no bank, no income papers and no residence permit. Choose a project among [new builds](${R.complexes}).

**A loan in your own country.** Sometimes it is cheaper to borrow against your home and come with your own money.

**A smaller flat.** A studio or a 1+1 without a loan is often better than a 2+1 paid for three times over. Prices by district are on the pages of [Alanya](/en/turkey/alanya/sale/apartments/) and [Antalya](/en/turkey/antalya/sale/apartments/).

## Mortgage and citizenship

Citizenship needs $400,000 of your own money. The loan does not count: if a flat costs $600,000 and the bank gave $200,000, then $400,000 counts.
`,
    faq: [
      { q: "Can foreigners get a mortgage in Turkey?", a: "Yes, there is no ban, but every bank decides for itself. Banks usually ask for a residence permit, proven income and a large down payment. Get a written answer before the deposit." },
      { q: "What are mortgage rates in Turkey?", a: "At the end of December 2026 from 2.84 to 2.99% a month for 10 years. With compounding it is about 40% a year." },
      { q: "How much is the down payment?", a: "Usually 30–50% of the valuation. The more expensive the flat and the lower the energy class of the building, the more you pay at the start." },
      { q: "How does a payment plan differ from a mortgage?", a: "A bank gives a mortgage with interest and checks your income. A developer gives a payment plan, usually without interest and until the building is finished, and asks for no income papers." },
      { q: "Can I repay the mortgage early?", a: "Yes. For early repayment of a fixed-rate loan the bank can charge up to 2% of the amount you repay ahead of time." },
      { q: "Can I get a loan in euros?", a: "People who live in Turkey cannot: loans to them are in lira only. A few banks may offer a currency loan to a non-resident, but this is rare, so ask the bank directly." },
    ],
    sources: [S.ltv, S.ltvSecond, S.mortgageForeign, S.mortgageLawyer],
    links: [["New builds on a payment plan", R.complexes], ["Apartments up to €100,000", "/en/turkey/sale/apartments/price-to-100000/"], ["Costs of buying", G("costs")], ["How to buy, step by step", R.guide]],
  }),
};

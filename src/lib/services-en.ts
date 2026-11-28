// English texts of the services (src/lib/services.ts). Same drafts as the Russian ones: AZPO lawyers check them before launch.
import type { ServiceDef } from "./services";

export const SERVICES_EN: Record<string, Partial<ServiceDef>> = {
  citizenship: {
    name: "Citizenship by investment",
    short: "A Turkish passport for the whole family when you buy property worth $400,000 or more.",
    title: "Turkish citizenship by investment in property",
  },
  "residence-permit": {
    name: "Residence permit with a property purchase",
    short: "A residence permit for the owner: we check that the property qualifies and file the documents.",
    title: "Turkish residence permit through buying property",
    description: "A Turkish residence permit for property owners: checking the property before purchase, collecting documents, booking and filing with the migration office together with AZPO lawyers.",
    lead: "Owning an apartment or villa in Turkey is a basis for a residence permit for you and your family. The requirements for the property change from time to time, so AZPO lawyers check whether it qualifies before you pay a deposit, and then handle the application until you receive the card.",
    checks: {
      h: "What we check and do",
      items: [
        ["Whether the property qualifies", "The appraised value, the neighbourhood (some are closed to new residence permits for foreigners) and the status of the property documents."],
        ["Tax number and bank account", "We get your tax number and help you open an account with a Turkish bank."],
        ["Documents", "Translations and notarisation, health insurance, address registration, photos."],
        ["Application and appointment", "We fill in the online application and book an appointment at the migration office."],
        ["Filing", "We go with you to the appointment, translate and answer the officer's questions."],
        ["Renewal", "We remind you of the deadline and prepare the documents for renewal."],
      ],
    },
    steps: [
      ["Consultation", "We discuss your family, goals and budget and pick properties that qualify for a residence permit."],
      ["Property check", "Before the deposit, our lawyers check the property and the neighbourhood against the requirements."],
      ["Purchase and TAPU", "We complete the deal and register the title deed."],
      ["Documents", "We prepare translations, insurance, registration and the application form."],
      ["Filing", "We file the documents at the migration office together with you."],
      ["Getting the card", "The residence permit card arrives by post; we track its status."],
    ],
    terms: [
      ["Timing", "Depends on how busy the city's migration office is; a specialist will give you an estimate for your city."],
      ["Cost", "On request: depends on the number of family members and the service package."],
    ],
    faq: [
      { q: "Can I get a residence permit with any property?", a: "No. There are requirements for the appraised value, and some neighbourhoods are closed to new residence permits for foreigners. The rules change, so the property should be checked before the purchase, not after." },
      { q: "Can my family get residence permits through my property?", a: "As a rule, the owner's spouse and minor children can also apply for residence permits. An AZPO specialist will confirm the list of documents for your family." },
      { q: "How long is a residence permit valid?", a: "A residence permit is issued for a limited period and can be renewed while you still own the property and meet the other requirements." },
      { q: "Does a residence permit let me work in Turkey?", a: "No. A property-based residence permit gives the right to live in the country; working requires a separate work permit." },
      { q: "Do I need to come to Turkey to apply?", a: "The purchase can be done remotely under a power of attorney, but applicants usually attend the migration office appointment in person." },
    ],
  },
  "due-diligence": {
    name: "Legal due diligence",
    short: "TAPU, iskan, debts and encumbrances, the developer and the contract, before you pay a deposit.",
    title: "Checking property in Turkey before you buy",
    description: "Legal due diligence on property in Turkey before purchase: title deed (TAPU), encumbrances, occupancy permit (iskan), service charge and utility debts, land status and developer permits.",
    lead: "Before any deposit, AZPO's own legal department checks the property, the seller and the developer: from the title deed to unpaid utility bills. You get a clear report with recommendations, and a lawyer supports the deal.",
    checks: {
      h: "What is checked",
      items: [
        ["TAPU", "Who the owner is, whether the area, address and use match the deed, and the type of ownership (kat irtifakı or kat mülkiyeti)."],
        ["Encumbrances", "Mortgages, seizures, bans on sale and other entries in the land registry."],
        ["Iskan and technical documents", "The occupancy permit and whether the building matches the approved project."],
        ["Debts", "Aidat (the complex's service charge), electricity, water, gas and property tax."],
        ["Land status", "The zoning status of the plot and its permitted use."],
        ["The developer", "Building permit, company history, court cases, completion of past projects, contract terms."],
      ],
    },
    steps: [
      ["Requesting documents", "We get the TAPU, permits and property details from the seller or developer."],
      ["Land registry", "We check the owner, encumbrances and the type of ownership."],
      ["Municipality", "We verify the building and occupancy permits and the land status."],
      ["Debts", "We request statements on aidat, utilities and property tax."],
      ["Report", "We prepare a clear report on the risks with recommendations before the deposit."],
      ["The deal", "A lawyer reviews the contract and supports the registration at the land registry."],
    ],
    terms: [
      ["Timing", "For a ready property the check usually takes a few working days; for a new build it takes longer, as the developer is checked too."],
      ["Cost", "On request: depends on the property and the scope of the check."],
    ],
    faq: [
      { q: "What is a TAPU?", a: "A TAPU is the title deed to property in Turkey, issued by the land registry. It shows the owner, address, area and use of the property." },
      { q: "What is the difference between kat irtifakı and kat mülkiyeti?", a: "Kat irtifakı is the right to a future apartment in a building under construction or not yet completed. Kat mülkiyeti is full ownership of an apartment in a building that has an occupancy permit (iskan). For a ready home, the TAPU should already be kat mülkiyeti, or there should be a clear date for the conversion." },
      { q: "Why does the iskan matter?", a: "The iskan is the occupancy permit: it confirms the building was built to the project and accepted. Without it, it is harder to connect utilities at standard rates, get a residence permit and resell the apartment." },
      { q: "What if the apartment has debts?", a: "Unpaid service charges and utility bills can pass to the new owner. That is why they are checked before the deal and paid off by the seller or taken into account in the price." },
      { q: "Can you check a property I found without AZPO?", a: "Yes, AZPO lawyers can check a property you found yourself. Ask a specialist about the terms and timing." },
      { q: "When should I pay the deposit?", a: "After the documents are checked and a preliminary contract is signed that sets out how the deposit is returned. We don't recommend paying before the check." },
    ],
  },
  "after-sales": {
    name: "After-sales service",
    short: "Renovation, furniture, rentals, utility bills and management while you are away from Turkey.",
    title: "After-sales service for property in Turkey",
    description: "AZPO's service after you buy property in Turkey: connecting utilities, furniture and renovation, rentals and management, paying bills and looking after the apartment.",
    lead: "The purchase is only the beginning. AZPO's after-sales department will connect the utilities, furnish the apartment, find tenants and look after the property and bills while you are away from Turkey.",
    checks: {
      h: "What is included",
      items: [
        ["Utilities", "Transferring the electricity, water and gas meters, connecting the internet, DASK insurance."],
        ["Furniture and renovation", "Furniture and appliance packages, turnkey renovation and design with photo reports."],
        ["Rentals", "Finding tenants, the lease, move-in and payment control."],
        ["Management", "Regular inspections, small repairs, cleaning before you arrive."],
        ["Payments", "Paying aidat, utilities and property tax."],
        ["Paperwork", "Help with residence permits, renewals, insurance and resale."],
      ],
    },
    steps: [
      ["Handover", "We accept the apartment with you or under a power of attorney and record its condition."],
      ["Connection", "We transfer the meters and connect the internet."],
      ["Furnishing", "We choose furniture and appliances and organise renovation."],
      ["Management", "We look after the apartment and bills and rent it out under a contract."],
    ],
    terms: [
      ["Timing", "Utilities are connected in the first days after the handover; furnishing follows an agreed plan."],
      ["Cost", "On request: depends on the services you need."],
    ],
    faq: [
      { q: "Can I rent out my apartment?", a: "Yes. A long-term rental only needs a lease with the tenant. Short-term holiday rentals in Turkey require a separate permit; an AZPO specialist will tell you which option suits your property." },
      { q: "Who pays the bills while I'm away from Turkey?", a: "You can set up automatic payments through a Turkish bank or have AZPO pay them as part of property management." },
      { q: "Can the apartment be furnished remotely?", a: "Yes. We agree the furniture and appliance package with you, arrange delivery and assembly and send you photo and video reports." },
      { q: "Do you help sell property?", a: "Yes, AZPO helps with resale: valuation, preparing the apartment, viewings and supporting the deal." },
    ],
  },
};

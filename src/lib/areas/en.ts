import type { AreaGuide, AreaHub } from "./index";
import type { AreaSlug } from "./slugs";

const PERMIT = "In 2026 the press reported that applications from the closed neighbourhoods are accepted again, but we have not found an official document. So we check the address before the deposit.";

export const EN_AREA_GUIDES: Record<AreaSlug, AreaGuide> = {
  konyaalti: {
    short: "Seven kilometres of pebble beach, a promenade and a university. For living all year.",
    title: "Living in Konyaaltı, Antalya: beach, neighbourhoods, prices",
    description: "Konyaaltı area guide: a 7 km pebble beach, Liman, Hurma, Gürsu and Uncalı, travel times to the centre and airport, residence permit rules, flat prices.",
    h1: "Konyaaltı: living by the long beach in the west of Antalya",
    lead: "People choose Konyaaltı to live in all year round: seven kilometres of beach with a promenade, a university with its hospital, parks and shops close to home. Flats cost more than in Kepez or Altıntaş, and the airport is on the other side of the city.",
    fits: [
      "Those who want to live by the sea all year, not only in summer",
      "Families: a promenade, cycle paths, parks and the university hospital",
      "Those who feel easier with other foreigners around: there are many here",
    ],
    mind: [
      "The beach is pebble and gets deep quickly",
      "The airport is about 22 km away, across the city",
      "No tram in the district; the new line is only planned",
      "Hurma, Liman and Sarısu were closed to residence permits in 2022",
    ],
    body: `
## Neighbourhoods of Konyaaltı
The district takes up the west of the city: from the cliffs near the Antalya Museum to the port and on into the mountains. About 196,000 people live here. The buildings follow the sea, and the neighbourhoods differ a lot.

- **Gürsu, Altınkum and Arapsuyu.** Closest to the start of the beach and to the centre. Buildings of all ages, some of them old. Shops, cafés and bus stops nearby.
- **Liman and Hurma.** The western part by the port and the mountains. Many complexes with pools, and most foreigners come here.
- **Uncalı.** A residential neighbourhood a couple of kilometres from the sea, next to the university. Hardly any tourists.
- **Sarısu.** The very edge of the city at the foot of the mountains, beyond the port.

## The beach and the sea
The beach runs for about 7 km from the port to the cliffs. It is pebble and gets deep quickly, so children are better off in water shoes and close to the shore. Entry is free; cafés and sunbed areas take up part of the shore. The beach has a Blue Flag, which means the water and the shore are checked regularly.

A promenade, cycle paths and parks run along the sea. People walk and exercise here all year.

## Getting around
The old town of Kaleiçi is about 10 km away, 20 minutes by car without traffic. The airport is 22 km and 25 minutes away. To the west the road goes straight on to Kemer.

The tram does not enter the district. The nearest terminus of line T3 is at the museum, on the edge of the beach. The city plans lines from Konyaaltı to Varsak and to Lara, but there is no opening date, so do not count on them when you buy. City buses serve the district.

## Shops, study, healthcare
The campus of Akdeniz University and the university hospital are next door. The main shopping centre is 5M Migros, and the Antalya Aquarium stands by the beach. A supermarket and a pharmacy are usually a few minutes from home.

## Residence permit: which neighbourhoods to check
In 2022 the migration service closed Hurma, Liman and Sarısu to new residence permits: the share of foreigners there had become too high. No other neighbourhood of Konyaaltı is on that list. ${PERMIT}

The flat itself must cost at least $200,000 in the title deed. More on the page [Residence permit through property](/en/services/residence-permit/).`,
    faq: [
      { q: "Is Konyaaltı Beach sand or pebble?", a: "Pebble. The sandy beach is on the other side of the city, in Lara: by car you cross the centre to get there." },
      { q: "Konyaaltı or Lara: which is better to live in?", a: "Konyaaltı has a long free pebble beach, a promenade, the university and the mountains nearby. Lara has sand, restaurants and shopping centres and is closer to the airport, but some homes there hear the planes. Both suit year-round living, so compare the price per square metre and see both in one day." },
      { q: "How far is Konyaaltı from Antalya airport?", a: "About 22 km, 25 minutes by car without traffic. It takes longer through the city at rush hour." },
      { q: "Can I get a residence permit with a flat in Liman or Hurma?", a: "These neighbourhoods were closed to new residence permits in 2022. In 2026 the press reported that applications are accepted again, but we have not found an official document. We check the exact address before you pay a deposit." },
    ],
    sources: ["map", "konyaalti", "people", "tram", "closed", "goc"],
  },

  muratpasa: {
    short: "The city centre and the old town of Kaleiçi. A tram, shops and hospitals on foot.",
    title: "Living in Muratpaşa: Antalya old town, tram, beaches, prices",
    description: "Muratpaşa, the centre of Antalya: Kaleiçi old town, the tram to the airport, cliff beaches, which neighbourhoods to choose for living and flat prices.",
    h1: "Muratpaşa: the centre of Antalya and its old town",
    lead: "Muratpaşa is the historic and business centre of the city: Kaleiçi, the old harbour, the tram, hospitals and shops within walking distance. You can live here without a car. The eastern part of the municipality, Lara, has a guide of its own.",
    fits: [
      "Those who want to live in the city and walk everywhere",
      "Those who do not drive: the tram goes to the airport and the bus station",
      "Buyers who watch the price: resale flats in the centre cost less than new complexes by the sea",
    ],
    mind: [
      "The centre is crowded and noisy in summer, and parking is hard to find",
      "Many buildings are old: check the building, not only the papers",
      "There is no big sandy beach in the centre, it is in Lara",
      "The Topçular neighbourhood was closed to residence permits in 2022",
    ],
    body: `
## Neighbourhoods of Muratpaşa
Muratpaşa has 55 neighbourhoods and about 20 km of coast, from the Antalya Museum in the west to the border with Aksu in the east. About 509,000 people live here.

- **Kaleiçi.** The old town behind Hadrian's Gate: narrow streets, small hotels and restaurants in Ottoman houses. It is noisy in summer, there is hardly anywhere to park, and changes to old houses need the approval of the heritage authorities.
- **Around the centre.** Between Kaleiçi and the tram line: markets, the MarkAntalya shopping centre, schools and hospitals. Most resale flats are here.
- **The coast beyond Kaleiçi.** Karaalioğlu Park and the streets above the cliffs. Homes at the edge overlook the whole bay.
- **Lara.** The eastern part of Muratpaşa with a sandy beach. It has [its own guide](/en/blog/area-guides/lara/).

## The sea and beaches in the centre
The coast in the centre is high: cliffs rise above the water, and stairs lead down to the sea. The small Mermerli beach is by the old harbour. On the cliffs east of the centre there are city beaches with platforms, stairs and lifts: Erenkuş, Erdal İnönü, İnciraltı, Mobil and Konserve Koyu. They have Blue Flags.

For sand and a gentle slope people go to Lara, for the long promenade to neighbouring Konyaaltı.

## Tram and roads
This is the easiest district to live in without a car. Line T1 crosses the centre: İsmetpaşa, Doğu Garajı and Meydan stops. It takes you to the airport without a change, and the other way to the bus station. Line T3 connects the museum with Varsak in the north. The heritage tram T2 is not running at the moment.

By car it is 15 km from Kaleiçi to the airport, about 25 minutes.

## What to check before you buy
With a resale flat the building itself matters. We look at the year of construction, the occupancy permit (iskan), the condition of the entrance and roof, unpaid maintenance fees and alterations. In Kaleiçi we also find out what may be changed in the house. The purchase is described step by step in [How to buy](/en/guide/).

The Topçular neighbourhood was put on the list closed to new residence permits in 2022. ${PERMIT}`,
    faq: [
      { q: "Can you live in Kaleiçi, Antalya's old town, all year?", a: "Yes, but it does not suit everyone. In summer there are restaurants and tourists under the windows, parking is difficult and the houses are old. If quiet and a lift matter, look 10–15 minutes' walk from the old town." },
      { q: "Is there a beach in the centre of Antalya?", a: "There is the small Mermerli beach by the old harbour and city platforms on the cliffs with stairs. The big beaches are at the edges of the city: pebble in Konyaaltı, sand in Lara." },
      { q: "How do I get from the airport to the centre of Antalya?", a: "By tram T1A without a change to the stops in the centre, or by car: 15 km, about 25 minutes without traffic." },
      { q: "Why do prices in Muratpaşa differ so much?", a: "One municipality has old houses without a lift, new complexes and flats above the sea. That is why we count Lara separately and look at the age and condition of the building in the centre." },
    ],
    sources: ["map", "people", "cliffs", "tram", "closed", "goc"],
  },

  lara: {
    short: "A sandy beach, parks above the cliffs, restaurants and shopping centres.",
    title: "Living in Lara, Antalya: beach, neighbourhoods and prices",
    description: "Lara area guide: the sandy beach and the cliffs, Fener, Şirinyalı, Güzeloba and Ermenek, aircraft noise, travel times to the centre and flat prices.",
    h1: "Lara: the sandy beach and sought-after streets of Antalya",
    lead: "Lara is the eastern coast of Muratpaşa: parks above the cliffs in the west, a sandy beach and hotels in the east. The airport is about 14 km away. The AZPO office in Antalya is here too, in the Fener neighbourhood.",
    fits: [
      "Those who want a sandy beach, not pebbles",
      "Those who fly often: the airport is just over 20 minutes away",
      "Those who want restaurants and shopping centres close to home",
    ],
    mind: [
      "In July and August the beach and the roads are crowded",
      "No tram; the new line is only planned",
      "In parts of Güzeloba and Ermenek planes are heard at night",
      "The coast in the west of Lara is rock: the sand is about 6 km away",
    ],
    body: `
## Where Lara is
Lara is not a municipality of its own but the eastern part of Muratpaşa. The name usually covers six neighbourhoods.

- **Şirinyalı and Fener.** Closer to the centre: parks above the cliffs, restaurants, the TerraCity and Laura shopping centres. The AZPO office is in Fener, 650 m from TerraCity.
- **Çağlayan and Güzeloluk.** Quiet residential streets between the coast and the airport.
- **Güzeloba and Ermenek.** Closest to the sandy beach and to the airport.

East of the beach is **Kundu** with its large hotels. That is already the municipality of Aksu.

## Lara Beach and the cliffs
The sandy shore runs for about 10 km, but hotels take up most of it. The free public beach is about 2 km long. The slope into the sea is gentle, so families with children come here. July and August are crowded; June and September are calmer.

In the west of Lara the coast is different: cliffs and city platforms, with stairs or lifts down to the water. There the Lower Düden waterfall drops 40 m straight into the sea.

## Getting around
From TerraCity it is 7 km to Kaleiçi, about 17 minutes by car, and 14 km and 23 minutes to the airport. Buses KL07, KL08 and KL09 go to the beach. A tram through Lara to Kundu is only planned, without an opening date.

## Aircraft noise
The airport is close, and you should take that into account. According to its noise management plan, the noise at night goes above 60 dBA in parts of Güzeloba and Ermenek. The plan has no such zones in Fener and Şirinyalı. If you like a flat, come to the second viewing in the evening and check what windows the building has.

## Shops and healthcare
For shopping people go to TerraCity and Laura, and there are many supermarkets and cafés in the streets. Lara has the private Anatolia hospital; the big state hospitals are closer to the centre and in Kepez.`,
    faq: [
      { q: "Lara or Konyaaltı: where is it better to live?", a: "Lara has sand and restaurants and is closer to the airport. Konyaaltı has a long promenade, the university, the mountains and fewer planes, but its beach is pebble. With small children Lara is easier: the sea gets deep slowly." },
      { q: "Can you hear the planes in Lara?", a: "It depends on the neighbourhood. Night noise above 60 dBA is recorded in parts of Güzeloba and Ermenek. Fener and Şirinyalı are outside these zones." },
      { q: "Is Lara Beach free?", a: "About 2 km of the shore is a free public beach. The rest is used by hotels for their guests." },
      { q: "Are Lara and Kundu the same place?", a: "No. Kundu is further east, belongs to the municipality of Aksu and consists almost entirely of large hotels. Tourists often call this whole coast Lara." },
    ],
    sources: ["map", "laraBeach", "cliffs", "noise", "tram"],
  },

  altintas: {
    short: "New complexes with pools by the airport. Cheaper than the coast, but you hear the planes.",
    title: "Altıntaş, Antalya: area guide, prices, pros and cons",
    description: "Altıntaş in Aksu, Antalya: new complexes 10 minutes from the airport, aircraft noise, roads and utilities, distance to the sea, prospects and flat prices.",
    h1: "Altıntaş and Aksu: new complexes next to the airport",
    lead: "Altıntaş is a young part of the municipality of Aksu that is being built up with new complexes. The airport is 10 minutes away and Lara Beach 15 minutes by car. Flats cost less than by the sea, but the area is still under construction, and you can hear the planes.",
    fits: [
      "Those looking for a new flat in a complex with a pool for less than by the sea",
      "Those who fly often",
      "Those ready to wait until the area is finished",
    ],
    mind: [
      "Building sites nearby; some roads and utilities are still being finished",
      "In part of the area planes are louder than 60 dBA at night",
      "The sea is not within walking distance: Lara Beach is 8–10 km away",
      "Life without a car is awkward: the tram runs along the next main road",
    ],
    body: `
## Where Altıntaş is
The area lies between the airport and Lara, just across the border of Muratpaşa. It is part of the municipality of Aksu, where about 82,000 people live. Further north, along the main road to Alanya, are the Antalya Expo exhibition centre and the town of Aksu itself, and on the coast the hotel strip of Kundu.

## How the area is being built
Almost all homes here are new: complexes with a pool, a gym and parking. Roads and utilities are laid at the same time as the buildings. According to the city authorities, 36 km of roads have been built in Altıntaş, the sewerage was promised to be 85% complete by summer 2026, and the rainwater drainage project is still waiting its turn.

In practice one street is finished while machines are still working on the next one. So look not only at the flat but also at the road to the building, the plots next door and whether the building has its occupancy permit (iskan).

## Aircraft noise
This is the main thing to know in advance. The airport's noise management plan puts part of Altıntaş in the zone louder than 60 dBA at night, in places louder than 65. The free home insulation programme covers only buildings built before 5 January 2022, so new complexes are not included.

We advise you to come to the second viewing in the evening, ask the developer about the glazing and check the address on the airport's noise map.

## The sea, roads, shops
Lara Beach is 8–10 km away, about 15 minutes by car. Kaleiçi is 18 km away, almost half an hour. Tram T1B runs along the main road nearby, with the stops Pınarlı ANFAŞ, Kurşunlu and Aksu.

Shops inside the area open as the buildings are finished. For bigger shopping people go to TerraCity or to Mall of Antalya and Deepo by the airport.

## Prospects
A new tram line from Konyaaltı through Lara to Kundu is in the city's plans, but without a date. So we do not promise that prices will rise. Judge what is already there: how finished the building is, the street, the quiet at night and the price per square metre next door.`,
    faq: [
      { q: "Is it worth buying a flat in Altıntaş, Antalya?", a: "Yes, if you need a new flat near the airport and are ready to drive to the sea. If quiet, walks and a finished street matter more, look at Lara, Konyaaltı or Kepez first." },
      { q: "How far is Altıntaş from the sea?", a: "The public beach of Lara is 8–10 km away, about 15 minutes by car. It is not a walk." },
      { q: "Can I get a residence permit with a flat in Altıntaş?", a: "Altıntaş is not on the 2022 list of closed neighbourhoods. The flat must cost at least $200,000 in the title deed, and many flats here cost less, so check the price in advance." },
      { q: "How loud are the planes in Altıntaş?", a: "In part of the area it is louder than 60 dBA at night, in places louder than 65. It depends on the street and the windows, so come to a viewing in the evening." },
    ],
    sources: ["map", "altintas", "noise", "insulation", "tram", "people", "closed"],
  },

  kepez: {
    short: "The most affordable square metre in the city, two trams and a large hospital. The sea is 12 km away.",
    title: "Living in Kepez, Antalya: prices, tram, pros and cons",
    description: "Kepez area guide: the most affordable flats in Antalya, two tram lines, the bus station and the new city hospital. Who it suits, the way to the sea, prices.",
    h1: "Kepez: the most affordable large district of Antalya",
    lead: "Kepez is the most populated district of the city: about 629,000 residents, two tram lines, the bus station and the new city hospital. The beach is 12 km away, but flats cost much less than on the coast.",
    fits: [
      "Those who live in Antalya permanently and do not need the beach every day",
      "Buyers with a small budget",
      "Those who want a tram and a large hospital nearby",
    ],
    mind: [
      "The big beach is about 20 minutes away by car",
      "Neighbours are mostly Turkish families; it is harder without Turkish or an interpreter",
      "Buildings vary a lot: from old ones without a lift to new gated estates",
      "Many flats cost less than $200,000, which is not enough for a residence permit",
    ],
    body: `
## Which part of Kepez to choose
- **Santral.** The Sur Yapı Antalya estate replaced old housing here: 7,500 finished flats, about 25,000 residents and a park of 156,000 m².
- **Dokuma and the centre of Kepez.** Closest to the city centre. A park on the site of an old textile factory and tram stops nearby.
- **Varsak.** The north of the district and the terminus of tram T3. Further from the centre, lower prices.
- **The west of Kepez.** Neighbourhoods beyond the bus station, near the city hospital.

## Tram and roads
Two lines cross Kepez. T1 runs from Fatih through the bus station and the centre to the airport. T3 connects Varsak with the museum by Konyaaltı Beach, so you can reach the sea without a car.

By car it is 5 km and 12 minutes from the Kepez town hall to Kaleiçi, and 12 km and 13 minutes to the airport.

## Hospital, schools, shops
Antalya City Hospital with 1,500 beds opened in Kepez in March 2024. The district has many schools, markets and supermarkets: people live here all year. The Mall of Antalya and Deepo shopping centres stand on the main road by the airport.

## How far is the sea
Kepez has no coast. The nearest big beach is Konyaaltı: 12 km, 18–20 minutes by car. If you want to walk to the beach, look at [Konyaaltı](/en/blog/area-guides/konyaalti/) or [Lara](/en/blog/area-guides/lara/).

## Price and the residence permit
No neighbourhood of Kepez is on the list closed to residence permits. But there is another condition: the flat must cost at least $200,000 in the title deed, and many offers in Kepez cost less. If you need a permit, tell us straight away and we will pick suitable flats. More on the page [Residence permit through property](/en/services/residence-permit/).`,
    faq: [
      { q: "Why is Kepez cheaper than other districts of Antalya?", a: "It has no coast, few tourists and many new buildings. Age also matters: there are old houses without a lift." },
      { q: "How do I get from Kepez to the sea?", a: "By tram T3 to the museum, where Konyaaltı Beach begins. By car it is 12 km from the Kepez town hall, about 20 minutes." },
      { q: "Can I get a residence permit with a flat in Kepez?", a: "Yes, if the price in the title deed is at least $200,000: Kepez is not on the 2022 list of closed neighbourhoods. A cheaper flat does not give the right to a permit." },
      { q: "Where in Kepez is it most convenient to live?", a: "Near the tram stops: Dokuma, the centre of Kepez, Santral. Then you do not depend on a car." },
    ],
    sources: ["map", "people", "tram", "hospital", "surYapi", "closed"],
  },

  dosemealti: {
    short: "Villas with gardens in the foothills. Cooler summer nights, half an hour to the sea.",
    title: "Living in Döşemealtı, Antalya: villas, climate and prices",
    description: "Döşemealtı area guide: villas with gardens 24 km from the sea, cooler summer nights, schools and a hospital, the way to the centre and airport, prices.",
    h1: "Döşemealtı: homes with gardens in the foothills of Antalya",
    lead: "Döşemealtı is a green district north of the city, about 300 m above sea level. People move here for a house of their own, a garden and quiet. The sea is half an hour away by car, and you will need the car every day.",
    fits: [
      "Families who need a house with a plot rather than a flat",
      "Those who find hot summer nights hard",
      "Those who work in the industrial zone or the university nearby",
    ],
    mind: [
      "The beach is about 24 km away, the centre 26 km",
      "No tram; life without a car is awkward",
      "Winter nights are colder than by the sea: the house needs good heating",
      "Two parts of the industrial zone were closed to residence permits",
    ],
    body: `
## What kind of district it is
Döşemealtı begins where the city meets the mountains. About 90,000 people live in the municipality. Its centre is in Yeniköy: the town hall, shops and schools are there. Around it are villages and estates with villas, gardens and plots.

## Climate: is it really cooler here
Not in the daytime. In July and August it is as hot as on the coast: 35–36 °C on average. The difference comes at night: about 23 °C against 25 °C by the sea.

In winter it is the other way round. On January nights it is about 5 °C on average, against almost 8 °C on the coast. So look at the heating, the windows and the insulation of the house.

## Getting around
Kaleiçi is 26 km away, about 35 minutes by car. Konyaaltı Beach is 24 km and half an hour away. The airport is 28 to 38 km away depending on the road, 35–40 minutes. There is no tram, only buses.

## Schools, hospital, work
The district has a state hospital, schools and the private Antalya Bilim University. A large industrial zone is nearby: it means jobs, but also lorries on the road. Choose a house away from it.

## A villa: what to check
A house needs more checks than a flat:

- the occupancy permit (iskan) for the house and the pool;
- the borders of the plot and the road to it;
- water, sewerage and heating;
- who maintains the estate and what it costs.

We do this before the deposit. The purchase is described in [How to buy](/en/guide/), and you can count the costs in the [calculator](/en/guide/costs/).`,
    faq: [
      { q: "How far is Döşemealtı from the sea?", a: "Konyaaltı Beach is 24 km away, about half an hour by car." },
      { q: "Is it cold in Döşemealtı in winter?", a: "Colder than by the sea: about 5 °C on an average January night. A house without good heating cools down quickly." },
      { q: "Can you live in Döşemealtı without a car?", a: "You can in Yeniköy, where shops and bus stops are close. In villa estates it is hard without a car." },
      { q: "Does a villa in Döşemealtı qualify for a residence permit?", a: "Yes, if the price in the title deed is at least $200,000 and the address is open to new permits. The 2022 list had only two parts of the industrial zone, but we always check the address." },
    ],
    sources: ["map", "people", "climate", "closed"],
  },

  kemer: {
    short: "Resort villages among pine trees and mountains. Busy in summer, quiet in winter.",
    title: "Living in Kemer, Turkey: villages, sea, winter and prices",
    description: "Living in Kemer: how Göynük, Çamyuva and Tekirova differ, what works in winter, what the beaches are like, the way to Antalya and property prices.",
    h1: "Kemer: living between the mountains and the sea",
    lead: "Kemer is a resort 50 km from Antalya: pine trees, mountains and clear water right behind the houses. It is busy in summer and quiet in winter, when many places are closed. It is a municipality of its own, not a district of the city.",
    fits: [
      "Those who love mountains and hiking as much as the sea",
      "Those who come from spring to autumn",
      "Those who want quiet in winter rather than city life",
    ],
    mind: [
      "Most hotels and clubs are closed from November to March",
      "The airport is 60 km away, almost an hour by car",
      "The beaches are mostly pebble",
      "There is less choice of homes than in the city",
    ],
    body: `
## The villages of Kemer
Kemer is not one town but a chain of villages along the sea. The further south, the quieter it is and the longer the way to Antalya.

- **Beldibi and Göynük.** Closest to the city. Many hotels, with the Göynük canyon nearby.
- **Kemer.** The centre: a marina, shopping streets, a market and a hospital. The easiest place to live all year.
- **Kiriş and Çamyuva.** Quiet villages among pine trees, just past Kemer.
- **Tekirova.** The furthest village, next to the ancient city of Phaselis.

## The sea and the mountains
The beaches here are mostly pebble and the water is clear. The mountains begin right behind the villages: a cable car goes up Mount Tahtalı, with a national park and trails around it.

## What winter is like
The season runs from April to October. In 2025 about 3.5 million tourists came to Kemer, while only about 50,000 people live here permanently. In winter the hotels and clubs are closed, but supermarkets, schools, the hospital and local cafés stay open.

Before you buy, come in January or February: you will see whether this rhythm suits you.

## The road
Kaleiçi is 52 km away, about 50 minutes. The airport is 60 km away, 55 minutes without traffic. In summer there are traffic jams on the coast road. Without a car people take the buses to the Antalya bus station.

## Property in Kemer
There are almost no tall complexes: buildings are small and there are many villas. There are fewer offers than in Antalya, so it is better to wait for a good one together with an agent. Kemer has no neighbourhoods on the list closed to residence permits, and the threshold is the usual one: at least $200,000 in the title deed.`,
    faq: [
      { q: "Can you live in Kemer in winter?", a: "Yes: shops, schools and the hospital work. But most hotels, clubs and restaurants are closed from November to March, so it is easier to live in Kemer itself than in the distant villages." },
      { q: "Kemer or Antalya: which is better to live in?", a: "If you need work, big hospitals, schools and a tram, choose Antalya. If mountains, the sea by the house and quiet winters matter more, Kemer will suit you." },
      { q: "Which village of Kemer is closest to Antalya?", a: "Beldibi and Göynük. From Göynük the city is about 8 km closer than from the centre of Kemer. Tekirova is the furthest." },
      { q: "How long does it take from Antalya airport to Kemer?", a: "60 km, about 55 minutes by car without traffic. We meet our clients with our own cars." },
    ],
    sources: ["map", "kemer", "closed"],
  },

  belek: {
    short: "Villas near sandy beaches and golf courses, half an hour from the airport.",
    title: "Living in Belek, Turkey: golf, beaches, villages, villa prices",
    description: "Living in Belek: how Belek, Kadriye and Boğazkent differ, where the public beaches are, 15 golf courses, the way to the airport and villa prices.",
    h1: "Belek: villas, golf and sandy beaches",
    lead: "Belek is a resort in the municipality of Serik, 33 km from the airport. It has 15 golf courses, sandy beaches and the Land of Legends park. Most homes for sale are villas and small complexes with gardens.",
    fits: [
      "Those who play golf or want to let a villa to golfers",
      "Families with children: sand, a shallow sea, a theme park",
      "Those looking for a villa by the sea but close to the airport",
    ],
    mind: [
      "Hotels take up the shore: public beaches are few",
      "Antalya is 43 km away, and you will go there for bigger errands",
      "The villages are quiet in winter",
      "Few flats for sale, mostly villas",
    ],
    body: `
## The villages: Belek, Kadriye, Boğazkent
- **Belek.** The centre with shops, cafés and a market. The sea is about 3 km away.
- **Kadriye.** Closer to Antalya, next to the Land of Legends park and a large free beach.
- **Boğazkent.** Further east, right by the sea. Low-rise homes and villas, busy in summer and quiet in winter.

## Beaches
The shore is sand, with some fine pebble in Boğazkent. Hotels take up most of it, so when you buy it is important to know where the nearest public beach is. The largest is in Kadriye, and there is a public beach in Belek too.

## Golf and the season
Belek has 15 golf courses. The best time to play is April, May, September and October. So the season here is longer than in an ordinary beach resort, and some hotels work in spring and autumn, when it is too cold to swim.

If you want to let the villa to tourists, find out about the rental permit in advance: short-term letting in Turkey is not allowed without it.

## The road
The airport is 33 km away, about half an hour. Kaleiçi is 43 km and 47 minutes away. A direct 13 km road from the airport to Belek is only a proposal so far; there is no decision.

## Hospitals and study
Belek has the Antalya Belek University; everyday errands are done in the village itself and in Serik. For specialist doctors and big shopping centres people go to Antalya.

## A villa: what to check
We check the occupancy permit (iskan) for the house and the pool, the borders of the plot, debts and who maintains the estate. You can count the costs of the purchase in the [calculator](/en/guide/costs/). For a residence permit the price in the title deed must be at least $200,000, for citizenship at least $400,000.`,
    faq: [
      { q: "Belek or Kemer: which is better?", a: "Belek has sand, golf, flat land and the airport half an hour away. Kemer has pebbles, pine trees and mountains, but the airport is almost an hour away. Belek is easier with small children; Kemer suits hikers and lovers of views." },
      { q: "Where is the public beach in Belek?", a: "The largest free beach is in Kadriye, and there is a public beach in Belek itself. The rest of the shore is mostly behind hotels." },
      { q: "Can you live in Belek all year?", a: "Yes: shops and schools work, and Serik is nearby. It is quiet in winter, and people go to Antalya for hospitals and bigger errands." },
      { q: "Does a villa in Belek qualify for Turkish citizenship?", a: "Yes, if the deed price and the payment are at least $400,000 and the house has not been used for citizenship before. The conditions and steps are on the Citizenship page." },
    ],
    sources: ["map", "belek", "people"],
  },
};

export const EN_HUB: AreaHub = {
  title: "Best areas to live in Antalya: district map and prices",
  description: "Antalya districts on a map: Konyaaltı, Lara, Muratpaşa, Altıntaş, Kepez, Döşemealtı, Kemer and Belek. The sea, tram, airport, price per m², who each suits.",
  h1: "Areas of Antalya: where to live and where to buy a flat",
  lead: "The city itself has five districts: Muratpaşa, Konyaaltı, Kepez, Aksu and Döşemealtı. The resorts of Kemer and Belek are nearby. The map and the table show where the sea, the tram and the airport are and what a square metre costs.",
  picks: [
    { h: "By the sea all year", p: "A long promenade, parks, a university and a hospital. The beach is pebble.", to: ["konyaalti"] },
    { h: "A sandy beach", p: "Lara in the city itself, Belek among hotels and golf courses.", to: ["lara", "belek"] },
    { h: "Without a car", p: "A tram to the airport and the bus station, shops and hospitals on foot.", to: ["muratpasa", "kepez"] },
    { h: "A small budget", p: "The most affordable square metre in the city. The beach is 12 km away.", to: ["kepez"] },
    { h: "A new complex with a pool", p: "Next to the airport and cheaper than by the sea. Still being built, and you hear the planes.", to: ["altintas"] },
    { h: "A house with a garden", p: "Villas in the foothills or near a sandy beach.", to: ["dosemealti", "belek"] },
    { h: "Mountains and quiet winters", p: "Pine trees, cliffs and clear water. The season runs from April to October.", to: ["kemer"] },
  ],
  body: `
## How many districts Antalya has
Antalya is the name of both the city and the whole province. The province has 19 municipalities, among them Alanya, Kemer and Serik with Belek. The city itself has five: Muratpaşa, Kepez, Konyaaltı, Döşemealtı and Aksu.

Lara and Altıntaş are not on this list: Lara belongs to Muratpaşa and Altıntaş to Aksu. But buyers look for them by name, and prices there differ, so we count them separately.

## Where foreigners live in Antalya
There is no single foreign quarter. According to the migration service, 131,406 foreigners with residence permits lived in the province in November 2026. In the city itself most of them live in the west: in 2022 the share of foreigners in Hurma, Liman and Sarısu was so high that these parts of Konyaaltı were closed to new residence permits.

If you want international neighbours, shops and services, start with Konyaaltı and Lara. If you want to live among locals, look at Kepez.

## Which neighbourhoods were closed to residence permits
In 2022 the migration service published a list of 1,169 neighbourhoods across Turkey. In the city of Antalya it had these:

| District | Neighbourhoods |
|---|---|
| Konyaaltı | Hurma, Liman, Sarısu |
| Muratpaşa | Topçular |
| Döşemealtı | two parts of the industrial zone |

${PERMIT} For a residence permit the flat must cost at least $200,000 in the title deed; the conditions are on the page [Residence permit through property](/en/services/residence-permit/).

## Where you can hear the planes
The airport is inside the city, and buyers often forget about it. According to its noise management plan, the noise at night goes above 60 dBA in parts of Altıntaş, Güzeloba, Ermenek, Güzelbağ and the neighbourhoods north of the airport. There are no such zones in Konyaaltı or in the west of Lara.`,
  faq: ({ byPrice }) => [
    { q: "What is the best area to live in Antalya?", a: "For year-round living most people choose Konyaaltı or Lara: the sea, shops and parks are close. Muratpaşa is convenient without a car, and Kepez costs less. For a house with a garden look at Döşemealtı and Belek." },
    ...(byPrice.length > 3 ? [{ q: "Where are the cheapest flats in Antalya?", a: `In the AZPO catalogue the lowest average price per square metre in ready flats is now here: ${byPrice.slice(0, 3).join(", ")}. The highest: ${byPrice.slice(-2).reverse().join(" and ")}. Prices are updated together with the catalogue.` }] : []),
    { q: "Konyaaltı or Lara: which one to choose?", a: "Lara has sand and restaurants and is closer to the airport. Konyaaltı has a long promenade, the university and the mountains, but a pebble beach. Compare the price per square metre in the table above; then the beach, the aircraft noise and the building itself decide." },
    { q: "Which areas of Antalya have a tram?", a: "Muratpaşa and Kepez: line T1 goes to the airport and T3 connects Varsak with the museum. Line T1B runs along the main road by Altıntaş and Aksu. The tram does not reach Konyaaltı, Lara or Döşemealtı." },
    { q: "Which area of Antalya is closest to the airport?", a: "Altıntaş: 6 km, about 10 minutes. Kepez is 12 km away, Lara 14 km, Konyaaltı 22 km." },
  ],
  sources: ["map", "people", "foreigners", "closed", "goc", "noise", "tram"],
};

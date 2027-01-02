// German texts of the catalogue landings: the same structure as catalog-en.ts.
// Layouts are explained the German way: 2+1 = two bedrooms and a living room = 3 Zimmer.
import type { Property } from "../api";
import {
  FEATURE_BY_SLUG, TYPES, TYPE_BY_SLUG, geoOf, isHub, kindOf, priceOf,
  type FeatureDef, type GeoIndex, type LayoutRow, type Query, type SeoBlock, type Stats, type TypeDef,
} from "../catalog";
import { hasCityPage } from "../city-pages";
import { money, num, objects, pluralEn } from "../format";
import { cityName, districtName } from "../geo";

const eur = (n: number) => money(n, "EUR", "de");
const objectsN = (n: number) => objects(n, "de");
const offers = (n: number) => `${num(n, "de")} ${pluralEn(n, "Angebot", "Angebote")}`;
const projectsN = (n: number) => `${num(n, "de")} ${pluralEn(n, "Projekt", "Projekte")}`;
const typeN = (n: number, q: Query) => {
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  return t ? `${num(n, "de")} ${n === 1 ? t.forms[0] : t.forms[2]}` : objectsN(n);
};
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const thisMonth = () => { const d = new Date(); return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const pct = (a: number, b: number) => `${b ? Math.round((a / b) * 100) : 0}\u00a0%`;
const maxPrice = (st: Stats) => (st.max && st.max !== st.min ? priceOf({ ...st.max, price: st.max.priceMax ?? st.max.price }) : "");

const names = (one: string, many: string, acc: string): Pick<TypeDef, "name" | "lower" | "sg" | "acc" | "forms"> => ({ name: many, lower: many, sg: one, acc, forms: [one, many, many] });
export const TYPE_DE: Record<string, Partial<TypeDef>> = {
  apartments: {
    ...names("Wohnung", "Wohnungen", "eine Wohnung"),
    about: "Wohnungen sind das liquideste Segment des türkischen Marktes: Sie lassen sich leichter vermieten und bei Bedarf leichter wieder verkaufen. Die Aufteilung wird in der Türkei als Schlafzimmer plus Wohnzimmer angegeben: 1+1 ist ein Schlafzimmer und ein Wohnzimmer mit Küche (2 Zimmer), 2+1 sind zwei Schlafzimmer und ein Wohnzimmer (3 Zimmer). Wohnanlagen haben meist Pool, Sicherheitsdienst und Erholungsbereiche; ihren Unterhalt deckt das monatliche Hausgeld (Aidat).",
  },
  villas: {
    ...names("Villa", "Villen", "eine Villa"),
    about: "Villen kaufen Familien für das eigene Leben und Eigentümer, die tageweise an Urlauber vermieten. In der Regel ist es ein freistehendes Haus mit Grundstück, oft mit eigenem Pool. Vor dem Kauf müssen der Status des Grundstücks und die Baugenehmigungen geprüft werden: Das übernimmt die Rechtsabteilung von AZPO.",
  },
  penthouses: {
    ...names("Penthouse", "Penthouses", "ein Penthouse"),
    about: "Penthouses sind Wohnungen in den obersten Etagen mit großen Terrassen und freiem Blick. Käufer wählen sie als hochwertiges Zuhause: Es gibt deutlich weniger davon als gewöhnliche Wohnungen, deshalb sind gute Angebote schnell verkauft.",
  },
  duplexes: {
    ...names("Maisonette", "Maisonettes", "eine Maisonette"),
    about: "Maisonettes (in der Türkei Duplex genannt) sind Wohnungen auf zwei Ebenen: unten Wohnzimmer und Küche, oben Schlafzimmer oder Terrasse. Ein Mittelweg zwischen Wohnung und Villa: mehr Platz bei derselben Ausstattung der Wohnanlage.",
  },
  commercial: {
    ...names("Gewerbeimmobilie", "Gewerbeimmobilien", "eine Gewerbeimmobilie"),
    about: "Gewerbeimmobilien sind Ladenlokale, Büros und Räume für ein Geschäft. Der Ertrag hängt von der Laufkundschaft und vom Mieter ab, deshalb helfen AZPO-Experten, Lage und Mietbedingungen einzuschätzen.",
  },
  hotels: {
    ...names("Hotel", "Hotels", "ein Hotel"),
    about: "Hotels und Gästehäuser werden als laufender Betrieb verkauft. Vor dem Kauf müssen Lizenzen, Auslastung und Finanzzahlen geprüft werden.",
  },
};

export const FEATURE_DE: Record<string, Partial<FeatureDef>> = {
  "sea-view": { label: "Meerblick", suffix: "mit Meerblick", about: "Der Meerblick gehört zu den wichtigsten Preisfaktoren: Solche Immobilien sind teurer, lassen sich aber schneller vermieten und weiterverkaufen. Vor dem Kauf sollte man prüfen, ob künftige Bauten die Sicht versperren könnten; AZPO-Experten beraten Sie zu jeder Immobilie." },
  "first-line": { label: "Erste Meereslinie", suffix: "direkt am Meer", about: "Erste Meereslinie bedeutet, dass zwischen Haus und Strand keine anderen Wohngebäude stehen, meist nur eine Straße oder die Promenade. Es gibt nur wenige solche Immobilien; sie sind teurer als andere, aber bei Mietern dauerhaft gefragt." },
  citizenship: { label: "Für die Staatsbürgerschaft", suffix: "für die türkische Staatsbürgerschaft", noun: "Immobilien für die türkische Staatsbürgerschaft", about: "Die türkische Staatsbürgerschaft ist beim Kauf von Immobilien ab 400.000\u00a0$ möglich, wenn man sich verpflichtet, sie drei Jahre lang nicht zu verkaufen. Diese Auswahl enthält Immobilien, die für das Programm geeignet sind; AZPO-Juristen prüfen das Wertgutachten und begleiten den Antrag." },
  "residence-permit": { label: "Für die Aufenthaltserlaubnis", suffix: "für die Aufenthaltserlaubnis", noun: "Immobilien für die Aufenthaltserlaubnis", about: "Eine türkische Aufenthaltserlaubnis durch Immobilienkauf erhalten Eigentümer, deren Wohnimmobilie laut Tapu mindestens 200.000\u00a0$ gekostet hat (in allen Städten seit dem 16. Oktober 2023). Die Adresse darf nicht in einem Viertel liegen, das für neue Aufenthaltserlaubnisse gesperrt ist, deshalb prüfen AZPO-Juristen jede Immobilie vor dem Kauf." },
  "from-developer": { label: "Vom Bauträger", suffix: "vom Bauträger", about: "Der Kauf beim Bauträger während der Bauzeit ist meist günstiger als eine fertige Immobilie, und oft ist Ratenzahlung möglich. Wichtig ist, den Bauträger, die Genehmigungen und den Vertrag zu prüfen: Das übernimmt die Rechtsabteilung von AZPO." },
  resale: { label: "Bestandsimmobilien", suffix: "aus zweiter Hand", about: "Eine Bestandsimmobilie können Sie vor Ort ansehen, gleich nach dem Kauf beziehen oder sofort vermieten. Vor dem Kauf werden die Tapu, die Nutzungsgenehmigung (İskan) sowie offene Nebenkosten und Hausgeld geprüft." },
  new: { label: "Neubau", prefix: "Neue", suffix: undefined, about: "Neubauten sind Wohnungen in kürzlich fertiggestellten oder noch entstehenden Wohnanlagen mit Pool, Fitnessraum und Sicherheitsdienst. Käufer bekommen ein Zuhause ohne Abnutzung und in frühen Bauphasen auch einen niedrigeren Preis." },
  luxury: { label: "Luxus", prefix: "Luxus", about: "Luxusimmobilien bieten die besten Lagen, hochwertige Materialien, eine größere Ausstattung der Wohnanlage und eine schöne Aussicht." },
  cheap: { label: "Günstig", prefix: "Günstige", about: "Günstige Immobilien sind ein einfacher Einstieg in den türkischen Markt: für den Urlaub, zum Vermieten oder für einen späteren Umzug. Ein niedriger Preis bedeutet kein Risiko: Jede Immobilie wird rechtlich geprüft." },
  exclusive: { label: "Exklusiv bei AZPO", noun: "Exklusivobjekte von AZPO", about: "Exklusivobjekte verkauft nur AZPO: Wir haben einen Vertrag mit dem Eigentümer oder haben die Immobilie selbst gekauft. Preis und Bedingungen klären Sie deshalb direkt mit dem Eigentümer, ohne eine Kette von Agenturen." },
  hot: { label: "Top-Angebote", noun: "Top-Angebote", about: "Top-Angebote sind Immobilien, die AZPO-Experten als die derzeit vorteilhaftesten ausgewählt haben: ein Preis unter dem Markt oder besondere Bedingungen vom Bauträger oder Eigentümer. Die Auswahl ändert sich oft, fragen Sie deshalb am besten gleich beim Experten nach den aktuellen Bedingungen." },
  investment: { label: "Kapitalanlage", suffix: "als Kapitalanlage", noun: "Immobilien als Kapitalanlage", about: "Immobilien zur Kapitalanlage wählen AZPO-Experten nach möglicher Wertsteigerung und Mieteinnahmen aus: Lage, Wiederverkäuflichkeit und Baufortschritt." },
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [n === 1 ? "1-bedroom" : `${n}-bedrooms`, {
    suffix: `${n}+1 (${n + 1} Zimmer)`,
    about: `Der Grundriss ${n}+1 bedeutet ${n === 1 ? "ein Schlafzimmer" : `${["zwei", "drei", "vier"][n - 2]} Schlafzimmer`} und ein Wohnzimmer mit offener Küche, nach deutscher Zählung also ${n + 1} Zimmer. ${n === 1 ? "Dieses Format wird oft für den Urlaub und zum Vermieten gekauft." : n === 2 ? "Das beliebteste Format für Familien und für das Leben das ganze Jahr über." : "Es passt für große Familien und für alle, die ein Arbeits- oder Gästezimmer brauchen."} Bei Bauträgerprojekten enthält die Auswahl Immobilien, in denen es den Grundriss ${n}+1 gibt.`,
  }])),
  ...Object.fromEntries([100_000, 150_000, 200_000].map((n) => [`price-to-${n}`, {
    label: `Bis ${eur(n)}`, suffix: `bis ${eur(n)}`,
    about: `Diese Auswahl enthält Immobilien bis ${eur(n)}. Dollarpreise sind zur Orientierung zum EZB-Kurs in Euro umgerechnet; den genauen Preis und die Zahlungsbedingungen nennt Ihnen ein AZPO-Experte.`,
  }])),
};

/** "Luxuswohnungen", "Luxus-Penthouses", "Neubauwohnungen", "Günstige Villen". */
function prefixed(slug: string, prefix: string, t: TypeDef) {
  if (slug === "luxury") return ["apartments", "villas"].includes(t.slug) ? `Luxus${t.lower.toLowerCase()}` : `Luxus-${t.name}`;
  if (slug === "new" && t.slug === "apartments") return "Neubauwohnungen";
  return `${prefix} ${t.name}`;
}

const CITY_ABOUT: Record<string, string> = {
  alanya: "Alanya ist ein Badeort im Osten der Provinz Antalya, etwa zwei Stunden vom Flughafen Antalya und 40 Minuten vom Flughafen Gazipaşa entfernt. Käufer schätzen das milde Klima, die langen Strände und mit die erschwinglichsten Preise der Küste; eine große internationale Gemeinschaft erleichtert das Ankommen.",
  antalya: "Antalya ist die größte Stadt der Türkischen Riviera, mit internationalem Flughafen, guten Kliniken, Universitäten und städtischem Leben das ganze Jahr über. Immobilien kauft man hier zum Umziehen und zum Vermieten: Die Nachfrage hält das ganze Jahr an, nicht nur in der Saison.",
  istanbul: "Istanbul ist das wirtschaftliche Zentrum der Türkei und der größte Immobilienmarkt des Landes. Hier konzentrieren sich große Bauträgerprojekte, Unternehmen und Verkehrsinfrastruktur, und ein Kauf gilt oft als langfristige Kapitalanlage und als Weg zur Staatsbürgerschaft.",
  fethiye: "Fethiye liegt dort, wo das Mittelmeer auf die Ägäis trifft: Buchten, Inseln und der berühmte Strand Ölüdeniz. Der Markt ist ruhiger als in den großen Ferienorten, gefragt sind vor allem Villen und niedrig gebaute Wohnanlagen.",
  belek: "Belek ist ein Ferienort nahe dem Flughafen Antalya, bekannt für Golfplätze, erstklassige Hotels und Sandstrände. Villen und Wohnungen kauft man hier für den Urlaub und zum Vermieten an Feriengäste.",
  mersin: "Mersin ist eine große Hafenstadt an der östlichen Mittelmeerküste mit niedrigeren Einstiegspreisen als Antalya und Alanya. Käufer interessieren sich für neue Wohnanlagen am Meer und mögliche Wertsteigerungen.",
  bodrum: "Bodrum ist ein angesehener Ferienort an der Ägäis mit Yachthäfen, Buchten und Villen. Ein großer Teil der Immobilien ist hochpreisig, und ein Kauf ist hier meist ein repräsentatives Ferienhaus.",
};

const DISTRICT_ABOUT: Record<string, string> = {
  "alanya/center": "Das Zentrum von Alanya ist das historische Viertel an der Burg und am Kleopatra-Strand: Promenade, Geschäfte, Restaurants und alle städtischen Einrichtungen sind zu Fuß erreichbar.",
  "alanya/oba": "Oba ist ein grüner Wohnstadtteil östlich des Zentrums von Alanya mit Krankenhäusern, Einkaufszentren und Schulen. Ihn wählen Käufer, die das ganze Jahr über hier leben möchten.",
  "alanya/mahmutlar": "Mahmutlar ist einer der beliebtesten Stadtteile Alanyas bei Käufern aus dem Ausland und liegt östlich des Zentrums: lange Promenade, viele Wohnanlagen mit Pool und erschwingliche Preise.",
  "alanya/kargicak": "Kargıcak ist ein Stadtteil östlich von Mahmutlar: Projekte am Berghang mit schöner Aussicht und neue, hochwertige Wohnanlagen.",
  "alanya/cikcili": "Cikcilli liegt auf den Hügeln oberhalb von Oba und Tosmur, mit Panoramablick auf Meer und Burg und ruhigen Wohnstraßen.",
  "alanya/kestel": "Kestel ist ein Stadtteil am Meer zwischen Tosmur und Mahmutlar, mit Stränden, neuen Wohnanlagen und entspannter Atmosphäre.",
  "alanya/tosmur": "Tosmur ist ein kleiner Stadtteil am Fluss Dimçay gleich neben dem Zentrum von Alanya: Strand, ruhige Straßen und kurze Wege in die Stadt.",
  "alanya/avsallar": "Avsallar ist ein Ferienort westlich von Alanya an den Sandstränden von İncekum, mit vielen neuen Wohnanlagen zu erschwinglichen Preisen.",
  "alanya/kleopatra": "Das Viertel Kleopatra ist der westliche Teil des Zentrums von Alanya, an einem der bekanntesten Strände der Türkei.",
  "alanya/konakli": "Konaklı liegt westlich des Zentrums von Alanya: Strände, neue Projekte und ruhiges Leben am Meer.",
  "antalya/konyaalti": "Konyaaltı ist der westliche Stadtteil von Antalya am gleichnamigen Strand, mit Parks, Promenade und Blick auf die Berge.",
  "antalya/muratpasa": "Muratpaşa ist der zentrale Stadtteil von Antalya mit der Altstadt Kaleiçi, dem Strand Lara und guter städtischer Infrastruktur.",
  "antalya/aksu": "Aksu ist der östliche Stadtteil von Antalya nahe dem Flughafen und dem Ferienort Lara, in dem viele neue Wohnanlagen entstehen.",
  "antalya/kepez": "Kepez ist ein großer Wohnstadtteil im Norden von Antalya mit erschwinglichen Preisen und neuen städtischen Projekten.",
  "antalya/dosemealti": "Döşemealtı liegt im Norden von Antalya: Villen und niedrige Häuser zwischen Kiefern.",
  "antalya/kemer": "Kemer ist ein Ferienort südwestlich von Antalya zwischen Bergen und Meer.",
};

function phrase(q: Query, geo?: GeoIndex) {
  const g = geoOf(q, geo).in;
  if (q.complexes) return `Neubauprojekte ${g}`;
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const f = q.feature ? FEATURE_BY_SLUG[q.feature] : null;
  if (!t) return f ? `${f.noun ?? `Immobilien ${f.suffix}`} ${g}` : `Immobilien ${g}`;
  if (f?.prefix) return `${prefixed(f.slug, f.prefix, t)} ${g}`;
  return `${t.name}${f?.suffix ? ` ${f.suffix}` : ""} ${g}`;
}

function h1(q: Query, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  if (isHub(k)) return hasCityPage(q) ? `Immobilien ${g} kaufen` : `Immobilien ${g}`;
  if (k === "deal") return `Immobilien ${g} kaufen`;
  if (k === "type") return `${TYPE_BY_SLUG[q.type!].name} ${g} kaufen`;
  return phrase(q, geo);
}

function metaTitle(q: Query, st: Stats, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo);
  const year = new Date().getFullYear();
  const min = priceOf(st.min);
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  let title: string;
  if (!st.n) title = `${h1(q, geo)} | AZPO Estate`;
  else if (k === "country") title = `Immobilien in der Türkei kaufen: ${offers(st.n)} | AZPO`;
  else if (k === "city") title = `Immobilien ${g.in}, Türkei: ${offers(st.n)} | AZPO`;
  else if (k === "district") title = `Immobilien ${g.in}${q.district === "center" ? "" : `, ${cityName(q.city!)}`}: Preise ${year} | AZPO`;
  else if (k === "deal") title = `Immobilien ${g.in} kaufen: ${offers(st.n)} ab ${min}`;
  else if (k === "type") title = `${t!.sg} ${g.in} kaufen: ${offers(st.n)} ab ${min}`;
  else if (k === "complexes") title = `Neubauprojekte ${g.in}: ${projectsN(st.n)} vom Bauträger`;
  else title = `${phrase(q, geo)}: ${offers(st.n)}`;
  return q.page > 1 ? `${title}, Seite ${q.page}` : title;
}

function metaDescription(q: Query, st: Stats, geo?: GeoIndex) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  const min = priceOf(st.min);
  if (!st.n) return `${h1(q, geo)}: Auswahl nach Ihren Wünschen, Prüfung der Unterlagen und Begleitung beim Kauf durch AZPO Estate.`;
  if (isHub(k) || k === "deal") return `Immobilien ${g} kaufen: ${offers(st.n)} ab ${min}. Wohnungen, Villen, Neubauten und Bestandsimmobilien mit rechtlicher Prüfung durch AZPO Estate.`;
  if (k === "type") return `${typeN(st.n, q)} ${g}, von Eigentümern und Bauträgern. Preise ab ${min}, Stand ${thisMonth()}. Begleitung beim Kauf durch AZPO.`;
  if (k === "complexes") return `${projectsN(st.n)} von Bauträgern ${g}: Preise ab ${min}, im Bau und fertiggestellt. Auswahl, Prüfung des Bauträgers und Begleitung durch AZPO.`;
  return `${phrase(q, geo)}: ${offers(st.n)} ab ${min}. Fotos, Preise, Grundrisse, Prüfung der Unterlagen und Begleitung durch AZPO Estate.`;
}

function lead(q: Query, st: Stats, geo?: GeoIndex, layouts: LayoutRow[] = []) {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  if (!st.n) return "Zurzeit gibt es in dieser Auswahl keine Immobilien. Ähnliche Angebote finden Sie weiter unten, und ein AZPO-Experte sucht gern nach Ihren Wünschen.";
  const from = st.min && q.feature !== "citizenship" ? ` ab ${priceOf(st.min)}` : "";
  if (isHub(k)) {
    const typical = layouts.length
      ? ` Üblicher Preis einer Wohnung: ${layouts.slice(0, 3).map((r) => `${r.layout} etwa ${eur(r.median)}`).join(", ")} (AZPO-Katalog, ${thisMonth()}).`
      : "";
    return `${objectsN(st.n)} ${g}: Wohnungen, Villen und Neubauten${from}.${typical} Auswahl, Prüfung der Unterlagen und Begleitung, bis Sie die Tapu (Eigentumsurkunde) in den Händen halten.`;
  }
  if (k === "deal") return `${objectsN(st.n)} zum Kauf ${g}${from}.`;
  if (k === "type") return `${typeN(st.n, q)} zum Kauf ${g}${from}.`;
  if (k === "complexes") return `${projectsN(st.n)} von Bauträgern ${g}${from}: Preise nach Grundriss, Fertigstellung und Zahlungsbedingungen.`;
  return `${phrase(q, geo)}: ${offers(st.n)}${from}.`;
}

function geoAbout(q: Query, geo?: GeoIndex) {
  if (q.city && q.district) {
    const raw = geo?.cities.get(q.city)?.districts.get(q.district)?.name;
    return DISTRICT_ABOUT[`${q.city}/${q.district}`] ?? `${districtName(q.district, raw)} ist ein Stadtteil von ${cityName(q.city)}, in dem AZPO Wohnungen, Villen und Bauträgerprojekte für Sie sucht.`;
  }
  if (q.city) return CITY_ABOUT[q.city] ?? `${cityName(q.city)} gehört zu den Orten, in denen AZPO Immobilien für Sie sucht.`;
  return "Die Türkei gehört zu den zugänglichsten Immobilienmärkten am Meer für Ausländer: Bürger der meisten Länder, auch aus Deutschland, Österreich und der Schweiz, können hier kaufen, die Tapu (Eigentumsurkunde) wird meist innerhalb weniger Wochen ausgestellt. Der Besitz kann die Grundlage für eine Aufenthaltserlaubnis sein, ein Kauf ab 400.000\u00a0$ für die Staatsbürgerschaft.";
}

function seoText(q: Query, items: Property[], st: Stats, geo?: GeoIndex): SeoBlock[] {
  const k = kindOf(q);
  const g = geoOf(q, geo).in;
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const f = q.feature ? FEATURE_BY_SLUG[q.feature] : null;
  const out: SeoBlock[] = [];
  const mix = TYPES.map((tt) => [tt, items.filter((p) => p.types.includes(tt.api)).length] as const)
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([tt, n]) => `${num(n, "de")} ${n === 1 ? tt.forms[0] : tt.forms[2]}`);

  out.push({
    h: k === "complexes" ? `Bauträgerprojekte ${g}` : phrase(q, geo),
    p: [
      geoAbout(q, geo),
      st.n
        ? `Aktuell stehen im AZPO-Katalog ${objectsN(st.n)} ${g}${!t && mix.length > 1 ? `, darunter ${mix.join(", ")}` : ""}. ${st.projects && k !== "complexes" ? `${projectsN(st.projects)} ${pluralEn(st.projects, "ist ein Neubau", "sind Neubauten")} vom Bauträger mit Preisen nach Grundriss. ` : ""}Der Katalog wird täglich aktualisiert: Verkaufte Immobilien verschwinden, neue kommen automatisch dazu.`
        : "Zurzeit gibt es in dieser Auswahl keine Immobilien, aber der AZPO-Katalog wird täglich aktualisiert. Hinterlassen Sie eine Anfrage, und ein Experte schickt Ihnen passende Angebote, sobald sie erscheinen.",
    ],
  });

  if (st.n) {
    const max = maxPrice(st);
    const parts = [`Die Preise ${g} beginnen bei ${priceOf(st.min)}${max ? `, die teuersten Angebote reichen bis ${max}` : ""}.`];
    if (st.avgM2) parts.push(`Der durchschnittliche Quadratmeterpreis fertiger Immobilien liegt bei etwa ${eur(st.avgM2)} (Dollarpreise zum EZB-Kurs in Euro umgerechnet).`);
    const shares = [
      st.newCount && `${pct(st.newCount, st.n)} Neubau`,
      st.resaleCount && `${pct(st.resaleCount, st.n)} Bestandsimmobilien`,
      st.seaView && `${pct(st.seaView, st.n)} mit Meerblick`,
    ].filter(Boolean);
    if (shares.length) parts.push(`Anteile an allen Angeboten: ${shares.join(", ")}.`);
    if (st.citizenship) parts.push(`${objectsN(st.citizenship)} ${pluralEn(st.citizenship, "eignet", "eignen")} sich für die türkische Staatsbürgerschaft.`);
    out.push({ h: `${t ? `Preise für ${t.name}` : "Immobilienpreise"} ${g}`, p: [parts.join(" ")] });
  }

  const segment = [f?.about, t?.about, k === "complexes" ? "Bauträgerprojekte sind Wohnanlagen, die noch gebaut werden oder kürzlich fertig geworden sind. Die Preise sind je Grundriss von und bis angegeben, und oft ist Ratenzahlung bis zur Fertigstellung möglich. Vor dem Kauf prüfen AZPO-Juristen den Bauträger, die Baugenehmigungen und den Vertrag." : null].filter((x): x is string => !!x);
  if (!segment.length) segment.push("Im Katalog finden Sie Wohnungen, Villen, Penthouses und Maisonettes, fertige Immobilien und Bauträgerprojekte im Bau. Mit den Sammlungen weiter unten grenzen Sie die Auswahl nach Art, Budget und Merkmalen ein.");
  out.push({ h: f ? `Gut zu wissen: ${f.label}` : t ? `Gut zu wissen beim Kauf: ${t.name}` : "Was Sie kaufen können", p: segment });

  out.push({
    h: "So kaufen Sie mit AZPO",
    p: [
      "AZPO arbeitet seit 2003 auf dem türkischen Markt und hat Büros in Alanya und Antalya. Ein Experte sucht Immobilien nach Ihrem Budget und Ziel aus und organisiert Besichtigungen vor Ort oder per Video, und die Rechtsabteilung prüft vor der Anzahlung die Tapu (Eigentumsurkunde), Belastungen, die Nutzungsgenehmigung (İskan) und mögliche Schulden.",
      "Nach dem Kauf hilft AZPO bei der Aufenthaltserlaubnis, der Anmeldung von Strom und Wasser, bei Renovierung und Möbeln und bei der Vermietung.",
    ],
  });
  return out;
}

function faq(q: Query, st: Stats, geo?: GeoIndex): { q: string; a: string }[] {
  const g = geoOf(q, geo).in;
  const t = q.type ? TYPE_BY_SLUG[q.type] : null;
  const items: { q: string; a: string }[] = [];
  if (st.n) {
    const max = maxPrice(st);
    items.push({
      q: q.complexes ? `Was kostet eine Neubauwohnung ${g}?` : t ? `Was kostet ${t.acc} ${g}?` : `Was kosten Immobilien ${g}?`,
      a: `Aktuell stehen im AZPO-Katalog ${objectsN(st.n)} ${g}, von ${priceOf(st.min)}${max ? ` bis ${max}` : ""}.${st.avgM2 ? ` Der durchschnittliche Quadratmeterpreis fertiger Immobilien liegt bei etwa ${eur(st.avgM2)}.` : ""} Preis und Zahlungsbedingungen einer konkreten Immobilie bestätigt Ihnen ein Experte: Bauträger aktualisieren ihre Preislisten von Zeit zu Zeit.`,
    });
  }
  items.push({
    q: `Kann man die türkische Staatsbürgerschaft bekommen, wenn man ${g} kauft?`,
    a: `Ja, wenn die Immobilie mindestens 400.000\u00a0$ wert ist und Sie sich verpflichten, sie drei Jahre lang nicht zu verkaufen. ${st.citizenship ? `${objectsN(st.citizenship)} ${g} im AZPO-Katalog ${pluralEn(st.citizenship, "eignet", "eignen")} sich für dieses Programm.` : "Ein AZPO-Experte sucht geeignete Immobilien für Sie aus."} Die Juristen des Unternehmens begleiten den Antrag vom Wertgutachten bis zum Pass.`,
  });
  items.push({
    q: `Kann man ${g} aus der Ferne kaufen?`,
    a: "Ja. Ein AZPO-Experte zeigt Ihnen die Immobilie per Video, die Juristen prüfen die Unterlagen, und der Kauf läuft über eine notariell beglaubigte Vollmacht, ohne dass Sie in die Türkei reisen.",
  });
  items.push({
    q: "Welche Kosten kommen zum Kaufpreis hinzu?",
    a: "Der größte Posten ist die Gebühr für die Eintragung der Tapu: 4\u00a0% des im Kaufvertrag genannten Preises, vergleichbar mit der deutschen Grunderwerbsteuer. Nach dem Gesetz teilen sich Käufer und Verkäufer die Gebühr, in der Praxis zahlt sie oft der Käufer. Hinzu kommen Übersetzung und Notar, die vorgeschriebene DASK-Erdbebenversicherung und die Anmeldung von Strom und Wasser. Die genauen Kosten für die gewählte Immobilie berechnet ein AZPO-Experte.",
  });
  if (st.projects && !q.complexes)
    items.push({
      q: `Gibt es ${g} Neubauten vom Bauträger?`,
      a: `Ja, im Katalog stehen ${projectsN(st.projects)} von Bauträgern ${g}. Viele Bauträger verkaufen Wohnungen schon während der Bauzeit mit Ratenzahlung bis zur Fertigstellung.`,
    });
  return items.slice(0, 6);
}

/** Labels of the "Popular" block, in the order of catalog.ts popular(). */
const popular = (g: string) => [
  `Wohnungen ${g}`, `Villen ${g}`, "Wohnungen mit Meerblick", "Wohnungen direkt am Meer", "Günstige Wohnungen", "Luxuswohnungen",
  "Wohnungen vom Bauträger", "Bestandswohnungen", "Für die Staatsbürgerschaft", "Neubauten vom Bauträger", `Penthouses ${g}`, `Maisonettes ${g}`,
];

export const CATALOG_DE = { phrase, h1, metaTitle, metaDescription, lead, geoAbout, seoText, faq, popular };

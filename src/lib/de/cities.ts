// German texts of the main city pages: the same facts as in city-pages/ru.ts and city-pages/en.ts.
import { formatPrice, money } from "../format";
import { RESIDENCE_CLOSED_DE } from "./legal";
import { routes } from "../routes";
import type { Property } from "../api";
import type { CityCtx, CityPages } from "../city-pages/index";

const R = routes("de");
const n1 = (n: number, one: string, many: string) => `${n.toLocaleString("de-DE")} ${n === 1 ? one : many}`;
export const eur = (n: number) => money(n, "EUR", "de");
export const price = (p: Property | null) => (p ? formatPrice(p.price, p.currency, "de") : "");
export const top = (p: Property | null) => (p ? formatPrice(p.priceMax ?? p.price, p.currency, "de") : "");
export const propsN = (n: number) => n1(n, "Immobilie", "Immobilien");
export const flatsN = (n: number) => n1(n, "Wohnung", "Wohnungen");
export const complexesN = (n: number) => n1(n, "Wohnanlage", "Wohnanlagen");
export const isAre = (n: number) => (n === 1 ? "ist" : "sind");
export const has = (n: number) => (n === 1 ? "hat" : "haben");
export const times = (a: number, b: number) => (a / b).toLocaleString("de-DE", { maximumFractionDigits: 1 });
export const list = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const geo = (city: string, rest = "") => `/de/turkey/${city}/${rest}`;

const ROOMS: Record<string, string> = { "1+1": "2 Zimmer", "2+1": "3 Zimmer", "3+1": "4 Zimmer", "4+1": "5 Zimmer", "5+1": "6 Zimmer" };
/** "1+1" → "1+1 (2 Zimmer)". */
export const layoutDe = (l: string) => (l === "0+1" || l === "1+0" ? "Studio" : ROOMS[l] ? `${l} (${ROOMS[l]})` : l);

/** "Typische Preise: 1+1 (2 Zimmer) etwa 98.000 €, 2+1 (3 Zimmer) etwa 163.000 €." */
export const typical = (c: CityCtx) => {
  const rows = c.layouts.slice(0, 3);
  return rows.length ? `Typische Preise für Wohnungen: ${rows.map((r) => `${layoutDe(r.layout)} etwa ${eur(r.median)}`).join(", ")}.` : "";
};
const spread = (c: CityCtx) =>
  c.low && c.high
    ? `Am günstigsten ist der Quadratmeter zurzeit ${c.low.in} mit etwa ${eur(c.low.m2!)}, am teuersten ${c.high.in} mit etwa ${eur(c.high.m2!)}. Das ist das ${times(c.high.m2!, c.low.m2!)}-Fache, wählen Sie deshalb zuerst den Stadtteil und dann die Immobilie.`
    : "";
const ones = (c: CityCtx) =>
  c.oneLow && c.oneHigh && `Der Stadtteil macht viel aus: Eine typische 1+1 kostet ${c.oneLow.in} etwa ${eur(c.oneLow.one!)} und ${c.oneHigh.in} etwa ${eur(c.oneHigh.one!)}.`;
export const meter = (c: CityCtx) => c.flats.avgM2 && `Bezugsfertige Wohnungen kosten im Durchschnitt ${eur(c.flats.avgM2)} pro Quadratmeter.`;

export const CHECK_LINKS: [string, string][] = [["So prüfen wir eine Immobilie", R.service("due-diligence")], ["Aufenthaltserlaubnis durch Immobilienkauf", R.service("residence-permit")]];
const residence = (closed: boolean, inCity: string) =>
  `Ja, wenn die Wohnimmobilie laut Tapu (Eigentumsurkunde) mindestens 200.000\u00a0$ kostet und Sie sie zum Wohnen kaufen. ${closed ? RESIDENCE_CLOSED_DE : `Auch die Adresse zählt: Einige Viertel in der Türkei sind für neue Aufenthaltserlaubnisse von Ausländern gesperrt. Deshalb prüfen wir die Adresse ${inCity} vor der Anzahlung.`}`;
export const citizenship = (c: CityCtx, inCity: string) =>
  `Ja, wenn Sie Immobilien im Wert von mindestens 400.000\u00a0$ kaufen und drei Jahre nicht verkaufen. Mehrere fertige Immobilien dürfen zusammen auf diesen Betrag kommen. ${c.st.citizenship ? `Im Katalog ${c.st.citizenship === 1 ? "ist" : "sind"} zurzeit ${propsN(c.st.citizenship)} ${inCity} als geeignet für die Staatsbürgerschaft gekennzeichnet.` : "Passende Immobilien suchen wir auf Anfrage."}`;
const foreigner = (inCity: string) => ({
  q: `Können Ausländer ${inCity} Immobilien kaufen?`,
  a: "Ja. Bürger der meisten Länder, auch aus Deutschland, Österreich und der Schweiz, können in der Türkei auf den eigenen Namen ein Haus oder eine Wohnung kaufen. Immobilien in Militär- und Sondergebieten stehen Ausländern nicht offen, deshalb wird die Adresse vor dem Kauf geprüft. Nach der Zahlung erhält der Käufer die Tapu, die Eigentumsurkunde.",
});
export const remote = (inCity: string) => ({
  q: `Kann ich ${inCity} eine Immobilie kaufen, ohne anzureisen?`,
  a: "Ja. Zuerst zeigt Ihnen ein AZPO-Experte die Immobilie per Videoanruf: die Zimmer, die Aussicht, die Anlage und den Weg zum Meer. Dann werden die Unterlagen geprüft, und der Kauf kann mit einer notariellen Vollmacht abgeschlossen werden.",
});
export const installment = (c: CityCtx) => ({
  q: "Kann man eine Wohnung in Raten bezahlen?",
  a: `Ja, aber nur beim Bauträger und meist bis zur Fertigstellung des Gebäudes. ${c.flats.projects ? `Im Katalog gibt es zurzeit ${n1(c.flats.projects, "Bauträgerprojekt", "Bauträgerprojekte")} mit Wohnungen. ` : ""}Anzahlung und Laufzeit sind in jedem Projekt anders. Bei Bestandswohnungen ist Ratenzahlung selten und hängt vom Verkäufer ab.`,
});
/** The 4% deed fee on a typical 1+1 of the page (or on the middle "from" price where there are only projects). */
export const costs = (c: CityCtx, inCity: string) => {
  const base = c.layouts[0]?.median ?? c.middle;
  return {
    q: `Welche Nebenkosten fallen beim Kauf einer Wohnung ${inCity} an?`,
    a: list(
      "Der größte Posten ist die Tapu-Gebühr, 4\u00a0% des Kaufpreises. Nach dem Gesetz teilen sich Käufer und Verkäufer die Gebühr, in der Praxis zahlt sie oft der Käufer allein.",
      base && `Bei einer Wohnung für ${eur(base)} sind das bis zu ${eur(Math.round(base * 0.04))}.`,
      "Hinzu kommen Übersetzung, Notar, DASK-Erdbebenversicherung und die Anmeldung von Wasser, Strom und Gas.",
    ),
  };
};

export const DE_AREAS: Record<string, Record<string, string>> = {
  alanya: {
    center: "Burg, Hafen und Promenade, alles zu Fuß erreichbar",
    kleopatra: "westlich des Zentrums, direkt am Kleopatra-Strand",
    oba: "2\u00a0km vom Zentrum, Krankenhäuser und Schulen",
    cikcili: "3\u00a0km, am Hang, nicht am Meer",
    tepe: "4\u00a0km, in den Hügeln über der Stadt",
    tosmur: "5\u00a0km, klein, am Fluss Dimçay",
    kestel: "7\u00a0km östlich, am Meer",
    mahmutlar: "9,5\u00a0km östlich, großer Stadtteil mit Strandpromenade",
    kargicak: "14\u00a0km östlich, ruhig, Hanglage mit Meerblick",
    demirtas: "22\u00a0km östlich, ruhiger Ort am Meer",
    gazipasa: "43\u00a0km östlich, eigene Stadt mit Flughafen",
    ciplakli: "abseits des Meeres, ruhige Wohnstraßen",
    konakli: "10\u00a0km westlich, Strände und Geschäfte",
    payallar: "13\u00a0km westlich, ruhig, am Meer",
    turkler: "17\u00a0km westlich, ruhig, am Meer",
    avsallar: "22\u00a0km westlich, die Sandstrände von İncekum",
  },
  antalya: {
    konyaalti: "im Westen der Stadt, langer Kiesstrand und Bergblick",
    muratpasa: "das Zentrum, die Altstadt Kaleiçi und Lara",
    aksu: "im Osten, neben dem Flughafen, viele Neubauten",
    kepez: "im Norden, großer Wohnbezirk, nicht am Meer",
    dosemealti: "im Norden, Häuser und Villen zwischen Kiefern",
    kemer: "Ferienort im Südwesten, zwischen Bergen und Meer",
    kas: "kleine Stadt im Westen der Küste, Villen mit Aussicht",
  },
};

export const DE: CityPages = {
  alanya: {
    city: {
      title: (st) => `Immobilien in Alanya kaufen: ${st.n} Angebote | AZPO`,
      description: (st) => `Immobilien in Alanya kaufen: ${propsN(st.n)} ab ${price(st.min)}. Preise nach Stadtteilen, Wohnungen, Villen und Neubau, Prüfung der Unterlagen, Online-Besichtigung.`,
      about: "Über Alanya",
      parts: (c) => [
        {
          h: "Was kosten Immobilien in Alanya?",
          p: [
            list(`Die Preise beginnen bei ${price(c.st.min)}.`, typical(c), meter(c)),
            spread(c),
            "Innerhalb eines Stadtteils hängt der Preis von der Entfernung zum Meer, dem Alter des Hauses, der Aussicht und der Anlage ab: Pool, Fitnessraum, Sicherheitsdienst. Für die Anlage zahlen die Eigentümer jeden Monat Hausgeld, in der Türkei Aidat genannt. Fragen Sie nach der Höhe, bevor Sie eine Anzahlung leisten.",
          ],
          links: [["Wohnungen in Alanya", geo("alanya", "sale/apartments/")], ["Villen in Alanya", geo("alanya", "sale/villas/")]],
        },
        {
          h: "Für wen eignet sich Alanya?",
          p: [
            "Im Landkreis Alanya leben etwa 362.000 Menschen, darunter mehr als 36.000 Ausländer (Daten von 2024). Die internationale Gemeinschaft ist groß, deshalb fällt das Ankommen nach dem Umzug leichter.",
            "Alanya wählen Menschen, die am Meer leben möchten, aber nicht in einer Großstadt. Für das ganze Jahr kommen das Zentrum, Oba, Cikcilli und Mahmutlar infrage. Für den Urlaub sind das Zentrum und Kleopatra praktisch. Wer Ruhe sucht, schaut nach Kargıcak, Demirtaş oder Türkler.",
            "Es gibt auch Nachteile. Juli und August sind heiß, im Winter ist es in der Stadt deutlich ruhiger, und der Flughafen Antalya ist etwa zwei Stunden entfernt.",
          ],
        },
        {
          h: "Die Stadtteile von Alanya",
          p: [
            "Alanya zieht sich an der Küste entlang. Westlich des Zentrums liegen Konaklı, Payallar, Türkler und Avsallar, östlich Oba, Tosmur, Kestel, Mahmutlar, Kargıcak und Demirtaş. Gazipaşa ist bereits die nächste Stadt, ihre Wohnungen zeigen wir aber auch hier.",
          ],
          links: [["Mahmutlar", geo("alanya", "mahmutlar/")], ["Oba", geo("alanya", "oba/")], ["Zentrum von Alanya", geo("alanya", "center/")], ["Kargıcak", geo("alanya", "kargicak/")]],
        },
        {
          h: "Anreise",
          p: [
            "Der nächste Flughafen, Gazipaşa-Alanya, liegt 42\u00a0km vom Zentrum entfernt, das sind 45 bis 50 Minuten Fahrt. Der Flughafen Antalya ist mit etwa 125\u00a0km und zwei Stunden weiter weg, hat aber mehr Flüge.",
            "AZPO holt seine Käufer mit eigenen Autos ab.",
          ],
          links: [["Flughafentransfer", R.transfer]],
        },
        {
          h: "Klima und Meer",
          p: [
            "Das Meer ist etwa von Mai bis November wärmer als 20\u00a0°C. Im Sommer regnet es fast nie, der meiste Regen fällt von November bis März.",
            "Wenn Sie eine Wohnung im Sommer besichtigen, fragen Sie nach der Heizung im Winter und sehen Sie sich die Ecken und die Wände an den Fenstern an: Feuchtigkeit ist in der Trockenzeit schwer zu erkennen.",
          ],
        },
        {
          h: "Alanya oder Antalya?",
          p: [
            list(
              "Antalya ist größer, hat mehr Arbeitsplätze, Universitäten und Krankenhäuser, und der Flughafen liegt in der Stadt. Alanya ist kleiner und ruhiger.",
              c.m2.alanya && c.m2.antalya && c.m2.alanya < c.m2.antalya && `Wohnungen kosten hier pro Quadratmeter weniger: im Durchschnitt ${eur(c.m2.alanya)} gegenüber ${eur(c.m2.antalya)} in Antalya.`,
            ),
          ],
          links: [["Immobilien in Antalya", geo("antalya")], ["Immobilien in Mersin", geo("mersin")]],
        },
        {
          h: "Was Sie vor der Anzahlung prüfen sollten",
          p: [
            "Vier Dinge: wer in der Tapu als Eigentümer steht, ob eine Hypothek oder Pfändung eingetragen ist, ob das Gebäude eine İskan (Nutzungsgenehmigung) hat und ob Hausgeld oder Nebenkosten offen sind.",
            "Wenn Sie eine Aufenthaltserlaubnis brauchen, prüfen Sie die Adresse gesondert: 2022 wurden einige Viertel von Alanya für neue Anträge gesperrt.",
          ],
          links: CHECK_LINKS,
        },
        {
          h: "AZPO-Büro in Alanya",
          p: ["AZPO arbeitet seit 2003 in der Türkei. Das Büro in Alanya liegt am Keykubat-Boulevard, nahe am Meer. Sie können zu einem Gespräch kommen und Immobilien vor Ort oder per Videoanruf besichtigen."],
          links: [["Adresse und Öffnungszeiten", R.contacts], ["Unser Team", R.team]],
        },
      ],
      faq: (c) => [
        {
          q: "Was kostet eine Immobilie in Alanya?",
          a: list(
            `Im AZPO-Katalog gibt es zurzeit ${propsN(c.st.n)} zu Preisen von ${price(c.st.min)} bis ${top(c.st.max)}.`,
            c.flats.n && `Wohnungen gibt es ab ${price(c.flats.min)}${c.villas.n ? `, Villen ab ${price(c.villas.min)}` : ""}.`,
            meter(c),
          ),
        },
        foreigner("in Alanya"),
        {
          q: "In welchem Stadtteil von Alanya kauft man am besten?",
          a: list(
            "Das hängt von Ihrem Ziel ab. Zum Leben das ganze Jahr eignen sich das Zentrum, Oba, Cikcilli und Mahmutlar: Dort gibt es Geschäfte, Schulen und Krankenhäuser. Für den Urlaub sind das Zentrum und Kleopatra beliebt, für Ruhe Kargıcak und Demirtaş.",
            c.low && c.high && `Nach dem Quadratmeterpreis ist zurzeit ${c.low.name} am günstigsten und ${c.high.name} am teuersten.`,
          ),
        },
        {
          q: "Was bekommt man in Alanya für weniger als 100.000\u00a0€?",
          a: c.under100
            ? `${propsN(c.under100)} ${c.under100 === 1 ? "kostet" : "kosten"} zurzeit höchstens 100.000\u00a0€. Meist sind das Wohnungen 1+1 außerhalb des Zentrums oder in älteren Häusern. Eine Aufenthaltserlaubnis ist mit einem solchen Kauf nicht möglich: Die Grenze liegt bei 200.000\u00a0$.`
            : "Zurzeit gibt es im Katalog keine solchen Immobilien, aber die Preise ändern sich. Schicken Sie uns eine Anfrage, und wir schreiben Ihnen, sobald etwas Passendes erscheint.",
        },
        { q: "Bekomme ich beim Immobilienkauf in Alanya eine Aufenthaltserlaubnis?", a: residence(true, "in Alanya") },
        { q: "Ist die türkische Staatsbürgerschaft durch Immobilienkauf in Alanya möglich?", a: citizenship(c, "in Alanya") },
        {
          q: "Gibt es in Alanya mehr Neubauten oder Bestandsimmobilien?",
          a: `Beides ist im Angebot: Von ${propsN(c.st.n)} sind ${c.st.resaleCount} Bestandsimmobilien und ${c.st.newCount} Neubauten. ${c.st.seaView} ${has(c.st.seaView)} Meerblick, ${c.st.firstLine} ${c.st.firstLine === 1 ? "liegt" : "liegen"} direkt am Meer.`,
        },
        {
          q: "Wann reist man am besten zur Besichtigung an?",
          a: "Am angenehmsten sind Frühling und Herbst: Es ist warm, aber nicht heiß, und auf den Straßen ist weniger los als im Sommer. Auch ein Besuch im Winter ist nützlich: Sie sehen, wie das Haus geheizt wird, ob es feucht ist und welche Geschäfte und Cafés außerhalb der Saison geöffnet haben.",
        },
        remote("in Alanya"),
      ],
    },
    apartments: {
      title: (st) => `Wohnung in Alanya kaufen: ${flatsN(st.n)} ab ${price(st.min)}`,
      description: (st) => `Wohnung in Alanya kaufen: ${flatsN(st.n)} ab ${price(st.min)}. Preise für 1+1, 2+1 und 3+1 nach Stadtteilen, möblierte Bestandswohnungen und Neubau vom Bauträger.`,
      lead: (c) => list(`${flatsN(c.st.n)} in Alanya zum Kauf ab ${price(c.st.min)}.`, typical(c)),
      about: "Über Wohnungen in Alanya",
      parts: (c) => [
        {
          h: "Wohnungspreise in Alanya",
          p: [
            list(`Im Katalog gibt es ${flatsN(c.st.n)}, die günstigste kostet ${price(c.st.min)}.`, typical(c)),
            list(meter(c), ones(c)),
          ],
          links: [["Wohnungen bis 100.000\u00a0€", geo("alanya", "sale/apartments/price-to-100000/")], ["Günstige Wohnungen", geo("alanya", "sale/apartments/cheap/")]],
        },
        {
          h: "Was 1+1, 2+1 und 3+1 bedeuten",
          p: [
            "Die erste Zahl steht für die Schlafzimmer, die zweite für das Wohnzimmer, meist mit offener Küche. Eine 1+1 ist nach deutscher Zählung also eine 2-Zimmer-Wohnung, eine 2+1 eine 3-Zimmer-Wohnung.",
            "In Anzeigen steht meist die Bruttofläche: mit Wänden, Balkonen und manchmal einem Anteil an den Gemeinschaftsflächen. Die Nettofläche ist kleiner. Wenn Sie zwei Wohnungen vergleichen, lassen Sie sich für beide denselben Wert nennen.",
          ],
          links: [["Wohnungen mit 1 Schlafzimmer", geo("alanya", "sale/apartments/1-bedroom/")], ["Wohnungen mit 2 Schlafzimmern", geo("alanya", "sale/apartments/2-bedrooms/")], ["Wohnungen mit 3 Schlafzimmern", geo("alanya", "sale/apartments/3-bedrooms/")]],
        },
        {
          h: "Bestandswohnung oder Neubau",
          p: [
            `Im Katalog gibt es ${n1(c.st.resaleCount, "Bestandswohnung", "Bestandswohnungen")} und ${n1(c.st.newCount, "Neubauwohnung", "Neubauwohnungen")}. Eine fertige Wohnung können Sie genau ansehen und sofort beziehen. Die meisten dieser Wohnungen werden möbliert verkauft.`,
            "Ein Neubau wird meist mit Küche, Sanitäranlagen und fertigen Wänden und Böden übergeben, aber ohne Möbel. Dafür bietet der Bauträger manchmal Ratenzahlung bis zur Fertigstellung an.",
          ],
          links: [["Bestandswohnungen", geo("alanya", "sale/apartments/resale/")], ["Wohnungen vom Bauträger", geo("alanya", "sale/apartments/from-developer/")]],
        },
        {
          h: "So wählen Sie eine Wohnung aus",
          p: [
            "Für den Urlaub zählen Strand und Pool, zum Leben Geschäfte, Schule und Heizung. Sehen Sie sich das Haus morgens und abends an, um Straße, Baustellen und Hotels in der Nähe zu hören.",
            "Lassen Sie sich aktuelle Rechnungen und die Höhe des Hausgelds (Aidat) zeigen. Prüfen Sie, ob das Gebäude eine İskan (Nutzungsgenehmigung) hat: Ohne sie ist es schwieriger, Wasser und Strom auf Ihren Namen anzumelden.",
          ],
          links: [["Wohnungen mit Meerblick", geo("alanya", "sale/apartments/sea-view/")], ["Wohnungen direkt am Meer", geo("alanya", "sale/apartments/first-line/")], ["Rechtliche Prüfung", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        { q: "Was kostet eine Wohnung in Alanya?", a: list(`Von ${price(c.st.min)} bis ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Wo sind Wohnungen in Alanya am günstigsten?",
          a: c.low && c.high
            ? `Nach dem Quadratmeterpreis zurzeit in folgendem Stadtteil: ${c.low.name}, im Durchschnitt ${eur(c.low.m2!)}. Zum Vergleich: ${c.high.name} kostet etwa ${eur(c.high.m2!)}. Günstiger sind meist Stadtteile weiter vom Zentrum und Häuser weiter vom Meer.`
            : "Günstiger sind meist Stadtteile weiter vom Zentrum und Häuser weiter vom Meer. Nennen Sie uns Ihr Budget, und wir suchen passende Angebote.",
        },
        costs(c, "in Alanya"),
        installment(c),
        {
          q: "Werden Wohnungen in Alanya möbliert verkauft?",
          a: "Bestandswohnungen meistens ja: Möbel und Geräte bleiben wie auf den Fotos. Neubauten haben in der Regel Küche und Sanitäranlagen, Möbel kaufen Sie selbst. Halten Sie im Vertrag fest, was in der Wohnung bleibt.",
        },
        {
          q: "Kann man eine Wohnung in Alanya direkt vom Eigentümer kaufen?",
          a: "Ja, das Gesetz erlaubt es. Dann prüfen Sie aber Tapu, Hypotheken, İskan und Schulden selbst und organisieren Übersetzung und Termin beim Grundbuchamt. Wenn Sie direkt kaufen, lassen Sie wenigstens die Unterlagen vor der Anzahlung prüfen.",
        },
        {
          q: "Kann man in Alanya das ganze Jahr in einer Wohnung leben?",
          a: "Ja, wenn Sie einen Stadtteil mit Geschäften, Schule und Krankenhaus wählen: das Zentrum, Oba, Cikcilli oder Mahmutlar. Fragen Sie vor dem Kauf, wie die Wohnung geheizt wird, wie hoch das Hausgeld ist und wie viele Nachbarn ständig im Haus wohnen.",
        },
      ],
    },
  },

  antalya: {
    city: {
      title: (st) => `Immobilien in Antalya kaufen: ${st.n} Angebote | AZPO`,
      description: (st) => `Immobilien in Antalya kaufen: ${propsN(st.n)} ab ${price(st.min)}. Preise in Konyaaltı, Lara, Aksu und Kepez. Prüfung der Unterlagen und Online-Besichtigung.`,
      about: "Über Antalya",
      parts: (c) => [
        {
          h: "Was kosten Immobilien in Antalya?",
          p: [
            list(`Die Preise beginnen bei ${price(c.st.min)}.`, typical(c), meter(c)),
            spread(c),
            "Am teuersten ist es in der Nähe der Strände von Konyaaltı und Lara. In Kepez bekommen Sie für dasselbe Geld eine größere Wohnung, müssen zum Meer aber fahren.",
          ],
          links: [["Wohnungen in Antalya", geo("antalya", "sale/apartments/")], ["Villen in Antalya", geo("antalya", "sale/villas/")]],
        },
        {
          h: "Für wen eignet sich Antalya?",
          p: [
            "Antalya ist eine große Provinzhauptstadt: Allein in den Bezirken Kepez und Muratpaşa leben mehr als eine Million Menschen, in der ganzen Provinz etwa 2,7 Millionen.",
            "Die Stadt passt zu Menschen, die mit Kindern umziehen, das ganze Jahr arbeiten oder Krankenhaus, Universität und Flughafen in der Nähe brauchen. Im Winter steht das Leben hier nicht still.",
            "Die Nachteile sind die einer Großstadt: Staus in der Saison, höhere Quadratmeterpreise als in Alanya, und nicht von jedem Stadtteil kommt man zu Fuß ans Meer.",
          ],
        },
        {
          h: "Die Stadtteile von Antalya",
          p: [
            "Konyaaltı im Westen wählt man wegen Strand, Parks und Bergblick. Muratpaşa ist das Zentrum: die Altstadt Kaleiçi, Geschäfte und die Küste von Lara. In Aksu im Osten stehen die meisten neuen Wohnanlagen aus unserem Katalog.",
            "Kepez und Döşemealtı liegen im Norden, weiter vom Meer entfernt. In Kepez gibt es günstigere Wohnungen, in Döşemealtı mehr Häuser und Villen. Kemer und Kaş sind eigene Ferienorte.",
          ],
          links: [["Konyaaltı", geo("antalya", "konyaalti/")], ["Muratpaşa und Lara", geo("antalya", "muratpasa/")], ["Aksu", geo("antalya", "aksu/")], ["Kepez", geo("antalya", "kepez/")]],
        },
        {
          h: "Neubauten: Altıntaş und Aksu",
          p: [
            "Altıntaş gehört zum Bezirk Aksu und liegt zwischen Stadt und Flughafen. Fast alle neuen Wohnanlagen, die wir in Aksu anbieten, stehen dort.",
            "Die Vorteile sind neue Häuser mit großen Anlagen und Ratenzahlung beim Bauträger. Sehen Sie sich vor dem Kauf an, was ringsum schon gebaut ist, wann die Nachbarhäuser fertig werden und ob man die Flugzeuge hört.",
          ],
          links: [["Neubauten in Antalya", geo("antalya", "sale/complexes/")], ["Wohnungen vom Bauträger", geo("antalya", "sale/apartments/from-developer/")]],
        },
        {
          h: "Anreise",
          p: ["Der Flughafen liegt 13\u00a0km vom Zentrum entfernt, mit dem Auto 15 bis 25 Minuten, und es gibt auch eine Straßenbahn. Vom Flughafen sind es 28\u00a0km nach Belek und 57\u00a0km nach Kemer."],
          links: [["Flughafentransfer", R.transfer]],
        },
        {
          h: "Strände",
          p: ["Die Stadt hat zwei große Strände, und sie sind verschieden. Konyaaltı ist ein Kiesstrand mit Promenade und Parks. Lara im Osten ist sandig und fällt flach ins Meer ab, dort stehen auch die großen Hotels."],
          links: [["Wohnungen mit Meerblick", geo("antalya", "sale/apartments/sea-view/")]],
        },
        {
          h: "Was Sie vor der Anzahlung prüfen sollten",
          p: ["Bei einer fertigen Immobilie: den Eigentümer in der Tapu, Hypotheken und Pfändungen, die İskan (Nutzungsgenehmigung) und Schulden des Hauses. Bei einem Neubau: die Baugenehmigung, wem das Grundstück gehört und was genau Sie bei der Fertigstellung erhalten."],
          links: CHECK_LINKS,
        },
        {
          h: "AZPO-Büro in Antalya",
          p: ["AZPO arbeitet seit 2003 in der Türkei. Das Büro in Antalya liegt im Viertel Fener in Muratpaşa, nahe Lara. Kommen Sie zu einem Gespräch oder lassen Sie sich eine Immobilie per Videoanruf zeigen."],
          links: [["Adresse und Öffnungszeiten", R.contacts], ["Unser Team", R.team]],
        },
      ],
      faq: (c) => [
        {
          q: "Was kostet eine Immobilie in Antalya?",
          a: list(
            `Im AZPO-Katalog gibt es zurzeit ${propsN(c.st.n)} zu Preisen von ${price(c.st.min)} bis ${top(c.st.max)}.`,
            c.villas.n && `Villen gibt es ab ${price(c.villas.min)}.`,
            meter(c),
          ),
        },
        {
          q: "In welchem Stadtteil von Antalya kauft man am besten?",
          a: list(
            "Zum Leben am Meer sehen Sie sich Konyaaltı und Lara an, im Zentrum Muratpaşa, für den Kauf beim Bauträger Aksu und für ein kleineres Budget Kepez.",
            c.low && c.high && `Nach dem Quadratmeterpreis ist zurzeit ${c.low.name} am günstigsten und ${c.high.name} am teuersten.`,
          ),
        },
        foreigner("in Antalya"),
        { q: "Bekomme ich beim Immobilienkauf in Antalya eine Aufenthaltserlaubnis?", a: residence(false, "in Antalya") },
        { q: "Ist die türkische Staatsbürgerschaft durch Immobilienkauf in Antalya möglich?", a: citizenship(c, "in Antalya") },
        {
          q: "Ist Antalya teurer als Alanya?",
          a: c.m2.alanya && c.m2.antalya && c.m2.antalya > c.m2.alanya
            ? `Ja. Bezugsfertige Wohnungen kosten in Antalya im Durchschnitt ${eur(c.m2.antalya)} pro Quadratmeter, in Alanya ${eur(c.m2.alanya)}. Innerhalb von Antalya sind die Unterschiede aber groß: Kepez ist deutlich günstiger als die Stadtteile am Meer.`
            : "Meist ja, aber es kommt auf den Stadtteil an: Kepez ist deutlich günstiger als die Stadtteile am Meer.",
        },
        {
          q: "Was bekommt man in Antalya für weniger als 100.000\u00a0€?",
          a: c.under100
            ? `${propsN(c.under100)} ${c.under100 === 1 ? "kostet" : "kosten"} zurzeit höchstens 100.000\u00a0€. Meist sind das Wohnungen in Kepez oder kleine Wohnungen in Häusern im Bau.`
            : "Zurzeit gibt es im Katalog keine solchen Immobilien. Schicken Sie uns eine Anfrage, und wir schreiben Ihnen, sobald etwas Passendes erscheint.",
        },
        remote("in Antalya"),
      ],
    },
    apartments: {
      title: (st) => `Wohnung in Antalya kaufen: ${st.n} Angebote ab ${price(st.min)}`,
      description: (st) => `Wohnung in Antalya kaufen: ${flatsN(st.n)} ab ${price(st.min)}. Preise nach Stadtteil und Zimmerzahl: Konyaaltı, Lara, Aksu und Kepez, Bestand und Neubau.`,
      lead: (c) => list(`${flatsN(c.st.n)} in Antalya zum Kauf ab ${price(c.st.min)}.`, typical(c)),
      about: "Über Wohnungen in Antalya",
      parts: (c) => [
        {
          h: "Wohnungspreise in Antalya",
          p: [
            list(`Im Katalog gibt es ${flatsN(c.st.n)}, die günstigste kostet ${price(c.st.min)}.`, typical(c)),
            list(meter(c), ones(c)),
          ],
          links: [["Wohnungen bis 150.000\u00a0€", geo("antalya", "sale/apartments/price-to-150000/")], ["Günstige Wohnungen", geo("antalya", "sale/apartments/cheap/")]],
        },
        {
          h: "Wohnungen in Strandnähe",
          p: ["Am nächsten zum Strand liegen Wohnungen in Konyaaltı und an der Küste von Lara. In Konyaaltı ist der Strand kiesig, in Lara sandig. Mit dem Abstand zur Promenade sinken die Preise, deshalb ist eine Wohnung 15 Gehminuten vom Meer oft das bessere Angebot als eine in erster Reihe."],
          links: [["Wohnungen mit Meerblick", geo("antalya", "sale/apartments/sea-view/")], ["Wohnungen in Konyaaltı", geo("antalya", "konyaalti/sale/apartments/")], ["Wohnungen in Muratpaşa", geo("antalya", "muratpasa/sale/apartments/")]],
        },
        {
          h: "Neubau oder fertige Wohnung",
          p: [
            `Im Katalog gibt es ${n1(c.st.newCount, "Neubauangebot", "Neubauangebote")} und ${n1(c.st.resaleCount, "Bestandswohnung", "Bestandswohnungen")}. Die meisten Neubauten stehen in Aksu, die meisten fertigen Wohnungen in Konyaaltı und Muratpaşa.`,
            "Beim Bauträger können Sie bis zur Fertigstellung in Etappen zahlen. Eine fertige Wohnung sehen Sie so, wie sie ist, in Antalya wird sie aber öfter unmöbliert verkauft als in Alanya. Planen Sie das im Budget ein.",
          ],
          links: [["Vom Bauträger", geo("antalya", "sale/apartments/from-developer/")], ["Bestandswohnungen", geo("antalya", "sale/apartments/resale/")]],
        },
        {
          h: "So wählen Sie eine Wohnung aus",
          p: [
            "Für eine Familie zählen Schule, Arztpraxis und Arbeitsweg, für die Vermietung Straßenbahn, Universität und Strand. Prüfen Sie die Heizung: Es kann Gas, Fußbodenheizung oder eine Klimaanlage sein, und die Rechnungen im Winter unterscheiden sich.",
            "Klären Sie vor der Anzahlung, wie hoch das Hausgeld (Aidat) ist, ob das Gebäude eine İskan (Nutzungsgenehmigung) hat und ob der Verkäufer Schulden hat.",
          ],
          links: [["Rechtliche Prüfung", R.service("due-diligence")], ["Flughafentransfer", R.transfer]],
        },
      ],
      faq: (c) => [
        { q: "Was kostet eine Wohnung in Antalya?", a: list(`Von ${price(c.st.min)} bis ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Wo sind Wohnungen in Antalya am günstigsten?",
          a: c.low && c.high
            ? `Nach dem Quadratmeterpreis zurzeit in folgendem Stadtteil: ${c.low.name}, im Durchschnitt ${eur(c.low.m2!)}. Zum Vergleich: ${c.high.name} kostet etwa ${eur(c.high.m2!)}.`
            : "Meist in Kepez und anderen Stadtteilen weiter vom Meer. Nennen Sie uns Ihr Budget, und wir suchen passende Angebote.",
        },
        installment(c),
        costs(c, "in Antalya"),
        {
          q: "Welcher Stadtteil von Antalya eignet sich für Familien?",
          a: "Die meisten Familien sehen sich in Konyaaltı und Muratpaşa um: Dort gibt es viele Schulen, Parks und Arztpraxen, und das Meer ist nah. Wer für dasselbe Geld eine größere Wohnung braucht, schaut nach Kepez. Ein Haus mit Garten findet man eher in Döşemealtı.",
        },
        {
          q: "Kann man eine Wohnung in Antalya vermieten?",
          a: "Die langfristige Vermietung ist erlaubt. Für die Vermietung an Feriengäste bis zu 100 Tagen braucht man eine Genehmigung, und ihre Bedingungen hängen vom Haus ab, auch von der Zustimmung der Nachbarn. Wenn Sie zum Vermieten kaufen, klären Sie das vor dem Kauf.",
        },
        {
          q: "Kann man eine Wohnung in Antalya direkt vom Eigentümer kaufen?",
          a: "Ja, das Gesetz erlaubt es. Dann prüfen Sie aber Eigentümer, Hypotheken, İskan und Schulden selbst. Wenn Sie sich direkt einigen, lassen Sie wenigstens die Unterlagen vor der Anzahlung prüfen.",
        },
      ],
    },
  },

  mersin: {
    city: {
      title: (st) => `Immobilien in Mersin kaufen: ${st.n} Projekte | AZPO`,
      description: (st) => `Immobilien in Mersin kaufen: ${propsN(st.n)} ab ${price(st.min)}. Neue Wohnanlagen am Meer in Tömük, Tece und Erdemli, Stadtteile, Flughafen und was zu prüfen ist.`,
      lead: (c) => list(`${propsN(c.st.n)} in Mersin ab ${price(c.st.min)}, vor allem Wohnungen in neuen Anlagen am Meer.`, c.middle && `In der Hälfte der Wohnanlagen beginnen die Preise bei höchstens ${eur(c.middle)}.`, "Online-Besichtigung, Prüfung der Unterlagen und Begleitung bis zur Tapu (Eigentumsurkunde)."),
      about: "Über Mersin",
      parts: (c) => [
        {
          h: "Was kosten Immobilien in Mersin?",
          p: [
            list(
              `Die Preise beginnen bei ${price(c.st.min)}.`,
              c.middle && `In der Hälfte der Wohnanlagen kostet die günstigste Wohnung höchstens ${eur(c.middle)}.`,
              "Damit gehört Mersin zu den günstigsten Städten am Meer in unserem Katalog.",
            ),
            "Fast alles, was wir in Mersin anbieten, sind Wohnanlagen von Bauträgern. Deshalb stehen im Angebot zwei Preise: für die kleinste und für die größte Wohnung.",
          ],
          links: [["Wohnungen in Mersin", geo("mersin", "sale/apartments/")]],
        },
        {
          h: "Was ist das für eine Stadt?",
          p: [
            "Mersin ist eine große Hafenstadt im Osten der Mittelmeerküste. In der Provinz leben etwa 1,9 Millionen Menschen (Daten von 2023). Es gibt einen Hafen, eine Universität und große Krankenhäuser, und das Leben hängt nicht von der Urlaubssaison ab.",
            "Am Meer verläuft 7\u00a0km lang der Adnan-Menderes-Boulevard mit Parks, Cafés und einem Jachthafen. Ausländische Gäste gibt es weniger als in Alanya, ohne etwas Türkisch ist der Alltag deshalb schwieriger.",
          ],
        },
        {
          h: "Wo wir Wohnungen anbieten",
          p: ["Die Stadt wächst an der Küste nach Westen, und dort entstehen die meisten neuen Wohnanlagen."],
          list: [
            ["Tömük (Erdemli)", "27\u00a0km vom Zentrum von Mersin, neue Viertel direkt am Meer, viele Anlagen mit Pool"],
            ["Kocahasanlı (Erdemli)", "5\u00a0km vom Zentrum von Erdemli, Sandstrand"],
            ["Tece (Mezitli)", "Im Westen der Stadt, nahe dem Strand Soli"],
            ["Çiftlikköy (Yenişehir)", "Wohngebiet an der Universität Mersin"],
          ],
        },
        {
          h: "Anreise",
          p: ["Der Flughafen Çukurova wurde im August 2024 eröffnet und dient Mersin und Adana. Bis zum Zentrum von Mersin sind es etwa 45\u00a0km, bis Tömük etwa 27\u00a0km mehr."],
          links: [["Transfer", R.transfer]],
        },
        {
          h: "Strände",
          p: ["Im Stadtzentrum liegen Promenade und Hafen, zum Baden fährt man deshalb meist nach Westen. Sandstrände gibt es in Mezitli (Soli) und in Erdemli, der bekannteste liegt an der Burg Kızkalesi."],
        },
        {
          h: "Mersin und das Kernkraftwerk Akkuyu",
          p: [
            "Das Kraftwerk Akkuyu wird beim Dorf Büyükeceli gebaut, etwa 140\u00a0km Straße von Mersin entfernt. Stand Dezember 2026 wird der erste Block auf die Inbetriebnahme vorbereitet, sein Strom ist für 2027 angekündigt.",
            "Die Baustelle stützt die Nachfrage nach Mietwohnungen in der Nähe des Kraftwerks. Tömük und Mersin selbst liegen weit davon entfernt, rechnen Sie hier also nicht mit Mietern von der Baustelle.",
          ],
        },
        {
          h: "Mersin oder Alanya?",
          p: ["Mersin hat niedrigere Einstiegspreise und mehr neue Häuser. In Alanya gibt es mehr fertige Wohnungen, eine größere internationale Gemeinschaft und mehr Urlaubsleben. Wenn Besichtigung und Kauf nahe an unserem Büro stattfinden sollen, beginnen Sie mit Alanya oder Antalya."],
          links: [["Immobilien in Alanya", geo("alanya")], ["Immobilien in Antalya", geo("antalya")]],
        },
        {
          h: "Besichtigung und Kauf",
          p: ["Die AZPO-Büros sind in Alanya und Antalya. Immobilien in Mersin zeigen wir deshalb zuerst per Videoanruf und planen die Reise im Voraus. Vor der Anzahlung prüfen wir Bauträger, Baugenehmigung, Grundstück und Vertrag."],
          links: [["Kontakt", R.contacts], ["So prüfen wir eine Immobilie", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        {
          q: "Was kostet eine Immobilie in Mersin?",
          a: list(
            `Im AZPO-Katalog gibt es zurzeit ${propsN(c.st.n)} zu Preisen von ${price(c.st.min)} bis ${top(c.st.max)}.`,
            c.middle && `In der Hälfte der Wohnanlagen beginnen die Preise bei höchstens ${eur(c.middle)}.`,
            "Am oberen Ende stehen große, hochwertige Wohnungen in der Stadt.",
          ),
        },
        foreigner("in Mersin"),
        {
          q: "Gibt es in Mersin Häuser und Villen zu kaufen?",
          a: c.villas.n
            ? `Ja, zurzeit ${n1(c.villas.n, "Villa", "Villen")} ab ${price(c.villas.min)}.`
            : "Im Katalog gibt es zurzeit nur Wohnungen in neuen Anlagen. Wenn Sie ein Haus brauchen, nennen Sie uns Budget und Gegend, und wir suchen danach.",
        },
        { q: "Bekomme ich beim Immobilienkauf in Mersin eine Aufenthaltserlaubnis?", a: residence(false, "in Mersin") },
        { q: "Ist die türkische Staatsbürgerschaft durch Immobilienkauf in Mersin möglich?", a: citizenship(c, "in Mersin") },
        { q: "Wie weit ist Akkuyu von Mersin entfernt?", a: "Etwa 140\u00a0km auf der Straße. Das Kraftwerk wird beim Dorf Büyükeceli im Landkreis Gülnar gebaut, westlich der Stadt." },
        remote("in Mersin"),
      ],
    },
    apartments: {
      title: (st) => `Wohnung in Mersin kaufen: ${complexesN(st.n)} ab ${price(st.min)}`,
      description: (st) => `Wohnung in Mersin kaufen: ${complexesN(st.n)} ab ${price(st.min)}. Studios, 1+1, 2+1 und 3+1 in Meeresnähe, Preise vom Bauträger und Ratenzahlung.`,
      lead: (c) =>
        list(
          `${complexesN(c.st.n)} mit Wohnungen zum Kauf in Mersin, Preise ab ${price(c.st.min)}.`,
          c.middle && `In der Hälfte davon kostet die günstigste Wohnung höchstens ${eur(c.middle)}.`,
        ),
      about: "Über Wohnungen in Mersin",
      parts: (c) => [
        {
          h: "Wohnungspreise in Mersin",
          p: [
            list(`Die günstigste Wohnung im Katalog kostet ${price(c.st.min)}.`, c.middle && `In der Hälfte der Wohnanlagen beginnen die Preise bei höchstens ${eur(c.middle)}.`),
            "Der Preis hängt am stärksten von der Entfernung zum Meer und vom Fertigstellungstermin ab. Wohnungen im Zentrum von Mersin und direkt am Meer kosten deutlich mehr als in Tömük und Erdemli.",
          ],
          links: [["Günstige Wohnungen", geo("mersin", "sale/apartments/cheap/")]],
        },
        {
          h: "Was gebaut wird",
          p: [
            "Meist sind es große Anlagen mit hundert bis fünfhundert Wohnungen, mit Pool, Fitnessraum und Spielplatz. Studios und 1+1 werden für Urlaub und Vermietung gekauft, 2+1 und 3+1 für die Familie.",
            "Der Fertigstellungstermin steht im Angebot. Ist das Haus schon fertig, lassen Sie sich die İskan (Nutzungsgenehmigung) und die Wohnung selbst per Videoanruf zeigen, nicht nur Visualisierungen.",
          ],
        },
        {
          h: "Wo kaufen?",
          p: ["Für den Urlaub am Meer sehen Sie sich Tömük und Erdemli an: Der Strand ist nah, die Preise sind niedriger. Zum Leben das ganze Jahr sind Mezitli und Yenişehir besser: Schulen, Krankenhäuser, Universität und Arbeitsplätze sind näher."],
          links: [["Mehr über die Stadtteile von Mersin", geo("mersin")]],
        },
        {
          h: "Was Sie beim Bauträger prüfen sollten",
          p: ["Die Baugenehmigung, wem das Grundstück gehört, welche Häuser das Unternehmen schon fertiggestellt hat und was der Vertrag zu Terminen und Vertragsstrafen sagt. Binden Sie die Zahlungen an den Baufortschritt."],
          links: [["Rechtliche Prüfung", R.service("due-diligence")]],
        },
      ],
      faq: (c) => [
        {
          q: "Was kostet eine Wohnung in Mersin?",
          a: list(`In unserem Katalog von ${price(c.st.min)} bis ${top(c.st.max)}.`, c.middle && `In der Hälfte der Wohnanlagen kostet die günstigste Wohnung höchstens ${eur(c.middle)}.`),
        },
        {
          q: "Gibt es in Mersin Bestandswohnungen?",
          a: c.st.resaleCount
            ? `Ja, im Katalog gibt es zurzeit ${n1(c.st.resaleCount, "Bestandswohnung", "Bestandswohnungen")}.`
            : "In unserem Katalog gibt es in Mersin zurzeit nur Wohnungen von Bauträgern, ein Teil der Häuser ist schon fertig. Bestandswohnungen suchen wir auf Anfrage: Nennen Sie uns Gegend, Zimmerzahl und Budget.",
        },
        installment(c),
        {
          q: "Gibt es in Mersin Wohnungen in Strandnähe?",
          a: list(
            "Ja, die meisten Wohnanlagen im Katalog liegen 150 bis 750 Meter vom Wasser entfernt.",
            c.st.seaView && `${c.st.seaView} ${isAre(c.st.seaView)} mit Meerblick gekennzeichnet${c.st.firstLine ? `, ${c.st.firstLine} als direkt am Meer` : ""}.`,
            "Die genaue Entfernung steht im Angebot.",
          ),
        },
        costs(c, "in Mersin"),
        {
          q: "Lohnt sich eine Wohnung in Mersin als Kapitalanlage?",
          a: "Das hängt von Ihrem Ziel ab. Die Einstiegspreise sind niedriger als in Alanya und Antalya, es wird aber viel gebaut, ein schneller Wiederverkauf ist deshalb nicht garantiert. Sicherer ist es, mit langfristiger Vermietung zu rechnen und ein Haus in der Nähe von Meer, Universität oder Arbeitsplätzen zu wählen.",
        },
      ],
    },
  },
};

// German texts of the country-wide pages: the same facts as in city-pages/ru-turkey.ts and city-pages/en-turkey.ts.
import { routes } from "../routes";
import type { CityCtx, CountryPages } from "../city-pages/index";
import { CHECK_LINKS, citizenship, complexesN, eur, flatsN, has, installment, layoutDe, list, meter, price, propsN, times, top, typical } from "./cities";

const R = routes("de");
const tr = (rest = "") => `/de/turkey/${rest}`;
const flats = (feature = "") => tr(`sale/apartments/${feature && `${feature}/`}`);
const num = (n: number) => n.toLocaleString("de-DE");
const optionsN = (n: number) => `${num(n)} ${n === 1 ? "Angebot" : "Angebote"}`;
const projectsN = (n: number) => `${num(n)} ${n === 1 ? "Projekt" : "Projekte"}`;
const lie = (n: number) => (n === 1 ? "liegt" : "liegen");

const row = (c: CityCtx, city: string) => c.areas.find((a) => a.slug === city);
const from = (c: CityCtx, city: string) => {
  const a = row(c, city);
  return a?.from && `Die Preise beginnen bei ${price(a.from)}.`;
};
const metre = (c: CityCtx, city: string) => {
  const a = row(c, city);
  return a?.m2 && `Bezugsfertige Wohnungen kosten im Durchschnitt ${eur(a.m2)} pro Quadratmeter.`;
};
/** The cities with most objects of the page: "in Antalya (105), in Istanbul (51)". */
const where = (c: CityCtx, n = 4) => c.areas.slice(0, n).map((a) => `${a.in} (${a.n})`).join(", ");
const cheapest = (c: CityCtx) => [...c.areas].filter((a) => a.from?.priceEur).sort((a, b) => a.from!.priceEur! - b.from!.priceEur!)[0];
const due = (c: CityCtx) => c.due.map(([y, n]) => `${y}: ${n}`).join(", ");
const CURRENCY = "Mit dem Währungsschalter oben auf der Website sehen Sie die Preise in Euro, Dollar, Rubel, Tenge oder Lira. Die Umrechnung ist nur ein Richtwert: Gezahlt wird meist in Euro, Dollar oder Lira.";

const FOREIGNERS =
  "Ja. Bürger der meisten Länder, auch aus Deutschland, Österreich und der Schweiz, können in der Türkei auf den eigenen Namen ein Haus oder eine Wohnung kaufen. Es gibt Grenzen: keine Immobilien in Militär- und Sondersicherheitsgebieten, höchstens 30\u00a0Hektar pro Person im ganzen Land, und Ausländer dürfen zusammen höchstens 10\u00a0% der privaten Fläche eines Landkreises besitzen.";
const RESIDENCE = "Ja, wenn der Preis in der Tapu (Eigentumsurkunde) mindestens 200.000\u00a0$ beträgt, Sie die Immobilie zum Wohnen kaufen und die Adresse nicht in einem gesperrten Viertel liegt. Einige Viertel in der Türkei sind für neue Aufenthaltserlaubnisse von Ausländern gesperrt, deshalb prüfen wir die Adresse vor der Anzahlung.";

export const DE_CITIES: Record<string, string> = {
  alanya: "Stadt am Meer mit großer internationaler Gemeinschaft",
  antalya: "Großstadt mit Flughafen und Universitäten",
  istanbul: "Metropole für Arbeit und Geschäft",
  fethiye: "Buchten und der Strand Ölüdeniz, vor allem Villen",
  belek: "Golfort nahe dem Flughafen Antalya",
  mersin: "Hafenstadt, neue Wohnanlagen am Meer",
  bodrum: "gehobener Ferienort an der Ägäis",
};

export const DE_TURKEY: CountryPages = {
  home: {
    title: (st) => `Immobilien in der Türkei kaufen: ${optionsN(st.n)} | AZPO`,
    description: (st) => `Immobilien in der Türkei kaufen: ${propsN(st.n)} ab ${price(st.min)}. Preise nach Städten, Wohnungen, Villen und Neubau, Prüfung der Unterlagen, Online-Besichtigung.`,
    lead: (c) => list(
      `${propsN(c.st.n)} in der Türkei zum Kauf ab ${price(c.st.min)}: Wohnungen, Villen und neue Wohnanlagen in ${c.areas.length} ${c.areas.length === 1 ? "Stadt" : "Städten"}.`,
      typical({ ...c, layouts: c.layouts.slice(0, 2) }),
      "Wir zeigen Immobilien online, prüfen die Unterlagen und begleiten den Kauf, bis Sie die Tapu erhalten.",
    ),
    about: "Über Immobilien in der Türkei",
    parts: (c) => [
      {
        h: "Was kosten Immobilien in der Türkei?",
        p: [
          list(`Die Preise im Katalog beginnen bei ${price(c.st.min)}.`, typical(c), meter(c), c.villas.n && `Villen und Häuser kosten ab ${price(c.villas.min)}.`),
          "Der Preis hängt am stärksten von der Stadt, der Entfernung zum Meer und dem Alter des Hauses ab. Wählen Sie also zuerst die Stadt, dann den Stadtteil und erst danach die Immobilie.",
        ],
        links: [["Wohnungen in der Türkei", flats()], ["Villen und Häuser", tr("sale/villas/")], ["Neubauprojekte", tr("sale/complexes/")]],
      },
      {
        h: "Welche Stadt passt zu Ihnen?",
        p: ["Ein kurzer Überblick über die Städte, in denen wir Immobilien verkaufen:"],
        list: ([
          ["alanya", "Alanya", "Ruhige Stadt am Meer mit großer internationaler Gemeinschaft, das Ankommen fällt leicht. Im Winter ist es still, und der Flughafen Antalya ist etwa zwei Stunden entfernt."],
          ["antalya", "Antalya", "Großstadt mit internationalem Flughafen, Universitäten und Krankenhäusern, das ganze Jahr belebt. Die Nachteile sind der Verkehr und der Quadratmeterpreis in Strandnähe."],
          ["mersin", "Mersin", "Hafenstadt im Osten der Küste. Neue Wohnanlagen am Meer und niedrige Einstiegspreise, aber weniger Urlauber und weniger ausländische Nachbarn."],
          ["istanbul", "Istanbul", "Metropole für Arbeit, Studium und Geschäft. Hier wählt man einen Stadtteil und seine Verkehrsanbindung, keinen Strand."],
          ["fethiye", "Fethiye", "Buchten, Inseln und der Strand Ölüdeniz. Hierher kommt man für eine Villa und für Ruhe."],
          ["belek", "Belek", "Golfplätze und große Hotels, etwa 30\u00a0km vom Flughafen Antalya. Gut für den Urlaub und ein Haus mit Garten."],
          ["bodrum", "Bodrum", "Gehobener Ferienort an der Ägäis, die meisten Käufer suchen hier eine Villa mit Aussicht."],
        ] as const).filter(([slug]) => row(c, slug)).map(([slug, name, text]) => [name, list(text, from(c, slug), metre(c, slug))]),
        links: [["Immobilien in Alanya", tr("alanya/")], ["Immobilien in Antalya", tr("antalya/")], ["Immobilien in Mersin", tr("mersin/")]],
      },
      {
        h: "So läuft der Kauf ab",
        p: [
          "Sie wählen eine Immobilie, die Unterlagen werden geprüft, Sie unterschreiben einen Vertrag und leisten eine Anzahlung. Dann folgen Steuernummer, Umtausch der Devisen bei einer türkischen Bank, DASK-Erdbebenversicherung und der Termin beim Grundbuchamt. Am Tag des Termins erhält der Käufer die Tapu, die Eigentumsurkunde.",
          "Wenn Sie nicht anreisen können, zeigen wir Immobilien per Videoanruf, und der Kauf ist mit einer notariellen Vollmacht möglich.",
        ],
        links: [["So prüfen wir eine Immobilie", R.service("due-diligence")], ["Betreuung nach dem Kauf", R.service("after-sales")]],
      },
      {
        h: "Aufenthaltserlaubnis und Staatsbürgerschaft",
        p: [
          "Für eine Aufenthaltserlaubnis muss der Preis in der Tapu mindestens 200.000\u00a0$ betragen. Für die Staatsbürgerschaft müssen Sie Immobilien für mindestens 400.000\u00a0$ kaufen und drei Jahre behalten. Beide Wege haben weitere Bedingungen, nennen Sie uns Ihr Ziel deshalb, bevor Sie eine Immobilie auswählen.",
        ],
        links: [["Immobilien für die Aufenthaltserlaubnis", tr("sale/residence-permit/")], ["Immobilien für die Staatsbürgerschaft", tr("sale/citizenship/")]],
      },
      {
        h: "Über AZPO",
        p: ["AZPO arbeitet seit 2003 in der Türkei. Wir verkaufen Immobilien und haben Büros in Alanya und Antalya. Immobilien in anderen Städten zeigen wir zuerst per Videoanruf, eine Reise planen wir im Voraus."],
        links: [["Über das Unternehmen", R.about], ["Büros und Telefonnummern", R.contacts]],
      },
    ],
    faq: (c) => [
      {
        q: "Was kostet eine Immobilie in der Türkei?",
        a: list(
          `Im AZPO-Katalog gibt es zurzeit ${propsN(c.st.n)} ab ${price(c.st.min)}.`,
          c.flats.n && `Wohnungen gibt es ab ${price(c.flats.min)}${c.villas.n ? `, Villen und Häuser ab ${price(c.villas.min)}` : ""}.`,
          meter(c),
        ),
      },
      { q: "Können Ausländer in der Türkei Immobilien kaufen?", a: FOREIGNERS },
      {
        q: "Wo kauft man in der Türkei am besten eine Immobilie?",
        a: "Das hängt von Ihrem Ziel ab. Für ein ruhiges Leben am Meer wählen viele Alanya, für das Leben in der Großstadt Antalya, für ein kleineres Budget und neue Häuser Mersin. Für Arbeit und Geschäft kommt Istanbul infrage, für eine Villa Fethiye, Belek und Bodrum.",
      },
      {
        q: "Was ist günstiger: Alanya, Antalya oder Mersin?",
        a: list(
          c.m2.alanya && c.m2.antalya && `Bezugsfertige Wohnungen kosten in Alanya im Durchschnitt ${eur(c.m2.alanya)} pro Quadratmeter, in Antalya ${eur(c.m2.antalya)}.`,
          !c.m2.mersin && row(c, "mersin")?.from && `In Mersin gibt es im Katalog nur neue Wohnanlagen, die Preise beginnen bei ${price(row(c, "mersin")!.from)}.`,
          "Vergleichen Sie auch das Hausgeld, das Alter des Hauses und den Weg zum Meer, nicht nur den Quadratmeterpreis.",
        ),
      },
      { q: "Bekommt man beim Immobilienkauf in der Türkei eine Aufenthaltserlaubnis?", a: RESIDENCE },
      { q: "Ist die türkische Staatsbürgerschaft durch Immobilienkauf möglich?", a: citizenship(c, "in der Türkei") },
      {
        q: "Was ist eine Tapu?",
        a: "Die Tapu ist die Eigentumsurkunde für Immobilien in der Türkei. Das Grundbuchamt stellt sie am Tag des Kaufs aus. Darin stehen Eigentümer, Adresse und Anteil. Anhand des Grundbuchs prüft man auch, wer verkauft und ob die Immobilie mit einer Hypothek oder Pfändung belastet ist.",
      },
      { q: "In welcher Währung zahlt man?", a: CURRENCY },
      {
        q: "Kann man eine Immobilie in der Türkei kaufen, ohne hinzufahren?",
        a: "Ja. Ein AZPO-Experte zeigt Ihnen die Immobilie per Videoanruf, danach werden die Unterlagen geprüft. Der Kauf ist mit einer Vollmacht möglich, die ein Notar in der Türkei ausstellt oder ein Notar in Ihrem Land, dann mit Apostille und Übersetzung.",
      },
    ],
  },

  apartments: {
    tables: ["layouts"],
    title: (st) => `Wohnung in der Türkei kaufen: ${num(st.n)} ab ${price(st.min)} | AZPO`,
    description: (st) => `Wohnung in der Türkei kaufen: ${optionsN(st.n)} ab ${price(st.min)}. Preise für 1+1, 2+1 und 3+1 nach Städten, am Meer, günstig, möbliert und im Neubau.`,
    lead: (c) => list(`${flatsN(c.st.n)} und Einheiten in Wohnanlagen in der Türkei zum Kauf ab ${price(c.st.min)}.`, typical(c), "Unten können Sie die Preise nach Stadt und Zimmerzahl vergleichen."),
    about: "Über Wohnungen in der Türkei",
    parts: (c) => {
      const low = cheapest(c);
      return [
        {
          h: "Wohnungspreise in der Türkei",
          p: [
            list(`Die günstigste Wohnung im Katalog kostet ${price(c.st.min)}${low?.from === c.st.min ? ` und liegt ${low.in}` : ""}.`, typical(c), meter(c)),
            c.low && c.high ? `Am günstigsten sind bezugsfertige Wohnungen ${c.low.in} mit etwa ${eur(c.low.m2!)} pro Quadratmeter, am teuersten ${c.high.in} mit etwa ${eur(c.high.m2!)}. Das ist das ${times(c.high.m2!, c.low.m2!)}-Fache.` : "",
          ],
          links: [["Wohnungen in Alanya", tr("alanya/sale/apartments/")], ["Wohnungen in Antalya", tr("antalya/sale/apartments/")], ["Wohnungen in Mersin", tr("mersin/sale/apartments/")]],
        },
        {
          h: "Wohnungen am Meer",
          p: [
            list(
              c.sea(500) && `${optionsN(c.sea(500))} ${lie(c.sea(500))} höchstens 500 Meter vom Meer entfernt, ${num(c.sea(1000))} höchstens einen Kilometer.`,
              c.st.firstLine && `${num(c.st.firstLine)} ${lie(c.st.firstLine)} direkt am Meer, ${num(c.st.seaView)} ${has(c.st.seaView)} Meerblick.`,
            ),
            "In jedem Angebot steht die Entfernung zum Meer. Prüfen Sie auch den Weg: Manchmal liegt zwischen Haus und Strand eine Hauptstraße, und der nächste Übergang ist weit weg.",
          ],
          links: [["Direkt am Meer", flats("first-line")], ["Mit Meerblick", flats("sea-view")]],
        },
        {
          h: "Günstige Wohnungen",
          p: [
            list(
              c.under100 && `Bis 100.000\u00a0€ gibt es zurzeit ${optionsN(c.under100)}, bis 150.000\u00a0€ sind es ${num(c.upTo(150_000))}.`,
              "Für dieses Geld kauft man meist eine Wohnung 1+1: in Alanya außerhalb des Zentrums oder in einem älteren Haus, in Mersin in einer neuen Wohnanlage.",
            ),
            "Prüfen Sie eine günstige Wohnung genauso sorgfältig wie eine teure. Offenes Hausgeld, eine fehlende Nutzungsgenehmigung und alte Leitungen können mehr kosten, als Sie gespart haben.",
          ],
          links: [["Günstige Wohnungen", flats("cheap")], ["Bis 100.000\u00a0€", flats("price-to-100000")], ["Bis 150.000\u00a0€", flats("price-to-150000")]],
        },
        {
          h: "Was 1+1 und 2+1 bedeuten",
          p: ["Die erste Zahl steht für die Schlafzimmer, die zweite für das Wohnzimmer, meist mit offener Küche. Eine 1+1 ist nach deutscher Zählung also eine 2-Zimmer-Wohnung, eine 2+1 eine 3-Zimmer-Wohnung. Ein Studio wird als 1+0 angegeben."],
          links: [["1 Schlafzimmer", flats("1-bedroom")], ["2 Schlafzimmer", flats("2-bedrooms")], ["3 Schlafzimmer", flats("3-bedrooms")], ["4 Schlafzimmer", flats("4-bedrooms")]],
        },
        {
          h: "Bestandswohnung oder Neubau?",
          p: [
            list(
              `Im Bestand gibt es zurzeit ${flatsN(c.st.resaleCount)}, im Neubau ${optionsN(c.st.newCount)}.`,
              c.furnished && `${num(c.furnished)} ${c.furnished === 1 ? "wird" : "werden"} möbliert verkauft.`,
            ),
            "Bei einer Bestandswohnung sehen Sie genau, was Sie bekommen, und können sofort einziehen. Ein Neubau ist weniger abgenutzt, und manchmal bietet der Bauträger Ratenzahlung an, Möbel kauft man dafür meist selbst.",
          ],
          links: [["Bestandswohnungen", flats("resale")], ["Neubauwohnungen", flats("new")], ["Vom Bauträger", flats("from-developer")]],
        },
        {
          h: "Was Sie vor der Anzahlung prüfen sollten",
          p: ["Wer in der Tapu als Eigentümer steht, ob eine Hypothek oder Pfändung eingetragen ist, ob das Gebäude eine İskan (Nutzungsgenehmigung) hat und ob Hausgeld und Rechnungen bezahlt sind. Wenn Sie eine Aufenthaltserlaubnis brauchen, prüfen Sie die Adresse gesondert."],
          links: CHECK_LINKS,
        },
      ];
    },
    faq: (c) => {
      const low = cheapest(c);
      return [
        { q: "Was kostet eine Wohnung in der Türkei?", a: list(`Im AZPO-Katalog von ${price(c.st.min)} bis ${top(c.st.max)}.`, typical(c), meter(c)) },
        {
          q: "Wo sind Wohnungen in der Türkei am günstigsten?",
          a: list(
            low && `Den niedrigsten Preis im Katalog gibt es zurzeit ${low.in}: ab ${price(low.from)}.`,
            c.low && `Nach dem Quadratmeterpreis bezugsfertiger Wohnungen ist ${c.low.name} am günstigsten: im Durchschnitt ${eur(c.low.m2!)}.`,
            "Innerhalb einer Stadt sind Stadtteile abseits des Meeres und ältere Häuser günstiger.",
          ),
        },
        {
          q: "Welche Unterlagen braucht man für den Kauf einer Wohnung in der Türkei?",
          a: "Einen Reisepass mit Übersetzung und eine türkische Steuernummer, die das Finanzamt anhand des Passes vergibt. Für den Kauf braucht man außerdem die Devisenankaufsbescheinigung einer türkischen Bank und die DASK-Erdbebenversicherung. Ein Wertgutachten ist seit dem 9. Dezember 2024 nur noch für die Staatsbürgerschaft und für einen Immobilienkredit nötig.",
        },
        installment(c),
        {
          q: "Kann man direkt vom Eigentümer kaufen?",
          a: "Ja, das Gesetz erlaubt es. Vergewissern Sie sich aber zuerst, dass der Verkäufer in der Tapu als Eigentümer steht und dass die Wohnung frei von Hypothek, Pfändung und Schulden ist. Überweisen Sie keine Anzahlung, bevor die Unterlagen geprüft sind und ein schriftlicher Vertrag unterschrieben ist.",
        },
        {
          q: "Ist jede Wohnung für die Aufenthaltserlaubnis geeignet?",
          a: "Nein. Der Preis in der Tapu muss mindestens 200.000\u00a0$ betragen, und die Adresse darf nicht in einem Viertel liegen, das für neue Aufenthaltserlaubnisse gesperrt ist. Günstigere Wohnungen eignen sich für Urlaub und Vermietung, aber nicht für eine Aufenthaltserlaubnis durch Immobilienbesitz.",
        },
        {
          q: "Was kostet der Unterhalt einer Wohnung?",
          a: "Jeden Monat zahlt der Eigentümer Hausgeld (Aidat) für Reinigung, Sicherheitsdienst, Pool, Aufzug und Garten. Die Höhe hängt von der Wohnanlage ab, fragen Sie deshalb vor der Anzahlung danach. Wasser, Strom, Internet, die jährliche Grundsteuer und die DASK-Versicherung werden gesondert bezahlt.",
        },
      ];
    },
  },

  houses: {
    h1: "Villen und Häuser in der Türkei kaufen",
    tables: ["houses"],
    title: (st) => `Haus oder Villa in der Türkei kaufen: ${optionsN(st.n)} | AZPO`,
    description: (st) => `Haus oder Villa in der Türkei kaufen: ${optionsN(st.n)} ab ${price(st.min)}. Preise nach Stadt und Zimmerzahl, am Meer, mit Pool und Grundstück, Prüfung der Unterlagen.`,
    lead: (c) => list(
      `Villen und Häuser in der Türkei zum Kauf: ${optionsN(c.st.n)} ab ${price(c.st.min)}.`,
      c.middle && `Die Hälfte davon kostet höchstens ${eur(c.middle)}.`,
      "Es gibt Häuser am Meer, mit Pool und mit Grundstück.",
    ),
    about: "Über Villen und Häuser in der Türkei",
    parts: (c) => [
      {
        h: "Was kostet eine Villa in der Türkei?",
        p: [
          list(
            `Die Preise beginnen bei ${price(c.st.min)}.`,
            c.middle && `Die Hälfte der Häuser im Katalog kostet höchstens ${eur(c.middle)}.`,
            c.houses.length > 1 && `Typische Preise: ${c.houses.map((h) => `${layoutDe(h.layout)}${h.layout === "5+1" ? " oder größer" : ""} etwa ${eur(h.median)}`).join(", ")}.`,
          ),
          list(c.low && c.high && `Nach dem Quadratmeterpreis ist ${c.low.name} mit etwa ${eur(c.low.m2!)} am günstigsten, ${c.high.name} mit etwa ${eur(c.high.m2!)} am teuersten.`, "Am stärksten zählen Grundstück, Aussicht und Entfernung zum Meer."),
        ],
        links: [["Villen in Alanya", tr("alanya/sale/villas/")], ["Villen in Antalya", tr("antalya/sale/villas/")], ["Villen in Fethiye", tr("fethiye/sale/villas/")]],
      },
      {
        h: "Villa, Haus oder Reihenhaus?",
        p: [
          "In türkischen Anzeigen heißt fast jedes Haus mit eigenem Eingang Villa. Das kann ein Haus auf eigenem Grundstück sein, eine Doppelhaushälfte oder eine Villa in einer Wohnanlage. Fragen Sie deshalb drei Dinge: Gibt es gemeinsame Wände, wem gehört das Grundstück und wem der Pool?",
          "In einer Wohnanlage zahlen Sie Hausgeld für Sicherheitsdienst, Garten und Wege. Bei einem freistehenden Haus kümmern Sie sich um alles selbst und entscheiden auch selbst.",
        ],
      },
      {
        h: "Häuser am Meer",
        p: [
          list(
            c.sea(500) && `${num(c.sea(500))} ${lie(c.sea(500))} höchstens 500 Meter vom Meer entfernt, ${num(c.sea(1000))} höchstens einen Kilometer.`,
            c.st.seaView && `${num(c.st.seaView)} ${has(c.st.seaView)} Meerblick.`,
            "Ein Haus direkt am Strand ist selten und teuer, weil es am Wasser wenig Grundstücke gibt.",
          ),
          "Viele Villen stehen am Hang: Die Aussicht ist besser, aber zum Strand braucht man ein Auto. Prüfen Sie Zufahrt, Stellplatz und Treppen.",
        ],
        links: [["Mit Meerblick", tr("sale/villas/sea-view/")]],
      },
      {
        h: "Günstige Villen und Häuser",
        p: [
          list(
            c.upTo(300_000) && `Bis 300.000\u00a0€ gibt es zurzeit ${optionsN(c.upTo(300_000))}${c.upTo(200_000) ? `, davon ${num(c.upTo(200_000))} bis 200.000\u00a0€` : ""}.`,
            "Am günstigsten sind meist kleine Häuser in Wohnanlagen und Häuser abseits des Meeres.",
          ),
          "Die meisten Häuser im Katalog liegen an der Küste. Wenn Sie ein Dorfhaus oder ein großes Grundstück suchen, schicken Sie uns eine Anfrage, und wir suchen danach.",
        ],
        links: [["Günstige Villen", tr("sale/villas/cheap/")]],
      },
      {
        h: "Ein Grundstück kaufen und bauen",
        p: [
          "Ein Ausländer kann ein unbebautes Grundstück kaufen, muss aber innerhalb von zwei Jahren ein Bauprojekt beim Ministerium einreichen. Sonst muss das Grundstück verkauft werden.",
          "Klären Sie vor dem Kauf, wofür das Grundstück ausgewiesen ist. Auf Ackerland darf man meist kein Haus bauen, und für ein Haus, das dort schon steht, fehlt möglicherweise die Genehmigung.",
        ],
      },
      {
        h: "Was Sie bei einem Haus prüfen sollten",
        p: [
          "Die İskan (Nutzungsgenehmigung) für das Haus und Genehmigungen für Anbauten, Pool und Garage. Die Grenzen des Grundstücks im Grundbuch. Hypotheken, Pfändungen und Schulden. Woher das Wasser kommt und ob es einen Kanalanschluss gibt.",
          "Fragen Sie nach dem Baujahr: Seit 2019 gelten in der Türkei neue Erdbebennormen. Klären Sie auch die Heizung: Die Winter an der Küste sind feucht, und ein freistehendes Haus kühlt schneller aus als eine Wohnung.",
        ],
        links: CHECK_LINKS,
      },
    ],
    faq: (c) => [
      { q: "Was kostet ein Haus in der Türkei?", a: list(`Im AZPO-Katalog von ${price(c.st.min)} bis ${top(c.st.max)}.`, c.middle && `Die Hälfte der Villen und Häuser kostet höchstens ${eur(c.middle)}.`) },
      {
        q: "Wo in der Türkei sind Villen günstiger?",
        a: list(c.low && `Nach dem Quadratmeterpreis ist es zurzeit ${c.low.name}: im Durchschnitt ${eur(c.low.m2!)}.`, cheapest(c) && `Den niedrigsten Preis für ein ganzes Haus gibt es ${cheapest(c)!.in}: ab ${price(cheapest(c)!.from)}.`, c.high && `Am teuersten sind Häuser ${c.high.in} und auf Grundstücken direkt am Meer.`),
      },
      {
        q: "Kann ein Ausländer ein Haus mit Grundstück kaufen?",
        a: "Ja, ein Haus wird zusammen mit dem Grundstück gekauft, auf dem es steht. In Militär- und Sondergebieten ist der Kauf nicht möglich, und ein Ausländer darf in der Türkei insgesamt höchstens 30\u00a0Hektar Land besitzen.",
      },
      {
        q: "Kann man ein Grundstück kaufen und ein Haus bauen?",
        a: "Ja, wenn auf dem Grundstück Wohnhäuser erlaubt sind. Das Projekt muss innerhalb von zwei Jahren nach dem Kauf zur Genehmigung eingereicht werden, sonst muss das Grundstück verkauft werden. Erkundigen Sie sich vor dem Kauf bei der Gemeinde nach Widmung und Bauvorschriften.",
      },
      {
        q: "Gibt es im Katalog Häuser am Strand?",
        a: c.st.firstLine || c.sea(500)
          ? `${c.st.firstLine ? `Direkt am Meer gibt es zurzeit ${optionsN(c.st.firstLine)}` : "Häuser direkt am Meer gibt es zurzeit nicht"}, und ${num(c.sea(500))} ${lie(c.sea(500))} höchstens 500 Meter vom Meer entfernt. In jedem Angebot steht die Entfernung.`
          : "Zurzeit nicht, aber der Katalog ändert sich. Schicken Sie uns eine Anfrage, und wir schreiben Ihnen, sobald ein passendes Haus erscheint.",
      },
      {
        q: "Was kostet der Unterhalt eines Hauses in der Türkei?",
        a: "Sie zahlen Strom, Wasser, Heizung, Garten- und Poolpflege, DASK-Versicherung und Grundsteuer. In einer Wohnanlage deckt das Hausgeld einen Teil davon ab, bei einem freistehenden Haus beauftragen Sie die Leute selbst. Lassen Sie sich vom Verkäufer die Rechnungen des letzten Jahres zeigen.",
      },
      { q: "Bekommt man beim Kauf eines Hauses eine Aufenthaltserlaubnis?", a: RESIDENCE },
    ],
  },

  complexes: {
    h1: "Neubauprojekte in der Türkei",
    tables: ["entry"],
    title: (st) => `Neubau in der Türkei: ${projectsN(st.n)} ab ${price(st.min)} | AZPO`,
    description: (st) => `Neubauprojekte und Wohnanlagen in der Türkei: ${projectsN(st.n)} ab ${price(st.min)}. Städte, Fertigstellung, Ausstattung, Prüfung von Bauträger und Vertrag.`,
    lead: (c) => list(
      `${projectsN(c.st.n)} in der Türkei, Wohnungen ab ${price(c.st.min)}.`,
      c.middle && `In der Hälfte davon beginnen die Preise bei höchstens ${eur(c.middle)}.`,
      "Auf jeder Seite finden Sie Zimmeraufteilung, Fertigstellungstermin und Ausstattung.",
    ),
    about: "Über Neubauprojekte in der Türkei",
    parts: (c) => [
      {
        h: "Was kosten Neubauprojekte?",
        p: [
          list(`Die günstigste Wohnung kostet ${price(c.st.min)}.`, c.middle && `In der Hälfte der Wohnanlagen liegt der Einstiegspreis bei höchstens ${eur(c.middle)}.`),
          "Bei einer Wohnanlage stehen zwei Preise: für die kleinste und für die größte Wohnung. Um zwei Häuser zu vergleichen, nehmen Sie dieselbe Zimmerzahl, Etage und Aussicht.",
        ],
        links: [["Neubauwohnungen", flats("new")], ["Wohnungen vom Bauträger", flats("from-developer")]],
      },
      {
        h: "Wo wird gebaut?",
        p: [
          list(c.areas.length > 0 && `Die meisten Wohnanlagen im Katalog stehen ${where(c)}.`, "In Antalya entstehen viele Neubauten in Aksu neben dem Flughafen, in Alanya entlang der ganzen Küste und in Mersin westlich der Stadt."),
        ],
        links: [["Neubau in Antalya", tr("antalya/sale/complexes/")], ["Neubau in Alanya", tr("alanya/sale/complexes/")], ["Neubau in Istanbul", tr("istanbul/sale/complexes/")]],
      },
      {
        h: "Fertigstellung",
        p: [
          list(
            c.due.length > 0
              ? `Bei ${complexesN(c.due.reduce((s, [, n]) => s + n, 0))} ist die Fertigstellung für dieses Jahr oder später geplant (Jahr und Zahl der Projekte): ${due(c)}. Die übrigen sollten nach Plan schon fertig sein.`
              : "Nach Plan sollten die meisten Wohnanlagen im Katalog schon fertig sein.",
            "Plan und Wirklichkeit stimmen nicht immer überein. Deshalb klären wir vor der Besichtigung, wie weit der Bau ist und ob es eine İskan gibt, die Nutzungsgenehmigung.",
          ),
        ],
      },
      {
        h: "Was die Wohnanlagen bieten",
        p: [
          list(
            c.extras.pool && `${num(c.extras.pool)} von ${num(c.st.n)} haben einen Außenpool.`,
            c.extras.gym && c.extras.sauna && c.extras.kids && `${num(c.extras.gym)} haben einen Fitnessraum, ${num(c.extras.kids)} einen Spielplatz und ${num(c.extras.sauna)} eine Sauna.`,
            c.extras.indoor && `${num(c.extras.indoor)} haben einen Innenpool, der auch im Winter geöffnet ist.`,
          ),
          "Das alles bezahlen die Bewohner über das Hausgeld. Je größer die Anlage und je mehr Leistungen, desto höher das Hausgeld. Wählen Sie also, was Sie wirklich nutzen werden.",
        ],
      },
      {
        h: "So prüft man eine Wohnanlage",
        p: [
          "Sehen Sie sich die Baugenehmigung an, wem das Grundstück gehört und was der Bauträger schon fertiggestellt hat. Besuchen Sie ein fertiges Haus desselben Unternehmens und sprechen Sie mit den Bewohnern. Im Vertrag müssen Fertigstellungstermin, Fläche, Materialien und die Vertragsstrafe bei Verspätung stehen.",
        ],
        links: [["So prüfen wir eine Immobilie", R.service("due-diligence")]],
      },
    ],
    faq: (c) => [
      { q: "Was kostet eine Neubauwohnung in der Türkei?", a: list(`In den Wohnanlagen beginnen die Preise bei ${price(c.st.min)}.`, c.middle && `In der Hälfte davon kostet die günstigste Wohnung höchstens ${eur(c.middle)}.`) },
      {
        q: "Welche Projekte sind noch im Bau?",
        a: c.due.length
          ? `Nach den Terminen in den Angeboten (Jahr und Zahl der Projekte): ${due(c)}. Fragen Sie unseren Experten: Er klärt den Baustand und welche Wohnungen noch frei sind.`
          : "Nach Plan sollten die Wohnanlagen im Katalog schon fertig sein. Wenn Sie eine frühe Bauphase suchen, schicken Sie uns eine Anfrage, und wir suchen Projekte, die noch nicht auf der Website stehen.",
      },
      {
        q: "Gibt es Neubauprojekte am Meer?",
        a: list(c.sea(500) && `Ja. ${complexesN(c.sea(500))} ${lie(c.sea(500))} höchstens 500 Meter vom Meer entfernt, ${num(c.sea(1000))} höchstens einen Kilometer.`, c.st.seaView && `${num(c.st.seaView)} ${has(c.st.seaView)} Meerblick.`, "Die genaue Entfernung steht auf der Seite jeder Wohnanlage."),
      },
      {
        q: "Was ist im Hausgeld enthalten?",
        a: "Meist Reinigung, Sicherheitsdienst, Licht in den Gemeinschaftsbereichen, Aufzug, Pool und Garten. Heizung und Wasser in der eigenen Wohnung zahlt man überwiegend gesondert. Liste und Höhe beschließt die Eigentümerversammlung, in einem neuen Haus anfangs der Bauträger.",
      },
      {
        q: "Ist ein Neubau besser als eine Bestandsimmobilie?",
        a: "Sie bekommen neue Leitungen, Aufzüge und Dämmung, moderne Erdbebennormen, eine Anlage und manchmal Ratenzahlung. Die Nachteile: Ringsum kann noch gebaut werden, Möbel gibt es meist nicht, und die Fertigstellung kann sich verzögern.",
      },
      { q: "Ist die Staatsbürgerschaft mit einem Neubau möglich?", a: "Ja, wenn die Immobilien zusammen mindestens 400.000\u00a0$ kosten und Sie sie drei Jahre nicht verkaufen. Ist das Haus noch nicht fertig, muss der ganze Betrag auf einmal über einen notariellen Kaufvorvertrag bezahlt werden. Die Bedingungen werden vor der Anzahlung geprüft." },
    ],
  },

  new: {
    tables: ["layouts"],
    title: (st) => `Neubauwohnung in der Türkei kaufen: ${optionsN(st.n)}`,
    description: (st) => `Neubauwohnung in der Türkei kaufen: ${optionsN(st.n)} ab ${price(st.min)}. Preise für 1+1, 2+1 und 3+1 im Neubau, Ausstattung, Übergabe und Prüfung der Unterlagen.`,
    lead: (c) => list(`${optionsN(c.st.n)} in neuen Häusern in der Türkei ab ${price(c.st.min)}.`, typical(c), "Das sind fertige Wohnungen und Wohnungen in Anlagen von Bauträgern."),
    about: "Über Neubauwohnungen",
    parts: (c) => {
      const pair = c.layouts[0] && c.resale.find((r) => r.layout === c.layouts[0].layout);
      return [
        {
          h: "Neubau oder Bestand: der Preisunterschied",
          p: [
            list(
              typical(c),
              pair && `Zum Vergleich: Eine typische Bestandswohnung ${layoutDe(pair.layout)} kostet etwa ${eur(pair.median)}.`,
              "Das ist nur ein grober Vergleich: Neue Häuser liegen oft weiter vom Zentrum, und ihre Wohnungen können kleiner sein.",
            ),
          ],
          links: [["Bestandswohnungen", flats("resale")], ["Alle Wohnungen", flats()]],
        },
        {
          h: "Was zu einer neuen Wohnung gehört",
          p: ["Meist wird sie mit fertigem Ausbau übergeben: Fliesen oder Laminat, Türen, Küchenmöbel und Sanitäranlagen. Möbel, Vorhänge und Geräte sind oft nicht enthalten. Im Vertrag sollte eine genaue Liste mit Marken und Materialien stehen."],
        },
        {
          h: "So nehmen Sie eine neue Wohnung ab",
          p: [
            "Prüfen Sie Fenster und Türen, Wasserdruck und Abflüsse, Steckdosen, Abluft und das Gefälle des Bodens in Bad und Balkon. Nach einem Regen sieht man, ob Dach oder Fenster undicht sind. Schreiben Sie Ihre Anmerkungen in das Übergabeprotokoll, bevor Sie es unterschreiben.",
            "Fragen Sie nach der İskan. Ohne diese Nutzungsgenehmigung ist es schwieriger, Wasser und Strom auf Ihren Namen anzumelden, eine Aufenthaltserlaubnis zu beantragen und die Wohnung später zu verkaufen.",
          ],
          links: [["So prüfen wir eine Immobilie", R.service("due-diligence")], ["Hilfe nach dem Kauf", R.service("after-sales")]],
        },
        {
          h: "Wer verkauft",
          p: ["Eine Wohnung in einem neuen Haus verkauft der Bauträger oder der erste Eigentümer. Der Bauträger bietet manchmal Ratenzahlung und eine Auswahl an Etagen. Beim Eigentümer lässt sich über den Preis reden, und die Wohnung ist oft schon fertig."],
          links: [["Wohnungen vom Bauträger", flats("from-developer")], ["Alle Neubauprojekte", tr("sale/complexes/")]],
        },
      ];
    },
    faq: (c) => [
      { q: "Was kostet eine neue Wohnung in der Türkei?", a: list(`Im Katalog ab ${price(c.st.min)}.`, typical(c), meter(c)) },
      {
        q: "Werden neue Wohnungen möbliert verkauft?",
        a: list("Meist nicht: Ein neues Haus hat fertige Wände und Böden, Küche und Bad, Möbel kauft man selbst.", c.furnished && `Im Katalog gibt es aber auch möblierte Angebote, zurzeit ${num(c.furnished)}.`, "Bei Möbeln und Renovierung helfen wir nach dem Kauf."),
      },
      {
        q: "Wann kann ich einziehen?",
        a: "In ein fertiges Haus gleich nach dem Kauf, sobald Wasser und Strom auf Ihren Namen angemeldet sind. Ist das Haus noch im Bau, nach der Fertigstellung und der Nutzungsgenehmigung. Der Termin steht im Angebot und im Vertrag.",
      },
      {
        q: "Was ist eine İskan?",
        a: "Die İskan ist die Nutzungsgenehmigung. Die Gemeinde erteilt sie, nachdem sie geprüft hat, dass das Haus dem genehmigten Projekt entspricht. Neue Häuser erhalten sie manchmal erst einige Monate nach Bauende, fragen Sie deshalb nach dem Stand der Unterlagen.",
      },
      {
        q: "Kann ich eine neue Wohnung sofort vermieten?",
        a: "Die langfristige Vermietung ist möglich, sobald die Wohnung fertig und eingerichtet ist. Für die Vermietung an Feriengäste bis zu 100 Tagen braucht man eine Genehmigung, und ihre Bedingungen hängen vom Haus ab, auch von der Zustimmung der Nachbarn. Wenn Sie zum Vermieten kaufen, klären Sie das vor dem Kauf.",
      },
      {
        q: "Wie erfahre ich, ob nebenan gebaut wird?",
        a: "Sehen Sie sich die Nachbargrundstücke auf der Karte an und fragen Sie bei der Gemeinde, was dort gebaut werden darf. Der Meerblick bleibt nur dann sicher, wenn vor dem Haus eine Straße, ein Park oder ein Grundstück mit Höhenbegrenzung liegt.",
      },
    ],
  },

  developer: {
    h1: "Wohnungen vom Bauträger in der Türkei",
    tables: ["entry"],
    title: (st) => `Wohnung vom Bauträger in der Türkei: ${optionsN(st.n)}`,
    description: (st) => `Wohnung in der Türkei direkt vom Bauträger kaufen: ${optionsN(st.n)} ab ${price(st.min)}. Im Bau und fertig, Ratenzahlung, Prüfung des Bauträgers, Rechte des Käufers.`,
    lead: (c) => list(`${optionsN(c.st.n)} von Bauträgern in der Türkei, Preise ab ${price(c.st.min)}.`, "Es gibt fertige Häuser und Häuser im Bau.", "Bauträger und Vertrag prüfen wir vor der Anzahlung."),
    about: "Über den Kauf beim Bauträger",
    parts: (c) => [
      {
        h: "Warum beim Bauträger kaufen?",
        p: [
          "Sie können Etage und Aussicht wählen, solange noch Wohnungen frei sind, und oft in Raten bis zur Fertigstellung zahlen. In einer frühen Bauphase ist der Preis meist niedriger als nach der Fertigstellung.",
          "Dafür warten Sie und gehen ein Risiko ein. Das Haus kann später fertig werden, und die fertige Wohnung sehen Sie erst am Ende.",
        ],
        links: [["Neubauwohnungen", flats("new")], ["Neubauprojekte", tr("sale/complexes/")]],
      },
      {
        h: "Wie das Gesetz Käufer im Bau schützt",
        p: ["Wird eine Wohnung verkauft, bevor das Haus fertig ist, gilt das türkische Verbraucherschutzgesetz. Die wichtigsten Punkte:"],
        list: [
          ["Zuerst die Genehmigung, dann der Verkauf", "Der Bauträger darf keinen Vertrag schließen, bevor die Baugenehmigung vorliegt."],
          ["Notar oder Grundbuchamt", "Ein Papier, das nur im Verkaufsbüro unterschrieben wurde, ist nicht gültig. Nötig ist ein notarieller Kaufvorvertrag oder ein Eintrag im Grundbuch."],
          ["14 Tage Bedenkzeit", "In dieser Zeit können Sie ohne Grund und ohne Vertragsstrafe zurücktreten, wenn Sie den Verkäufer über einen Notar informieren."],
          ["Rücktritt bis zu 24 Monate", "Auch später können Sie vom Vertrag zurücktreten, der Bauträger behält dann aber 2\u00a0% bis 8\u00a0% des Preises sowie Steuern und Gebühren ein."],
          ["Höchstens 48 Monate", "Das ist die längste zulässige Zeit vom Vertrag bis zur Übergabe."],
          ["Garantie bei großen Projekten", "Bei Projekten ab 30 Wohnungen muss der Bauträger die Fertigstellung versichern oder eine andere Garantie geben, zum Beispiel eine Bankgarantie."],
        ],
      },
      {
        h: "So prüft man einen Bauträger",
        p: [
          "Lassen Sie sich die Baugenehmigung (Yapı Ruhsatı) und die Tapu für das Grundstück zeigen. Vergewissern Sie sich, dass im Vertrag dasselbe Unternehmen steht wie in den Unterlagen. Klären Sie, welche Häuser es schon gebaut hat und ob sie pünktlich fertig wurden, und besuchen Sie eines davon.",
          "Prüfen Sie, ob das Grundstück an eine Bank verpfändet ist. Überweisen Sie Geld nur auf das Konto des Unternehmens aus dem Vertrag, nie auf eine private Karte.",
        ],
        links: [["So prüfen wir eine Immobilie", R.service("due-diligence")]],
      },
      {
        h: "Ratenzahlung",
        p: ["Üblich ist eine Anzahlung und danach gleiche Raten bis zur Fertigstellung. Höhe und Laufzeit legt jeder Bauträger selbst fest. Fragen Sie, ob der Preis bei Ratenzahlung steigt, in welcher Währung Sie zahlen und was bei einer verspäteten Rate passiert."],
      },
      {
        h: "Wann kauft man am besten?",
        p: [
          "Beim Fundament ist es günstiger, aber Sie warten länger und tragen mehr Risiko. Steht der Rohbau, sieht man, dass die Arbeit vorangeht. In einem fertigen Haus zahlen Sie mehr, sehen dafür aber die Wohnung und die Nutzungsgenehmigung.",
          c.due.length ? `Nach den Angeboten im Katalog ist die Fertigstellung für dieses Jahr oder später geplant bei (Jahr und Zahl der Projekte): ${due(c)}. Die übrigen Häuser sollten nach Plan schon fertig sein.` : "",
        ],
      },
    ],
    faq: (c) => [
      { q: "Was kostet eine Wohnung vom Bauträger in der Türkei?", a: list(`Im Katalog ab ${price(c.st.min)}.`, c.middle && `Bei der Hälfte der Angebote liegt der Einstiegspreis bei höchstens ${eur(c.middle)}.`, "Das ist der Preis der kleinsten Wohnung in der Anlage, größere kosten mehr.") },
      {
        q: "Ist es sicher, in der Türkei eine Wohnung im Bau zu kaufen?",
        a: "Sicherer ist es, wenn die Unterlagen stimmen: Baugenehmigung, Grundstück ohne Pfändung, notarieller Vertrag und Fertigstellungsgarantie. Besuchen Sie fertige Häuser desselben Bauträgers. Vorsicht, wenn der Preis weit unter dem der Nachbarn liegt, wenn Sie vor dem Vertrag zahlen sollen oder wenn der Verkäufer nicht zum Notar gehen will.",
      },
      {
        q: "Was ist, wenn das Haus nicht rechtzeitig fertig wird?",
        a: "Nach dem Gesetz muss die Wohnung spätestens 48 Monate nach dem Vertrag übergeben werden, auch wenn im Vertrag etwas anderes steht. Hält der Bauträger die Frist nicht ein, können Sie ohne Abzüge vom Vertrag zurücktreten. Vereinbaren Sie im Vertrag eine Vertragsstrafe für jeden Monat Verspätung.",
      },
      {
        q: "Zahlt man beim Kauf vom Bauträger Mehrwertsteuer?",
        a: "Auf neue Wohnungen fällt Mehrwertsteuer an, fragen Sie deshalb gleich, ob sie im Preis enthalten ist. Ein Ausländer, der nicht dauerhaft in der Türkei lebt, kann befreit sein, wenn der Bauträger die Wohnung verkauft und sie noch keinen Eigentümer hatte. Das Geld muss in Devisen aus dem Ausland kommen, und die Wohnung darf drei Jahre nicht verkauft werden. Ob das auf Ihren Fall zutrifft, wird vor dem Vertrag geprüft.",
      },
      {
        q: "Kann man eine Wohnung im Bau per Vollmacht kaufen?",
        a: "Ja. Ihr Vertreter kann den Kaufvorvertrag und den Kauf beim Grundbuchamt mit einer notariellen Vollmacht unterschreiben. Vorher zeigen wir Ihnen die Baustelle und fertige Häuser des Bauträgers per Videoanruf.",
      },
      {
        q: "Eignet sich eine Wohnung im Bau für die Aufenthaltserlaubnis?",
        a: "Den Antrag können Sie stellen, wenn die Wohnung fertig ist und Sie die Tapu haben. Der Preis in der Tapu muss mindestens 200.000\u00a0$ betragen, und die Adresse darf nicht in einem gesperrten Viertel liegen.",
      },
    ],
  },
};

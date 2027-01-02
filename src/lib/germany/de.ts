import { GER_PLACES } from ".";
import { R } from "../routes";

/** What the catalogue and today's rates add to the texts. */
export interface GerCtx {
  /** Typical prices in Alanya, "120.000 €", or "" while the catalogue has too few offers. */
  one: string;
  two: string;
  /** $200,000 and $400,000 in euros. */
  permit: string;
  citizen: string;
  /** Monthly fee of a home in a complex with a pool, "27–91 €". */
  aidat: string;
  /** Inheritance tax allowance in euros. */
  heirFree: string;
  /** Top of the cards at the end of the page. */
  top: string;
}
type Pair = [string, string];
type Three = [string, string, string];
type Link = { t: string; href: string };
const link = (t: string, href: string): Link => ({ t, href });

export const deText = (c: GerCtx) => ({
  title: "Wohnung in der Türkei kaufen als Deutscher: Preise 2027",
  h1: "Immobilien in der Türkei für Käufer aus Deutschland",
  description: "Immobilien in der Türkei aus Deutschland kaufen: Preise in Alanya und Antalya, Nebenkosten, Überweisung, Aufenthalt, Steuern, Rente, Erbe und Direktflüge.",
  crumb: "Käufer aus Deutschland",
  hello: "Herzlich willkommen!",
  sign: ["Alanya", "Provinz Antalya"] as Pair,
  lead: "Als Deutscher kaufen Sie eine Wohnung in der Türkei nach den allgemeinen Regeln für Ausländer, und eine Anreise ist dafür nicht nötig. Hier finden Sie Preise in Euro, den Ablauf des Kaufs, die Steuern in beiden Ländern, Rente, Erbrecht und Direktflüge.",
  call: "Rückruf bestellen",
  pick: "Wohnung finden",
  facts: [
    ...(c.one ? [[c.one, "üblicher Preis einer 2-Zimmer-Wohnung (1+1) in Alanya"] as Pair] : []),
    ["90 Tage", "ohne Visum innerhalb von 180 Tagen"],
    ["ab 200.000 $", `Wohnung, mit der es eine Aufenthaltserlaubnis gibt, ≈ ${c.permit}`],
    ["17 Flughäfen", "mit Direktflügen nach Antalya, auch im Winter"],
  ] as Pair[],
  checked: (day: string) => `Regeln und Beträge geprüft am ${day}`,
  jumps: { prices: "Preise", compare: "Vergleich", buy: "Ablauf", where: "Wo Deutsche kaufen", money: "Überweisung", stay: "Aufenthalt", pension: "Rente", taxes: "Steuern", heirs: "Erbe", papers: "Unterlagen", sun: "Klima", flights: "Flüge", faq: "Fragen", lead: "Beratung" },
  map: {
    alt: "Direktflüge aus Deutschland nach Antalya, im Sommer auch nach Gazipaşa",
    winter: "das ganze Jahr", summer: "nur in der Saison",
    drive: ["40 Min.", "2 Std."] as Pair,
    cars: (a: number, b: number) => [`Ab Gazipaşa ${a}\u00a0€`, `Ab Antalya ${b}\u00a0€`],
    meet: "Wir holen Sie am Flughafen ab",
    order: "Transfer bestellen",
  },

  prices: {
    h: "Was kostet eine Wohnung in der Türkei?",
    lead: "Übliche Preise fertiger Immobilien aus den Angeboten von AZPO: Die Hälfte ist günstiger, die Hälfte teurer. In der Türkei zählt man Schlafzimmer und Wohnzimmer getrennt, 2+1 entspricht also drei deutschen Zimmern.",
    rows: [["2 Zimmer", "1+1: Schlafzimmer, Wohnzimmer mit Küche"], ["3 Zimmer", "2+1: zwei Schlafzimmer und Wohnzimmer"], ["4 Zimmer", "3+1: drei Schlafzimmer und Wohnzimmer"], ["Haus, Villa", "eigenes Haus, oft mit Grundstück"]] as Pair[],
    budget: "Was bekommen Sie für Ihr Budget?",
  },
  compare: {
    h: (sum: string) => `So viel Wohnfläche gibt es für ${sum}`,
    lead: "Ein Kästchen steht für einen Quadratmeter.",
    per: "pro m²",
    note: "Deutschland: Angebotspreise von immowelt, September 2026, für eine 3-Zimmer-Wohnung mit 75 m² aus den 1990er-Jahren. Türkei: Durchschnitt der fertigen Wohnungen bei AZPO. Lage und Ausstattung sind verschieden, der Vergleich zeigt nur die Größenordnung.",
  },

  buy: {
    h: "Wohnungskauf in Deutschland und in der Türkei",
    lead: "Der größte Unterschied: In der Türkei beurkundet kein Notar den Kauf. Sie gehen direkt zum Grundbuchamt und sind noch am selben Tag Eigentümer.",
    sides: ["Deutschland", "Türkei"] as Pair,
    rows: [
      ["Wer den Kauf gültig macht", "Notar", "Grundbuchamt (Tapu Müdürlüğü)"],
      ["Eigentümer sind Sie", "meist nach 4–6 Wochen, manchmal nach Monaten", "am Tag des Termins"],
      ["Steuer beim Kauf", "3,5–6,5 % Grunderwerbsteuer", "4 % Tapu-Gebühr"],
      ["Nebenkosten ohne Makler", "etwa 5–8,5 %", "etwa 4,5–8 %"],
      ["Wer Belastungen prüft", "der Notar", "niemand von Amts wegen, das übernehmen wir"],
    ] as Three[],
    note: "Den letzten Punkt sollten Sie ernst nehmen: Vor der Anzahlung prüfen wir, wem die Immobilie gehört und ob sie mit Schulden belastet ist. Verlassen Sie sich nicht auf das Wort des Verkäufers.",
    more: [link("Der Kauf Schritt für Schritt", R.guide), link("Nebenkosten berechnen", `${R.guidePage("costs")}#calc`)],
  },

  where: {
    h: "Wo Deutsche in der Türkei kaufen",
    lead: "Von Januar bis November 2026 haben Deutsche in der Türkei 1.128 Häuser und Wohnungen gekauft, mehr als die Hälfte davon in der Provinz Antalya, zu der auch Alanya gehört.",
    years: "Käufe pro Jahr",
    part: "2026 ohne Dezember",
    places: [["Provinz Antalya", GER_PLACES.antalya], ["Istanbul", GER_PLACES.istanbul], ["Übrige Provinzen", GER_PLACES.other]] as [string, number][],
    note: "Die meisten Käufe gab es 2022. Seitdem ist der Markt ruhiger, und für Auswahl und Verhandlung bleibt mehr Zeit. Antalya ist seit 1997 Partnerstadt von Nürnberg.",
  },

  words: {
    h: "Wörter, die Sie schon kennen",
    lead: "Deutsch und Türkisch haben Wörter voneinander übernommen. Einige davon werden Sie in Alanya wiedererkennen.",
    origin: { tr: "aus dem Türkischen", de: "aus dem Deutschen" },
  },

  money: {
    h: "So kommt das Geld aus Deutschland in die Türkei",
    lead: "Jede deutsche Bank mit Auslandsüberweisung ist dafür geeignet. Wichtig ist, dass das Geld von Ihrem eigenen Konto kommt und zum Kaufvertrag passt.",
    steps: [
      ["Kaufvertrag", "Wir suchen die Wohnung mit Ihnen aus, prüfen die Unterlagen und bereiten den Vertrag vor. Bei großen Beträgen fragt Ihre Bank danach."],
      ["Konto in der Türkei", "Wir beantragen Ihre türkische Steuernummer und helfen bei der Kontoeröffnung. Halten Sie Ihre deutsche Steuer-ID bereit."],
      ["Limit erhöhen", "Die meisten Banken begrenzen Online-Überweisungen. Klären Sie Limit und Gebühren vorher mit Ihrer Bank."],
      ["Überweisung per SWIFT", "Die Türkei gehört nicht zu SEPA, deshalb ist es eine Auslandsüberweisung. Überweisen Sie in Euro, nicht in Lira."],
      ["Bescheinigung der Bank", "Die türkische Bank tauscht die Euro in Lira und stellt die Devisenankaufsbescheinigung (DAB) aus. Ohne sie trägt das Grundbuchamt Sie nicht ein."],
    ] as Pair[],
    finish: ["Zahlung und Tapu", "Der Verkäufer bekommt das Geld über die Bank, Sie bekommen die Tapu (Eigentumsurkunde)."] as Pair,
    awv: {
      h: "Meldung an die Bundesbank",
      no: ["bis 50.000 €", "Keine Meldung", "Auch Überweisungen auf Ihr eigenes Konto in der Türkei melden Sie nicht, egal wie hoch sie sind."] as Three,
      yes: ["über 50.000 €", "Kurzer Anruf genügt", "Die Zahlung an den Verkäufer melden Sie, auch wenn sie von Ihrem türkischen Konto kommt: am besten gleich, spätestens Anfang des nächsten Monats. Die Daten braucht die Bundesbank für ihre Statistik."] as Three,
      hours: "Mo–Fr 9–15 Uhr",
    },
    warn: ["Zahlen Sie nicht bar, nicht in Kryptowährung und nicht über fremde Konten.", "So eine Zahlung können Sie nicht nachweisen: Die Bank stellt keine Bescheinigung aus, und der Betrag zählt nicht für Aufenthaltserlaubnis und Staatsbürgerschaft. Bargeld ab 10.000 € müssen Sie außerdem beim Zoll anmelden, wenn Sie die EU verlassen."] as Pair,
    ask: ["Fragen zur Überweisung?", "Wir erklären, wie Sie die Wohnung von Ihrer Bank aus bezahlen und welche Unterlagen Sie brauchen."] as Pair,
  },

  stay: {
    h: "Wie lange dürfen Deutsche in der Türkei bleiben?",
    free: ["Ohne Visum", "90 Tage", "innerhalb von 180 Tagen. Reisepass oder Personalausweis genügt. Eine eigene Wohnung verlängert diese Zeit nicht."] as Three,
    permit: ["Mit Wohnung ab 200.000 $", "bis zu 2 Jahre", `Aufenthaltserlaubnis, danach Verlängerung, solange die Wohnung Ihnen gehört. Es zählt der Preis in der Tapu, derzeit ≈ ${c.permit}. Die Gebühr lag 2026 für Deutsche bei etwa 80 $ für ein Jahr.`] as Three,
    permitMore: link("Bedingungen der Aufenthaltserlaubnis", R.service("residence-permit")),
    citizen: ["Mit Immobilie ab 400.000 $", "türkischer Pass", `≈ ${c.citizen}. Drei Jahre lang dürfen Sie nicht verkaufen. Die deutsche Staatsangehörigkeit behalten Sie.`] as Three,
    citizenMore: link("Bedingungen der Staatsbürgerschaft", R.service("citizenship")),
    both: {
      h: "Deutscher und türkischer Pass zugleich",
      passes: ["deutscher Pass", "türkischer Pass"] as Pair,
      ok: "Beide Länder erlauben das",
      p: "Seit dem 27. Juni 2024 verlieren Deutsche ihre Staatsangehörigkeit nicht mehr, wenn sie eine andere annehmen. Eine Beibehaltungsgenehmigung brauchen Sie nicht. Bedenken Sie aber: Innerhalb der Türkei gelten Sie dann nur als türkischer Staatsbürger, und das deutsche Konsulat kann Ihnen dort kaum helfen.",
      blue: ["Sie haben eine Mavi Kart?", "Dann kaufen Sie wie türkische Staatsbürger. Die Beschränkungen für Ausländer gelten für Sie nicht."] as Pair,
    },
    ask: ["Aufenthaltserlaubnis oder türkischer Pass?", "Wir sagen Ihnen, welche Wohnung dafür geeignet ist und womit Sie anfangen."] as Pair,
  },

  pension: {
    h: "Rente und Krankenversicherung in der Türkei",
    lead: "Viele Käufer aus Deutschland planen den Ruhestand am Meer. Deutschland und die Türkei haben dafür ein Abkommen über soziale Sicherheit.",
    cards: [
      ["Deutsche Rente", "kommt auch in die Türkei", "Die Altersrente wird in der Regel in voller Höhe gezahlt. Bei einer Erwerbsminderungsrente fragen Sie vor dem Umzug die Deutsche Rentenversicherung."],
      ["Gesetzliche Krankenkasse", "bleibt zuständig", "Wer eine deutsche und keine türkische Rente bezieht, bleibt versichert. Mit dem Formular T/A 20 melden Sie sich bei der türkischen SGK an, für den Urlaub gilt T/A 11."],
      ["Pflegeversicherung", "zahlt dort nicht", "Leistungen bei Pflegebedürftigkeit gibt es in der Türkei nicht. Privat Versicherte klären den Schutz im Ausland mit ihrer Versicherung."],
    ] as Three[],
    tax: "Wenn Sie ganz in die Türkei ziehen, darf Deutschland Ihre gesetzliche Rente nur noch begrenzt besteuern: höchstens 10 % auf den Teil über 10.000 € im Jahr.",
  },

  taxes: {
    h: "Steuern: was Sie in der Türkei zahlen und was in Deutschland",
    lead: "Zwischen beiden Ländern gilt ein Doppelbesteuerungsabkommen. Miete und Verkaufsgewinn besteuert die Türkei, in Deutschland bleiben sie steuerfrei, können aber den Steuersatz für Ihr übriges Einkommen erhöhen.",
    tr: ["In der Türkei", [
      ["Beim Kauf", "4 %", "Tapu-Gebühr, einmalig vom Kaufpreis"],
      ["Jedes Jahr", "0,2 %", "Grundsteuer in Antalya, Alanya und Mersin, berechnet vom Katasterwert"],
      ["Bei Vermietung", "ab 15 %", "auf die Einnahmen über dem Freibetrag: 58.000 ₺ für 2026, 74.000 ₺ für 2027"],
      ["Beim Verkauf", "0 %", "nach 5 Jahren, vorher zahlen Sie Steuern auf den Gewinn"],
    ]] as [string, Three[]],
    trMore: link("Steuern in der Türkei im Einzelnen", R.guidePage("taxes")),
    de: ["In Deutschland", [
      ["Jedes Jahr", "0 €", "Grundsteuer für eine Wohnung in der Türkei gibt es in Deutschland nicht"],
      ["Bei Vermietung", "Anlage AUS", "die Miete geben Sie in der Steuererklärung an, sie erhöht nur den Steuersatz"],
      ["Beim Verkauf", "steuerfrei", "liegt zwischen Kauf und Verkauf weniger als 10 Jahre, kann auch der Gewinn den Steuersatz erhöhen"],
      ["Zinsen", "Anlage KAP", "Zinsen vom türkischen Konto versteuern Sie hier, türkische Steuer wird bis 10 % angerechnet"],
    ]] as [string, Three[]],
    deMore: "Die Türkei meldet Kontostände und Zinsen automatisch an das deutsche Finanzamt.",
    note: "Das gilt, wenn Sie in Deutschland steuerlich ansässig sind. Besprechen Sie Ihren Fall mit einem Steuerberater: Wir sind Immobilienmakler und beraten nicht zu deutschem Steuerrecht.",
    ask: ["Unsicher bei den Steuern?", "Wir erklären, was nach dem Kauf in der Türkei wann zu zahlen ist."] as Pair,
  },

  heirs: {
    h: "Was im Erbfall gilt",
    lead: "Für eine Immobilie in der Türkei gilt türkisches Erbrecht, auch wenn der Eigentümer Deutscher war.",
    who: ["Ehepartner 1/4", "Kinder zusammen 3/4"] as Pair,
    title: "Ohne Testament, wenn es Kinder gibt",
    rows: [
      ["Berliner Testament", "Das türkische Recht kennt es nicht. Lassen Sie Ihr Testament für die Wohnung in der Türkei prüfen."],
      ["Beide in die Tapu", "Kaufen Ehepartner gemeinsam, geht nur der Anteil des Verstorbenen in die Erbschaft."],
      ["Steuer in der Türkei", `1 bis 10 %. Frei bleiben 2027 für jedes Kind und den Ehepartner 3.716.191 ₺ (≈ ${c.heirFree}).`],
      ["Steuer in Deutschland", "Ein Abkommen zur Erbschaftsteuer gibt es nicht. Türkische Steuer wird auf Antrag angerechnet (§ 21 ErbStG)."],
    ] as Pair[],
  },

  papers: {
    h: "Welche Unterlagen Sie aus Deutschland mitbringen",
    lead: "Für den Kauf selbst brauchen Sie nur den Reisepass und die Steuer-ID. Alles Weitere hängt davon ab, ob Sie anreisen und ob die Familie eine Aufenthaltserlaubnis beantragt.",
    items: [
      ["Reisepass", "Die Übersetzung ins Türkische machen wir vor Ort."],
      ["Steuer-ID", "Danach fragt die türkische Bank bei der Kontoeröffnung."],
      ["Herkunft des Geldes", "Kontoauszug, Vertrag über den Verkauf einer Immobilie oder Schenkungsvertrag. Jede der Banken kann danach fragen."],
      ["Vollmacht", "Wenn Sie nicht anreisen: vom türkischen Generalkonsulat oder von einem deutschen Notar mit Apostille."],
      ["Heirats- und Geburtsurkunde", "Für Familie und Kinder. Die internationale Fassung vom Standesamt gilt in der Türkei ohne Apostille."],
      ["Führungszeugnis", "Nur für die türkische Staatsbürgerschaft, mit Apostille. Für den Kauf brauchen Sie es nicht."],
    ] as Pair[],
    consulates: "Türkische Generalkonsulate gibt es in Berlin, Düsseldorf, Essen, Frankfurt, Hamburg, Hannover, Karlsruhe, Kassel, Köln, Mainz, München, Münster, Nürnberg und Stuttgart.",
  },

  sun: {
    h: "Klima: Sonne, wenn in Deutschland Winter ist",
    lead: "Von Dezember bis Februar scheint die Sonne in Antalya 459 Stunden, in Deutschland im Durchschnitt 170.",
    exit: ["Antalya", "3 Std. 40 Min.", "Winter"] as Three,
    chart: "Sonnenstunden am Tag in Antalya",
    jan: "Durchschnitt im Januar",
    winter: "Sonne, Dezember bis Februar",
    places: ["Antalya", "Deutschland"] as Pair,
  },

  flights: {
    h: "Direktflüge aus Deutschland nach Antalya und Gazipaşa",
    lead: "Der Flug dauert etwa 3,5 bis 4 Stunden. Der Flugplan ändert sich jede Saison, prüfen Sie ihn vor der Buchung.",
    board: ["Abflug", "nach Antalya", "Flüge pro Woche"] as Three,
    boardNote: "Dezember 2026, gerundet. Im Sommer wird öfter geflogen, dann kommen Dortmund, Weeze, Memmingen, Friedrichshafen und Karlsruhe dazu.",
    more: "Alle 17 Städte zeigen",
    toAlanya: "bis Alanya",
    car: (n: number) => `AZPO-Transfer ${n}\u00a0€ pro Auto`,
    airports: [
      ["Flughafen Gazipaşa", "der nächste zu Alanya", "Aus Köln/Bonn, Düsseldorf und Nürnberg fliegt Corendon in der Saison. Im Winter gibt es keine Direktflüge aus Deutschland."],
      ["Flughafen Antalya", "der größte an der Küste", "Direktflüge aus 17 deutschen Städten das ganze Jahr. Von Hamburg sind es 3 Std. 40 Min., von München etwa 3 Std. 20 Min."],
    ] as Three[],
    end: "An beiden Flughäfen holt Sie ein Fahrer von AZPO ab, im Auto ist Platz für 6 Personen.",
    links: [link("Transfer bestellen", R.transfer), link("Besichtigungsreise", R.service("viewing-tour"))],
  },

  homes: { h: `Wohnungen bis ${c.top}`, lead: "Fertige Wohnungen aus den Angeboten von AZPO, möglichst nah am Meer.", all: `Alle Wohnungen bis ${c.top}` },

  faqTitle: "Häufige Fragen von Käufern aus Deutschland",
  faq: [
    { q: "Können Deutsche in der Türkei eine Immobilie kaufen?", a: "Ja. Deutsche kaufen Wohnungen und Häuser nach den allgemeinen Regeln für Ausländer. Ausgeschlossen sind Militär- und Sicherheitszonen, und in einem Bezirk darf höchstens ein Zehntel der Fläche Ausländern gehören. Deshalb prüfen wir die Adresse vor der Anzahlung. Für den Kauf brauchen Sie einen Reisepass, eine türkische Steuernummer und die Devisenankaufsbescheinigung der Bank." },
    { q: "Muss ich für den Kauf in die Türkei reisen?", a: "Nein. Wir zeigen Ihnen die Wohnung per Video, prüfen die Unterlagen in der Türkei, und beim Grundbuchamt unterschreibt ein Bevollmächtigter. Die Vollmacht bekommen Sie beim türkischen Generalkonsulat oder bei einem deutschen Notar mit Apostille." },
    { q: "Was kostet eine Wohnung in Alanya?", a: `${c.one ? `Eine 2-Zimmer-Wohnung (1+1) kostet in Alanya üblicherweise etwa ${c.one}. ` : ""}${c.two ? `Für drei Zimmer (2+1) sind es etwa ${c.two}. ` : ""}Rechnen Sie zusätzlich mit 4,5–8 % Nebenkosten: Tapu-Gebühr, Bescheinigung der Bank, Dolmetscher und Versicherung.` },
    { q: "Wie hoch sind die laufenden Kosten?", a: `Das Hausgeld (Aidat) liegt in Alanya in einer Anlage mit Pool meist bei ${c.aidat} im Monat. Dazu kommen Strom und Wasser, die Pflichtversicherung gegen Erdbeben (DASK) und einmal im Jahr die Grundsteuer, 0,2 % vom Katasterwert.` },
    { q: "Bekomme ich mit der Wohnung eine Aufenthaltserlaubnis?", a: `Ja, wenn der Preis in der Tapu mindestens 200.000 $ beträgt (≈ ${c.permit}), Sie selbst in der Wohnung leben und das Viertel für neue Anmeldungen offen ist. Vermieten dürfen Sie die Wohnung dann nicht. Die Karte gilt meist bis zu 2 Jahre und wird verlängert, solange die Wohnung Ihnen gehört. Den Antrag stellen Sie vor Ort, bevor die 90 visumfreien Tage ablaufen.` },
    { q: "Verliere ich den deutschen Pass, wenn ich Türke werde?", a: "Nein. Seit dem 27. Juni 2024 behalten Deutsche ihre Staatsangehörigkeit, wenn sie eine andere annehmen. Auch die Türkei erlaubt mehrere Staatsbürgerschaften." },
    { q: "Muss ich den Kauf in Deutschland melden?", a: "Eine Zahlung über 50.000 € an den Verkäufer melden Sie der Bundesbank, dafür genügt ein Anruf. In der Steuererklärung geben Sie später Mieteinnahmen und Zinsen aus der Türkei an. Der Kauf selbst löst in Deutschland keine Steuer aus." },
    { q: "In welcher Sprache läuft der Kauf ab?", a: "In unseren Büros sprechen wir Englisch, Türkisch und Russisch. Beim Grundbuchamt übersetzt ein vereidigter Dolmetscher, das ist Pflicht, wenn der Käufer kein Türkisch spricht." },
    { q: "Kann ich in Raten zahlen oder einen Kredit aufnehmen?", a: "Ratenzahlung ohne Bank bieten Bauträger bei Neubauprojekten an: eine Anzahlung und Raten bis zur Fertigstellung. Immobilienkredite türkischer Banken gibt es auch für Ausländer, aber die Zinsen in Lira sind hoch, deshalb nutzt sie kaum jemand." },
    { q: "Wie komme ich aus Deutschland nach Alanya?", a: "Meist über Antalya: Direktflüge gibt es das ganze Jahr aus 17 deutschen Städten, die Fahrt nach Alanya dauert etwa 2 Stunden. Näher liegt der Flughafen Gazipaşa, 40 Minuten von Alanya. Dorthin fliegt man aus Köln/Bonn, Düsseldorf und Nürnberg nur in der Saison." },
    { q: "Hat AZPO ein Büro in Deutschland?", a: "Nein. Unsere Büros sind in Alanya und Antalya, in der Nähe der Immobilien. Mit Käufern aus Deutschland arbeiten wir online: Gespräch, Besichtigung per Video, Unterlagen und Kauf mit Vollmacht. Wenn Sie anreisen, holen wir Sie am Flughafen ab." },
  ],
  faqAsk: ["Ihre Frage ist nicht dabei?", "Bestellen Sie einen Rückruf oder schreiben Sie uns, wir antworten zu Ihrem Fall."] as Pair,

  help: {
    h: "An wen Sie sich in der Türkei wenden",
    office: (city: string) => `AZPO-Büro in ${city}`,
    where: { alanya: ["Keykubat-Boulevard, Alanya", "Gegenüber dem Einkaufszentrum Alanyum"], antalya: ["Stadtteil Fener, Antalya", "650 Meter vom Einkaufszentrum TerraCity"] } as Record<string, Pair>,
    rating: "auf Google Maps",
    hours: ["Mo–Fr 9–18 Uhr, Sa 9–15 Uhr", "Sonntag geschlossen"] as Pair,
    phone: "Telefon, WhatsApp und Telegram",
    parking: ["Parkplätze für Gäste", "Am Eingang"] as Pair,
    acts: { call: "Anrufen", whatsapp: "WhatsApp", telegram: "Telegram", route: "Route", web: "Website", sos: "Notfall" },
    socials: "Social Media und E-Mail",
    mail: "E-Mail",
    hello: "Hallo! Ich schreibe von der Seite für Käufer aus Deutschland.",
    map: "Auf der Karte",
    onMaps: "auf Google Maps",
    consulate: {
      t: "Deutsches Konsulat in Antalya",
      place: ["Barınaklar-Boulevard 54, Stadtteil Çağlayan", "Zuständig für Antalya mit Alanya, Burdur und Isparta"] as Pair,
      hours: ["Mo, Di, Do 8:30–12 und 13:30–15:30 Uhr, Mi, Fr 8:30–12 Uhr", "Öffnungszeiten der Schalter"] as Pair,
      phone: "Am Telefon Mo–Fr 9:30–12 Uhr",
      sos: ["Hilfe in Notfällen", "Was Sie bei Verlust des Passes, Krankheit oder Unfall tun, steht auf der Seite der Botschaft"] as Pair,
      web: "Website und Hilfe",
    },
  },
  useful: { h: "Nützliche Seiten", links: [link("Kaufnebenkosten berechnen", `${R.guidePage("costs")}#calc`), link("Kauf Schritt für Schritt", R.guide), link("Preise nach Städten und Stadtteilen", R.prices), link("Online-Besichtigung", R.service("online-viewing"))] },
  form: {
    h: "Lassen Sie sich beraten",
    p: "Füllen Sie das Formular aus. Ein Ansprechpartner von AZPO ruft an oder schreibt Ihnen und beantwortet Ihre Fragen zu Wohnung, Überweisung, Aufenthalt und Steuern in der Türkei.",
    topics: "Worum geht es? Mehrere Antworten sind möglich", talk: "In welcher Sprache sprechen wir?", via: "Wie erreichen wir Sie?", when: "Wann rufen wir an? Deutsche Zeit",
    hour: (a: number, b: number) => `${a}–${b} Uhr`,
  },
  askBtn: "Beratung bestellen",
  sources: "Alle Quellen zeigen",
});
export type GermanyText = ReturnType<typeof deText>;

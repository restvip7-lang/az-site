// German texts of the buyer's guide: the same rules and amounts as in guide/ru.ts and guide/en.ts.
import { FOREIGN_FEE, OFFICE_FEE, PAPERS, PROXY, TRANSLATOR, UTILITIES_NEW, UTILITIES_RESALE, VALUATION } from "../guide/costs";
import { sourceList } from "../guide/sources";
import { routes } from "../routes";
import type { GuideTexts } from "../guide/index";

const R = routes("de");
const G = R.guidePage;
const plain = (s: string) => s.replace(/^≈\s/, "");

const S = sourceList({
  valuation: "Türkisches Grundbuchamt (TKGM): Regeln für ausländische Käufer, 09.12.2024",
  guide2026: "Kanzlei Schindhelm: Immobilienerwerb durch Ausländer in der Türkei, 2026",
  dab: "TKGM: Devisenankaufsbescheinigung für ausländische Käufer",
  gos: "Türkisches Handelsministerium: sicheres Zahlungssystem, Leitfaden vom 30.11.2026",
  tariff: "EmlakDream, 02.01.2027: Gebührenverzeichnis des Grundbuchamts für 2027",
  valuationFee: "Kapitalmarktbehörde (SPK): Mindesttarif für Wertgutachten, 2027",
  notary: "Sanayi Gazetesi: Notargebühren 2027",
  coefficients: "Koeffizienten und Beträge der Grundbuchämter in der Provinz Antalya, 2027",
  deedFee: "Türkische Steuerverwaltung: Tapu-Gebühr und Strafe bei zu niedrig angegebenem Preis, 09.07.2026",
  vat: "Mehrwertsteuer auf Immobilien 2026",
  commission: "Maklerprovision: gesetzliche Obergrenze, 2026",
  market: "Marktübliche Preise: Banken, Notare und Übersetzer, Dezember 2026",
  propertyTax: "PwC: Sätze der Grundsteuer, 2026",
  homeValue: "Türkische Steuerverwaltung: amtliche Werte und Grenze für teure Wohnimmobilien, 2027",
  rentGuide: "Türkische Steuerverwaltung: Mieteinnahmen von Nichtansässigen",
  saleTax: "Türkische Steuerverwaltung: Gewinne aus dem Verkauf von Immobilien, 2026",
  incomeTax: "Türkische Steuerverwaltung: Freibeträge und Stufen der Einkommensteuer, 2027",
  corporateTax: "PwC: Körperschaftsteuer, 2026",
  waste: "Gebühr für die Müllabfuhr, 2027",
  revaluation: "Neubewertungssatz für 2027: 27,83\u00a0%",
  condominium: "Gesetz Nr. 7579 vom 22.05.2026: Regeln für das Hausgeld",
  aidatPress: "Alanya Postası, 07.12.2025: was Bewohner von Wohnanlagen in Alanya zahlen",
  electricity: "Strompreis für Haushalte, Tarif ab 04.04.2026",
  electricityLimit: "Milliyet: Verbrauchsgrenze beim Strom im Jahr 2027",
  water: "Yeni Alanya, 06.07.2026: Wasserpreise in der Provinz Antalya",
  utilities: "Cumhuriyet: Kaution und Anschluss für Strom und Gas, 2027; Wasser nach dem Tarif von ASAT 2026",
  dask: "DASK-Versicherung: Tarif ab 1. Januar 2027",
  ltv: "Kreditgrenzen nach Energieklasse: Tabelle der BDDK, 2026",
  ltvSecond: "BDDK, Beschluss Nr. 11604 vom 19.11.2026: zweite und dritte Immobilie",
  mortgageForeign: "Immobilienkredite für Ausländer: Bedingungen und Durchschnittszins der Zentralbank, Dezember 2026",
  mortgageLawyer: "Immobilienkredite für Ausländer in Antalya: Überblick eines Rechtsanwalts, 2026",
});

export const DE_GUIDE: GuideTexts = {
  "": (c) => ({
    title: "Immobilie in der Türkei kaufen: Anleitung in 8 Schritten",
    description: "Immobilie in der Türkei kaufen als Ausländer: 8 Schritte von der Auswahl bis zur Tapu, Unterlagen, Devisenumtausch, Grundbuchamt, Nebenkosten und typische Fehler.",
    h1: "Immobilie in der Türkei kaufen: Schritt für Schritt",
    lead: "Ausländer können in der Türkei auf den eigenen Namen eine Wohnung oder ein Haus kaufen. Sie prüfen die Immobilie, beantragen eine Steuernummer, tauschen Ihre Währung bei einer türkischen Bank um und unterschreiben beim Grundbuchamt. Die Tapu (Eigentumsurkunde) wird am selben Tag ausgestellt.",
    facts: [["4\u00a0%", "Tapu-Gebühr vom Kaufpreis"], ["1 Tag", "dauert die Unterschrift selbst"], ["200.000\u00a0$", "ab diesem Preis ist eine Aufenthaltserlaubnis möglich"], ["400.000\u00a0$", "ab diesem Betrag ist die Staatsbürgerschaft möglich"]],
    steps: [
      { h: "Ziel und Budget", p: `Überlegen Sie, wofür die Wohnung gedacht ist: zum Leben, für den Urlaub, zur Vermietung oder für eine Aufenthaltserlaubnis. Davon hängen Stadt, Stadtteil und der niedrigste passende Preis ab. Rechnen Sie die Nebenkosten gleich mit ein, meist 4,5 bis 8\u00a0% zusätzlich. Genauer rechnet der [Nebenkostenrechner](${G("costs")}).` },
      { h: "Besichtigung", p: "Sehen Sie sich die Wohnungen vor Ort oder per Videoanruf mit einem AZPO-Experten an. Achten Sie außer auf die Wohnung selbst auch auf Lärm, den Weg zum Meer und darauf, wer im Winter im Haus wohnt." },
      { h: "Prüfung vor der Anzahlung", p: `Ein Jurist prüft, wem die Immobilie gehört, ob Pfändung, Hypothek oder Schulden darauf liegen und ob das Gebäude eine Nutzungsgenehmigung (İskan) hat. Für die Aufenthaltserlaubnis wird auch das Viertel geprüft. Die ganze Liste steht auf der Seite [Rechtliche Prüfung](${R.service("due-diligence")}).` },
      { h: "Steuernummer", p: "Das Finanzamt vergibt sie anhand Ihres Reisepasses. Sie brauchen sie für den Kauf, für ein Bankkonto und für die Verträge über Wasser und Strom." },
      { h: "Vertrag und Anzahlung", p: "Im Vertrag stehen Preis, Zahlungsplan, Termin und was mit der Anzahlung geschieht, wenn der Kauf nicht zustande kommt. Eine Wohnung in einem Haus im Bau kauft man über einen Kaufvorvertrag, den ein Notar beglaubigt." },
      { h: "Geld und Devisenumtausch", p: "Eine türkische Bank tauscht Ihre Währung in Lira um und stellt eine Bescheinigung aus (Döviz Alım Belgesi, DAB). Seit Januar 2022 trägt das Grundbuchamt ohne sie keinen Kauf durch einen Ausländer ein." },
      { h: "Unterschrift beim Grundbuchamt", p: "Verkäufer und Käufer unterschreiben vor einem Beamten des Grundbuchamts. Bis zu diesem Tag brauchen Sie die Erdbebenversicherung (DASK) und die Wertbescheinigung der Gemeinde. Wenn Sie kein Türkisch sprechen, ist ein vereidigter Dolmetscher dabei. Die Tapu erhalten Sie sofort." },
      { h: "Nach dem Kauf", p: `Melden Sie Wasser und Strom auf Ihren Namen an, geben Sie bei der Gemeinde die Erklärung zur Immobilie ab und beantragen Sie, wenn die Immobilie geeignet ist, die Aufenthaltserlaubnis. Dabei hilft unsere [Betreuung nach dem Kauf](${R.service("after-sales")}).` },
    ],
    body: `
## Dürfen Ausländer in der Türkei Immobilien kaufen?

Ja. Bürger der meisten Länder, auch aus Deutschland, Österreich und der Schweiz, kaufen in der Türkei Immobilien auf den eigenen Namen und mit vollem Eigentumsrecht. Eine türkische Firma oder eine Aufenthaltserlaubnis brauchen Sie dafür nicht.

Es gibt Grenzen, eine gewöhnliche Wohnung betreffen sie aber selten:

- Immobilien in Militär- und Sondersicherheitsgebieten werden nicht an Ausländer verkauft. Das wird vor dem Kauf geprüft.
- Ein Ausländer darf im ganzen Land bis zu 30 Hektar Land besitzen.
- In einem Landkreis (İlçe) dürfen Ausländer bis zu 10\u00a0% der privaten Fläche besitzen.
- Für ein unbebautes Grundstück müssen Sie innerhalb von zwei Jahren ein Bauprojekt einreichen.

## Welche Unterlagen Sie brauchen

- Reisepass und seine türkische Übersetzung, notariell beglaubigt.
- Türkische Steuernummer.
- Devisenankaufsbescheinigung der Bank (DAB).
- Erdbebenversicherung (DASK), bei fertigen Wohnungen Pflicht.
- Zwei biometrische Fotos.
- Eine Vollmacht, wenn jemand für Sie unterschreibt.

Der Verkäufer bringt die Tapu, seinen Ausweis und die Wertbescheinigung der Gemeinde mit (Rayiç Bedel). Der Preis in der Tapu darf nicht unter dem Betrag in dieser Bescheinigung liegen.

**Für einen gewöhnlichen Kauf ist kein Wertgutachten mehr nötig.** Das Grundbuchamt hat diese Vorschrift am 9. Dezember 2024 gestrichen. Für die Staatsbürgerschaft und für einen Immobilienkredit bleibt das Gutachten Pflicht.

## Sicher bezahlen

Überweisen Sie das Geld über eine Bank, damit jede Zahlung belegt ist. Für Aufenthaltserlaubnis und Staatsbürgerschaft ist das Pflicht: Der Preis in der Tapu wird mit den Zahlungen verglichen.

Am 1. Dezember 2026 hat die Türkei ein staatliches System für sichere Zahlungen gestartet. Das Geld liegt auf einem geschützten Konto und geht in dem Moment an den Verkäufer, in dem das Eigentum auf Sie übergeht. Das Handelsministerium hat die erste Phase freiwillig gemacht und will später bekannt geben, ab wann das System Pflicht wird. Eigene Regeln für Ausländer enthält der Leitfaden nicht, und die Devisenankaufsbescheinigung (DAB) brauchen Sie in jedem Fall. Das System kostet ${c.lira(600)} pro Kauf, die Gebühr trägt der Verkäufer.

Klären Sie die Überweisung vorher mit Ihrer eigenen Bank: Regeln und Fristen sind von Bank zu Bank verschieden.

## Kaufen, ohne anzureisen

Der Kauf ist per Vollmacht möglich. Sie unterschreiben sie bei einem Notar in der Türkei oder in Ihrem Land. Im zweiten Fall braucht sie eine Apostille und eine türkische Übersetzung.

In der Vollmacht steht, was Ihr Vertreter darf: eine bestimmte Immobilie kaufen, beim Grundbuchamt unterschreiben, Wasser und Strom anmelden. Eine allgemeine Vollmacht „für alles“ vermeiden Sie besser.

## Was der Kauf Ihnen ermöglicht

- **Aufenthaltserlaubnis.** Möglich, wenn die Immobilie laut Tapu mindestens 200.000\u00a0$ wert ist und Sie sie zum Wohnen kaufen. Bedingungen und gesperrte Viertel stehen auf der Seite [Aufenthaltserlaubnis](${R.service("residence-permit")}).
- **Staatsbürgerschaft.** Möglich ab 400.000\u00a0$, wenn Sie drei Jahre nicht verkaufen. Siehe [Staatsbürgerschaft durch Investition](${R.service("citizenship")}).
- **Einnahmen.** Sie können die Wohnung vermieten. Für Vermietungen bis zu 100 Tagen braucht man eine Genehmigung des Ministeriums für Kultur und Tourismus, und die Einnahmen werden [versteuert](${G("taxes")}).

## Typische Fehler

- Eine Anzahlung leisten, bevor die Unterlagen geprüft sind.
- Zustimmen, in der Tapu einen niedrigeren Preis als den wirklichen anzugeben. Es drohen Nachzahlung und Strafe, und beim Verkauf steigt die Steuer.
- Nicht nach dem [Hausgeld](${G("aidat")}) (Aidat) fragen.
- Eine Wohnung ohne İskan kaufen und dann keinen gewöhnlichen Wasservertrag bekommen.
- Ein Viertel wählen, in dem keine Aufenthaltserlaubnisse erteilt werden, und das erst beim Antrag erfahren.
`,
    faq: [
      { q: "Wie lange dauert der Immobilienkauf in der Türkei?", a: "Die Unterschrift beim Grundbuchamt dauert einen Tag. Davor brauchen Sie Zeit für die Prüfung, die Übersetzung des Passes, die Steuernummer und die Überweisung. Am längsten dauert meist die Bank." },
      { q: "Brauche ich ein Wertgutachten?", a: "Für einen gewöhnlichen Kauf nicht: Das Grundbuchamt hat diese Vorschrift am 9. Dezember 2024 gestrichen. Nötig ist es für die Staatsbürgerschaft oder einen Immobilienkredit. Sie können es jederzeit selbst bestellen, um den Preis zu prüfen." },
      { q: "Ist der Besitz einer Immobilie in der Türkei zeitlich begrenzt?", a: "Nein. Das Eigentum ist unbefristet: Sie können die Immobilie verkaufen, verschenken oder vererben." },
      { q: "Können zwei Personen eine Wohnung gemeinsam kaufen?", a: "Ja, beide werden mit ihren Anteilen in die Tapu eingetragen. Für die Aufenthaltserlaubnis ist das praktisch: Ihr Ehepartner stellt den Antrag mit derselben Immobilie." },
      { q: "Braucht man einen Notar?", a: "Eine fertige Wohnung wird beim Grundbuchamt übertragen, ohne Notar. Einen Notar brauchen Sie für die Übersetzung des Passes, eine Vollmacht und den Kaufvorvertrag für ein Haus im Bau." },
      { q: "Brauche ich für den Kauf eine Aufenthaltserlaubnis?", a: "Nein. Reisepass und türkische Steuernummer genügen." },
    ],
    sources: [S.valuation, S.guide2026, S.dab, S.gos, S.tariff],
    links: [["Wohnungen in Alanya", "/de/turkey/alanya/sale/apartments/"], ["Wohnungen in Antalya", "/de/turkey/antalya/sale/apartments/"], ["Neubau vom Bauträger", R.complexes], ["Rechtliche Prüfung", R.service("due-diligence")]],
  }),

  costs: (c) => ({
    title: "Nebenkosten beim Immobilienkauf in der Türkei: Rechner",
    description: "Kaufnebenkosten in der Türkei: Rechner und Tabelle. 4\u00a0% Tapu-Gebühr, Grundbuchamt, Dolmetscher, DASK, Mehrwertsteuer und Maklerprovision.",
    h1: "Nebenkosten beim Immobilienkauf in der Türkei",
    lead: "Zum Kaufpreis kommen meist 4,5 bis 8\u00a0% hinzu. Der größte Teil ist die Tapu-Gebühr, 4\u00a0% des Kaufpreises. Der Rest hängt kaum vom Preis ab: Grundbuchamt, Dolmetscher, Devisenumtausch, Versicherung und die Anmeldung von Wasser und Strom.",
    facts: [["4\u00a0%", "Tapu-Gebühr, Anteile von Verkäufer und Käufer zusammen"], [plain(c.eur(OFFICE_FEE + FOREIGN_FEE)), "Leistungen des Grundbuchamts beim Kauf durch einen Ausländer"], ["4,5–8\u00a0%", "alle Nebenkosten zusammen, vom Kaufpreis"]],
    body: `
## Woraus sich die Nebenkosten zusammensetzen

| Kosten | Betrag | Wer legt ihn fest |
| Tapu-Gebühr (Tapu Harcı) | 4\u00a0% des Preises in der Tapu: nach dem Gesetz zahlen Käufer und Verkäufer je 2\u00a0% | Gebührengesetz Nr. 492 |
| Leistungen des Grundbuchamts (Döner Sermaye) | ${c.lira(OFFICE_FEE + FOREIGN_FEE)} | Gebührenverzeichnis des Grundbuchamts 2027 |
| Devisenankaufsbescheinigung (DAB) | 150–600\u00a0€ | Bank |
| Vereidigter Dolmetscher bei der Unterschrift | ${c.lira(...TRANSLATOR)} | Markt |
| Übersetzung und Beglaubigung des Passes | ${c.lira(...PAPERS)} | Notar und Übersetzer |
| DASK-Versicherung, pro Jahr | ${c.lira(900, 3600)} für 100\u00a0m² | DASK-Tarif |
| Wasser und Strom auf Ihren Namen | ${c.lira(UTILITIES_RESALE[0], UTILITIES_NEW[1])} | Versorger |
| Nutzungsgenehmigung (İskan) im Neubau | bis ${c.lira(40000)}, wenn nicht im Preis enthalten | Vertrag mit dem Bauträger |
| Vollmacht, wenn Sie nicht anreisen | ${c.lira(...PROXY)} | Notar |
| Wertgutachten, nur für die Staatsbürgerschaft | ab ${c.lira(VALUATION[0])} | SPK-Mindesttarif |

Wo ein Tarif oder ein Gesetz genannt ist, gilt der genaue Betrag für Januar 2027. Die übrigen Beträge sind marktübliche Richtwerte und hängen von Bank, Notar und Gebäude ab.

## Tapu-Gebühr: Wer zahlt die 4\u00a0%?

Die Tapu-Gebühr entspricht etwa der deutschen Grunderwerbsteuer. Das Gesetz teilt sie auf: Der Käufer zahlt 2\u00a0%, der Verkäufer 2\u00a0%. In der Praxis soll oft der Käufer die ganzen 4\u00a0% zahlen. Vereinbaren Sie das deshalb vor der Anzahlung und halten Sie es im Vertrag fest. Die Gebühr wird am Tag des Kaufs bezahlt, ohne sie überträgt das Grundbuchamt das Eigentum nicht.

Berechnet wird sie vom Preis, den Sie beim Grundbuchamt angeben. Er darf nicht unter dem Wert in der Bescheinigung der Gemeinde liegen. Ist der Preis zu niedrig angegeben, fordert das Finanzamt die fehlende Gebühr und eine Strafe in gleicher Höhe, vom Käufer und vom Verkäufer. Ein weiterer Nachteil: Für Aufenthaltserlaubnis und Staatsbürgerschaft zählt nur der Preis in der Tapu.

## Leistungen des Grundbuchamts

Außer der Gebühr berechnet das Grundbuchamt seine Arbeit. In Alanya und Antalya besteht der Betrag 2027 aus zwei Teilen:

- ${c.lira(OFFICE_FEE)} für die Eintragung einer Immobilie. In anderen Landkreisen beginnt der Betrag bei 2.847\u00a0₺.
- ${c.lira(FOREIGN_FEE)} zusätzlich, wenn eine der Parteien Ausländer ist. Das gilt in der ganzen Türkei gleich.

Die Mehrwertsteuer ist enthalten. Die Gebühren steigen jeden Januar: 2027 sind sie um 27,83\u00a0% gestiegen.

## Mehrwertsteuer auf Immobilien

Bei einer Bestandswohnung fällt meist keine Mehrwertsteuer (KDV) an: Ein privater Verkäufer berechnet sie nicht. Im Neubau steckt sie normalerweise im Preis des Bauträgers, prüfen Sie das aber im Vertrag.

Bei Gebäuden, deren Baugenehmigung nach dem 1. April 2022 erteilt wurde, beträgt der Satz 10\u00a0% auf die ersten 150\u00a0m² Nettofläche und 20\u00a0% auf den Rest.

Ein Ausländer, der nicht in der Türkei lebt, kann beim Bauträger ohne Mehrwertsteuer kaufen. Die Bedingungen:

- es ist der erste Verkauf der Wohnung, direkt vom Bauträger;
- mindestens die Hälfte des Preises kam vor der Rechnung in Devisen in die Türkei, der Rest innerhalb eines Jahres;
- Sie verkaufen die Wohnung drei Jahre nicht, sonst wird die Mehrwertsteuer mit Zinsen nachgezahlt.

Die Befreiung beantragt der Bauträger, sprechen Sie ihn deshalb vor dem Vertrag darauf an.

## Maklerprovision

Die türkischen Vorschriften begrenzen die Provision auf 4\u00a0% des Preises plus Mehrwertsteuer für beide Seiten zusammen. Ist nichts anderes vereinbart, wird sie geteilt: je 2\u00a0% plus Mehrwertsteuer. Fragen Sie vor der Besichtigung, wie hoch sie ist und wer sie zahlt, und lassen Sie es in den Vertrag schreiben.

## Was oft vergessen wird

- **Hausgeld (Aidat).** Manchmal wird es für mehrere Monate im Voraus verlangt. Die Beträge stehen auf der Seite [Hausgeld](${G("aidat")}).
- **Möbel und Geräte.** Neue Wohnungen werden oft ohne sie übergeben.
- **Die erste Wasserrechnung.** In einer neuen Wohnung enthält sie eine einmalige Anschlussgebühr.
- **Grundsteuer.** Sie wird jedes Jahr gezahlt, und Schulden des Vorbesitzers kann die Gemeinde vom neuen Eigentümer fordern. Siehe [Steuern](${G("taxes")}).
`,
    faq: [
      { q: "Was kostet die Tapu bei einer Wohnung für 100.000\u00a0€?", a: `Wenn Sie die ganzen 4\u00a0% zahlen, beträgt die Gebühr 4.000\u00a0€. Für die Eintragung eines ausländischen Käufers nimmt das Grundbuchamt weitere ${c.eur(OFFICE_FEE + FOREIGN_FEE)}. Die übrigen Kosten rechnet der Rechner auf dieser Seite hinzu.` },
      { q: "Gibt es in der Türkei eine Grunderwerbsteuer?", a: "Eine eigene Steuer gibt es nicht. Ihre Rolle übernimmt die Tapu-Gebühr, 4\u00a0% des Kaufpreises. Im Neubau kann im Preis auch Mehrwertsteuer enthalten sein." },
      { q: "Was kostet der Dolmetscher?", a: `Meist ${c.lira(...TRANSLATOR)}. Ein vereidigter Dolmetscher ist Pflicht, wenn der Käufer kein Türkisch spricht.` },
      { q: "Was kostet ein Wertgutachten?", a: `Nach dem Tarif 2027 mindestens ${c.lira(VALUATION[0])} für eine Wohnung unter 150\u00a0m² und ab ${c.lira(27491)} bei 150–250\u00a0m². Seit Dezember 2024 ist es für einen gewöhnlichen Kauf nicht mehr nötig, nur noch für die Staatsbürgerschaft und einen Immobilienkredit.` },
      { q: "Wie haben sich die Nebenkosten 2027 geändert?", a: `Die Tapu-Gebühr beträgt weiter 4\u00a0%. Die Leistungen des Grundbuchamts bei einem Kauf mit ausländischer Beteiligung kosten jetzt ${c.lira(OFFICE_FEE + FOREIGN_FEE)} statt 27.549\u00a0₺. Die Notare haben ihre Gebühren am 1. Januar um 32\u00a0% erhöht, auch der Mindestpreis für ein Wertgutachten ist gestiegen.` },
      { q: "Kann man bei den Nebenkosten sparen?", a: "Die ehrlichen Wege: mit dem Verkäufer die Teilung der Tapu-Gebühr vereinbaren, beim Bauträger ohne Mehrwertsteuer kaufen und die Umtauschbedingungen von zwei oder drei Banken vergleichen. Einen zu niedrigen Preis in der Tapu anzugeben ist gefährlich." },
    ],
    sources: [S.deedFee, S.tariff, S.coefficients, S.guide2026, S.valuation, S.valuationFee, S.vat, S.commission, S.notary, S.dask, S.utilities, S.market],
    links: [["Kauf Schritt für Schritt", R.guide], ["Steuern nach dem Kauf", G("taxes")], ["Rechtliche Prüfung", R.service("due-diligence")], ["Preise nach Stadt und Stadtteil", R.prices]],
  }),

  taxes: (c) => ({
    title: "Immobiliensteuer in der Türkei für Eigentümer",
    description: "Steuern auf Immobilien in der Türkei einfach erklärt: Grundsteuer 0,1 bis 0,2\u00a0% im Jahr, Steuer auf Mieteinnahmen und Verkauf, Luxusimmobilien, Sätze und Termine.",
    h1: "Steuern auf Immobilien in der Türkei",
    lead: "Jedes Jahr zahlt der Eigentümer einer Wohnung Grundsteuer, 0,1\u00a0% oder 0,2\u00a0% des amtlichen Werts. Wenn Sie die Wohnung vermieten oder innerhalb von fünf Jahren verkaufen, kommt Einkommensteuer hinzu. Hier finden Sie Sätze, Termine und Beispiele.",
    facts: [["0,2\u00a0%", "Grundsteuer in Antalya, Alanya und Mersin"], ["74.000\u00a0₺", "Mieteinnahmen für 2027 sind steuerfrei"], ["5 Jahre", "danach ist der Verkauf frei von Einkommensteuer"]],
    body: `
## Welche Steuern der Eigentümer zahlt

| Steuer | Satz | Wann |
| Grundsteuer (Emlak Vergisi) | 0,1\u00a0% des amtlichen Werts, in Großstadtgemeinden 0,2\u00a0% | jedes Jahr: bis Ende Mai und im November |
| Auf Mieteinnahmen | 15–40\u00a0% auf den Teil über dem Freibetrag | Steuererklärung im März |
| Beim Verkauf | 15–40\u00a0% vom Gewinn | nur wenn Ihnen die Wohnung weniger als 5 Jahre gehörte |
| Auf teure Wohnimmobilien (Değerli Konut) | 0,3–1\u00a0% auf den Teil über der Grenze | Februar und August |
| Müllabfuhr | 5\u00a0₺ pro m³ Wasser | in der Wasserrechnung |

Die Tapu-Gebühr von 4\u00a0% zahlt man einmal, beim Kauf. Siehe [Nebenkosten](${G("costs")}).

## Die jährliche Grundsteuer

Wohnimmobilien werden mit 0,1\u00a0% ihres amtlichen Werts im Jahr besteuert. In Großstadtgemeinden ist der Satz doppelt so hoch, 0,2\u00a0%. Dazu gehören die ganze Provinz Antalya mit Alanya und ganz Mersin. Weitere 10\u00a0% der Steuer fließen in den Denkmalschutz.

Beispiel: Der amtliche Wert einer Wohnung beträgt 3.000.000\u00a0₺. Die Steuer beträgt 6.000\u00a0₺, mit dem Zuschlag ${c.lira(6600)} im Jahr. Der amtliche Wert liegt meist unter dem Marktpreis, Sie erfahren ihn bei der Gemeinde.

Gezahlt wird in zwei Teilen: der erste von März bis Mai, der zweite im November. Bei Verspätung kommen Zinsen hinzu.

2027 sind die amtlichen Werte um 27,83\u00a0% gestiegen, das ist der Neubewertungssatz für das Jahr. Um denselben Satz ist die Steuer gestiegen.

## Wie und wo man zahlt

- Am Schalter der Gemeinde (Belediye), zu der Ihr Haus gehört.
- Auf der Website der Gemeinde oder im Portal e-Devlet.
- Bei einigen Banken und PTT-Postämtern, wenn die Gemeinde mit ihnen zusammenarbeitet.

Ein neuer Eigentümer gibt zuerst bei der Gemeinde eine Erklärung zur Immobilie ab und zahlt ab dem Jahr nach dem Kauf. Für frühere Jahre kann die Gemeinde Verkäufer und Käufer heranziehen, deshalb lässt man sich vor dem Kauf bescheinigen, dass keine Schulden bestehen.

## Steuer auf Mieteinnahmen

Mieteinnahmen aus Wohnraum sind für 2027 bis 74.000\u00a0₺ steuerfrei. Für 2026 ist der Freibetrag kleiner, 58.000\u00a0₺: Er gilt für die Steuererklärung, die Sie im März 2027 abgeben. Vom Rest können Sie 15\u00a0% als Ausgaben ohne Belege abziehen oder Ihre tatsächlichen Ausgaben mit Belegen. Was übrig bleibt, wird ab 15\u00a0% besteuert.

Beispiel für 2027: Die Wohnung ist für 20.000\u00a0₺ im Monat vermietet, das sind 240.000\u00a0₺ im Jahr. Abzüglich des Freibetrags von 74.000\u00a0₺ und 15\u00a0% für Ausgaben bleiben 141.100\u00a0₺. Die Steuer beträgt 15\u00a0%, also ${c.lira(21165)}.

Die Erklärung gibt man im März des Folgejahres ab, gezahlt wird in zwei Teilen, im März und im Juli. Für Ansässige und Nichtansässige gilt dieselbe Regel.

Für Vermietungen bis zu 100 Tagen braucht man außerdem eine Genehmigung des Ministeriums für Kultur und Tourismus.

## Steuer beim Verkauf

Gehörte Ihnen die Wohnung mehr als fünf Jahre, ist der Verkauf frei von Einkommensteuer. Bei kürzerer Zeit wird der Gewinn besteuert, nicht der ganze Preis.

Der Gewinn ist der Verkaufspreis minus Kaufpreis, erhöht um den Anstieg der Erzeugerpreise, und minus die Kosten des Verkaufs. Danach wird ein Freibetrag abgezogen: 190.000\u00a0₺ bei einem Verkauf im Jahr 2027 und 150.000\u00a0₺ bei einem Verkauf im Jahr 2026. Deshalb sollte beim Kauf der wirkliche Preis in der Tapu stehen.

Wer nicht in der Türkei lebt, gibt die Erklärung innerhalb von 15 Tagen nach dem Verkauf ab.

## Steuer auf teure Wohnimmobilien

Sie gilt für Wohnimmobilien mit einem amtlichen Wert im Jahr 2027 über ${c.lira(20175000)}. Der Satz beträgt 0,3–1\u00a0% und gilt nur für den Teil über der Grenze. Wer nur eine Wohnung besitzt, ist befreit.

## Weitere Steuern in der Türkei

- **Einkommensteuer.** Stufen für 2027: 15\u00a0% bis 240.000\u00a0₺ im Jahr, 20\u00a0% bis 500.000, 27\u00a0% bis 1.270.000, 35\u00a0% bis 6.700.000 und 40\u00a0% darüber.
- **Mehrwertsteuer (KDV).** Der Regelsatz beträgt 20\u00a0%, für einige Waren und Leistungen gelten 10\u00a0% und 1\u00a0%.
- **Körperschaftsteuer.** 25\u00a0%, für Banken und Versicherer 30\u00a0%.
- **Übernachtungssteuer.** 2\u00a0% des Hotelpreises.

Steuerlich ansässig werden Sie, wenn Sie mehr als sechs Monate im Jahr in der Türkei leben. Ansässige versteuern ihr gesamtes Einkommen, Nichtansässige nur den türkischen Teil. Die Türkei hat Doppelbesteuerungsabkommen mit Deutschland, Österreich, der Schweiz und vielen anderen Ländern, damit dasselbe Einkommen nicht zweimal besteuert wird.
`,
    faq: [
      { q: "Wie hoch ist die Grundsteuer in der Türkei?", a: "In Antalya, Alanya und Mersin beträgt sie 0,2\u00a0% des amtlichen Werts im Jahr, dazu kommen 10\u00a0% der Steuer für den Denkmalschutz. In kleinen Orten außerhalb der Großstadtgemeinden beträgt der Satz 0,1\u00a0%." },
      { q: "Wann zahlt man die Grundsteuer?", a: "In zwei Teilen: der erste von März bis Ende Mai, der zweite im November. Sie können auch den ganzen Betrag im Frühjahr zahlen." },
      { q: "Zahlen Ausländer mehr Steuern als türkische Staatsbürger?", a: "Nein. Die Sätze auf Immobilien, Miete und Verkauf sind für Ausländer und türkische Staatsbürger gleich." },
      { q: "Zahle ich Steuern, wenn die Wohnung leer steht?", a: "Grundsteuer zahlt man immer, auch wenn niemand in der Wohnung lebt. Eine Steuer auf Mieteinnahmen fällt dann nicht an." },
      { q: "Was passiert, wenn ich nicht zahle?", a: "Die Gemeinde berechnet für jeden Monat Zinsen. Schulden verhindern auch den Verkauf: Vor dem Kauf wird eine Bescheinigung verlangt, dass nichts offen ist." },
      { q: "Muss ich auch in meinem Land Steuern zahlen?", a: "Das hängt davon ab, wo Sie steuerlich ansässig sind. Viele Länder berücksichtigen die Steuer, die Sie schon in der Türkei gezahlt haben. Klären Sie die Regeln mit einem Steuerberater in Ihrem Land." },
    ],
    sources: [S.propertyTax, S.homeValue, S.rentGuide, S.saleTax, S.incomeTax, S.corporateTax, S.waste],
    links: [["Nebenkosten beim Kauf", G("costs")], ["Hausgeld und Nebenkosten", G("aidat")], ["Betreuung nach dem Kauf", R.service("after-sales")], ["Wohnungen als Kapitalanlage", "/de/turkey/sale/apartments/investment/"]],
  }),

  tapu: () => ({
    title: "Tapu: Eigentumsurkunde in der Türkei, Arten und Prüfung",
    description: "Was ist eine Tapu, was steht darin, wie unterscheiden sich Kat Mülkiyeti und Kat İrtifakı, rote und blaue Tapu, was ist die İskan und wie prüft man die Urkunde.",
    h1: "Tapu: die Eigentumsurkunde in der Türkei",
    lead: "Die Tapu (Tapu Senedi) ist die Urkunde über das Eigentum an einer Immobilie in der Türkei. Das Grundbuchamt stellt sie am Tag des Kaufs aus. Sie nennt Eigentümer, Adresse, Grundstücksanteil und die Art des Rechts: an einer fertigen Wohnung oder an einer Wohnung im Bau.",
    facts: [["Am selben Tag", "stellt das Grundbuchamt die Tapu auf Ihren Namen aus"], ["Unbefristet", "das Eigentum hat kein Enddatum"], ["2 Arten", "für ein fertiges Gebäude und für ein neues"]],
    body: `
## Was in der Tapu steht

- Provinz, Landkreis und Viertel, Block (Ada) und Parzelle (Parsel).
- Die Fläche des Grundstücks und der Anteil, der zur Wohnung gehört (Arsa Payı).
- Gebäude, Etage und Wohnungsnummer.
- Die Nutzung: Wohnraum (Konut oder Mesken), Laden, Büro oder Grundstück. Für die Aufenthaltserlaubnis zählt nur Wohnraum.
- Die Art des Rechts: Kat Mülkiyeti oder Kat İrtifakı.
- Name und Anteil des Eigentümers und das Datum des Eintrags.

Die Fläche der Wohnung selbst steht meist nicht in der Tapu, man findet sie im Projekt des Gebäudes. Es zählt der Eintrag im Grundbuch, nicht das Papier: Geht die Urkunde verloren, gehört die Immobilie weiterhin Ihnen.

## Arten der Tapu

| Art | Farbe | Bedeutung |
| Kat Mülkiyeti | rot | das Gebäude ist fertig und abgenommen, die Wohnung ist als eigene Einheit eingetragen |
| Kat İrtifakı | blau | Recht an einer Wohnung in einem Gebäude, das noch gebaut wird oder noch nicht abgenommen ist |
| Grundstück (Arsa, Tarla) | blau | Bauland oder Ackerland |
| Anteilig (Hisseli) | beliebig | die Immobilie hat mehrere Eigentümer, jeder mit einem Anteil |

Kat İrtifakı ist bei einem Neubau normal. In einem Haus, das seit vielen Jahren bewohnt ist, sollten Sie fragen, warum es nie auf Kat Mülkiyeti umgeschrieben wurde: Meist fehlt die İskan oder das Gebäude weicht vom Projekt ab.

## Rote und blaue Tapu

Die Farbe zeigt, was hinter der Urkunde steht. Eine rote Tapu gibt es für eine Wohnung in einem abgenommenen Gebäude. Eine blaue gibt es für Grundstücke und für Wohnungen, die vor der Abnahme eingetragen wurden. Erhält das Gebäude die İskan, wird die blaue Tapu gegen eine rote getauscht.

Die Farbe ist nur ein Hinweis. Achten Sie auf die Zeile mit der Art des Rechts und auf den Eintrag im Grundbuch.

## Tapu und İskan: der Unterschied

Die Tapu sagt, wem die Wohnung gehört. Die İskan (Yapı Kullanma İzin Belgesi) sagt, ob das Gebäude bewohnt werden darf: Sie ist die Nutzungsgenehmigung, die die Gemeinde erteilt, wenn das Gebäude dem Projekt entspricht.

Eine Tapu kann man auch ohne İskan erhalten, aber ein gewöhnlicher Wasservertrag ist dann schwer zu bekommen. Bei einer fertigen Wohnung prüft man deshalb beide Dokumente.

## Wie man eine Tapu vor dem Kauf prüft

- Vergleichen Sie den Namen in der Tapu mit dem Pass des Verkäufers.
- Lassen Sie beim Grundbuchamt einen Auszug über Belastungen (Takyidat) anfordern: Hypothek, Pfändung, Verkaufsverbot, Nutzungsrecht eines anderen.
- Vergleichen Sie die Wohnungsnummer in der Tapu mit dem Projekt und mit der Tür, die man Ihnen gezeigt hat.
- Prüfen Sie die Nutzung und die Art des Rechts.
- Gibt es mehrere Eigentümer, holen Sie die Zustimmung jedes Einzelnen ein.

Den Auszug erhält man über das System Web Tapu oder beim Grundbuchamt selbst, meist mit Zustimmung des Eigentümers. Das gehört zur [rechtlichen Prüfung](${R.service("due-diligence")}) durch die Rechtsabteilung von AZPO.

## Wie man die Tapu erhält

Verkäufer und Käufer unterschreiben beim Grundbuchamt, zahlen die Gebühr und erhalten die Urkunde am selben Tag. Ist der Käufer nicht in der Türkei, unterschreibt ein Vertreter per Vollmacht. Den ganzen Ablauf finden Sie unter [Schritt für Schritt](${R.guide}), die Beträge auf der Seite [Nebenkosten](${G("costs")}).

In einer Tapu können zwei oder mehr Eigentümer stehen. Ein Ehepartner, der über diese Wohnung eine Aufenthaltserlaubnis möchte, muss einen Anteil haben.
`,
    faq: [
      { q: "Was tun, wenn die Tapu verloren geht?", a: "Das Eigentum belegt der Eintrag im Grundbuch, nicht das Papier. Das Grundbuchamt stellt anhand des Passes des Eigentümers eine neue Urkunde aus." },
      { q: "Kann man eine Wohnung ohne İskan kaufen?", a: "Ja, aber seien Sie vorsichtig. Klären Sie zuerst, warum sie fehlt. Ohne İskan ist es schwieriger, Wasser anzumelden, einen Kredit zu bekommen und die Wohnung zu verkaufen." },
      { q: "Was ist sicherer, eine rote oder eine blaue Tapu?", a: "Beide sind echt. Rot bedeutet, dass das Gebäude abgenommen ist. Blau ist bei einem Neubau normal, in einem alten Haus aber ein Grund für Fragen." },
      { q: "In welcher Sprache ist die Tapu?", a: "Auf Türkisch. Sie können für sich eine Übersetzung bestellen und, wenn Sie die Urkunde in einem anderen Land brauchen, auch eine Apostille." },
      { q: "Kann ich meine Tapu online sehen?", a: "Ja. Der Eigentümer sieht die Immobilie im System Web Tapu und im Portal e-Devlet." },
      { q: "Was bedeutet eine anteilige Tapu?", a: "Die Immobilie hat mehrere Eigentümer, und jeder besitzt einen Anteil. Wird ein Anteil verkauft, haben die anderen Eigentümer ein Vorkaufsrecht. Solche Käufe werden deshalb besonders sorgfältig geprüft." },
    ],
    sources: [S.guide2026, S.valuation, S.tariff, S.utilities],
    links: [["Rechtliche Prüfung", R.service("due-diligence")], ["Kauf Schritt für Schritt", R.guide], ["Bestandswohnungen", "/de/turkey/sale/apartments/resale/"], ["Neubau vom Bauträger", R.complexes]],
  }),

  aidat: (c) => ({
    title: "Aidat: Hausgeld und laufende Kosten in der Türkei",
    description: "Was ist Aidat und wie hoch ist das Hausgeld in Alanya, was ist enthalten, kann man es vermeiden? Preise für Wasser, Strom und Gas und laufende Kosten im Jahr.",
    h1: "Aidat: Hausgeld und laufende Kosten einer Wohnung",
    lead: `Aidat ist das monatliche Hausgeld, mit dem die Eigentümer das Haus unterhalten: Sicherheitsdienst, Reinigung, Pool, Aufzug und Garten. In einer Wohnanlage mit Pool in Alanya sind es meist ${c.lira(1500, 5000)} im Monat. Hinzu kommen Wasser, Strom und einige jährliche Kosten.`,
    facts: [[plain(c.eur(1500, 5000)), "übliches Hausgeld in Alanya, im Monat"], ["5\u00a0% im Monat", "Zinsen bei verspäteter Zahlung"], ["Einmal im Jahr", "beschließt die Eigentümerversammlung die Höhe"]],
    body: `
## Was im Hausgeld enthalten ist

- Reinigung von Treppenhaus und Hof, Müllabfuhr.
- Strom in den Gemeinschaftsbereichen, Aufzug und Notstromgenerator.
- Pool und Garten.
- Sicherheitsdienst, Hausmeister, Verwaltung.
- Fitnessraum, Sauna und andere Einrichtungen.

Wasser und Strom in der Wohnung selbst sind nicht enthalten. Auch große Reparaturen werden meist gesondert bezahlt, zum Beispiel eine neue Fassade oder ein neuer Aufzug.

## Wie hoch ist das Hausgeld in Alanya?

| Gebäude | Im Monat |
| Kleines Haus ohne Pool | ab ${c.lira(1500)} |
| Wohnanlage mit Pool, Sicherheitsdienst und Fitnessraum | ${c.lira(2500, 5000)} |
| Große Wohnanlage mit Hotelservice | ab ${c.lira(7000)} |

Das sind Richtwerte. Zwei Häuser nebeneinander können sich um das Doppelte unterscheiden, weil es von der Zahl der Wohnungen abhängt: Je weniger es sind, desto mehr zahlt jeder für Sicherheitsdienst und Pool. Lassen Sie sich vom Verkäufer die letzte Quittung und das Protokoll der Eigentümerversammlung zeigen.

## Wer die Höhe festlegt

Die Eigentümerversammlung beschließt sie zusammen mit dem Jahresbudget. Sicherheitsdienst, Gärtner und Hausmeister werden zu gleichen Teilen bezahlt, Versicherung, Reparaturen und Verwaltung nach dem Grundstücksanteil, wenn die Hausordnung nichts anderes bestimmt.

Im Frühjahr 2026 hat sich das Gesetz geändert. Solange die Versammlung das Budget noch nicht beschlossen hat, darf der Verwalter das Hausgeld höchstens um den amtlichen Neubewertungssatz erhöhen. Für 2027 sind das 27,83\u00a0%.

## Kann man das Hausgeld vermeiden?

Nein, auch wenn Sie nicht in der Wohnung leben oder den Pool nicht nutzen. Jeder Monat Verspätung kostet 5\u00a0% zusätzlich. Der Verwalter kann die Schuld über das Vollstreckungsamt und das Gericht eintreiben. Lassen Sie sich vor dem Kauf vom Verwalter bescheinigen, dass auf der Wohnung keine Schulden liegen.

## Wasser, Strom und Gas

| Leistung | Preis | Im Monat |
| Strom | 3,24\u00a0₺ pro kWh bis 240 kWh im Monat, danach 4,86\u00a0₺ | etwa ${c.lira(780)} für 240 kWh |
| Wasser | 16,64\u00a0₺ pro m³ bis 5 m³, danach 34\u00a0₺ bis 20 m³ | etwa ${c.lira(250)} für 10 m³ |
| Gas, wenn das Haus einen Anschluss hat | nach Tarif des Versorgers | hängt von der Heizung ab |
| Internet | nach Tarif des Anbieters | der Vertrag läuft meist ein oder zwei Jahre |

Im Sommer und im Winter steigt die Stromrechnung: Gekühlt und geheizt wird mit der Klimaanlage. Ab 2027 zahlt eine Wohnung mit mehr als 3.000\u00a0kWh im Jahr den Preis ohne staatlichen Zuschuss, er ist höher.

## Wasser und Strom auf den eigenen Namen anmelden

- **Strom.** Sie brauchen Reisepass oder Aufenthaltskarte, Zählernummer und DASK-Police. Die Kaution beträgt ab ${c.lira(1710)}.
- **Wasser.** Sie brauchen Tapu, İskan, DASK-Police und Ausweis. In Alanya ist es ohne Aufenthaltserlaubnis deutlich teurer: etwa ${c.lira(11085, 13533)} gegenüber ${c.lira(705, 3153)} mit Aufenthaltserlaubnis.
- **Gas.** Der Anschluss einer neuen Adresse kostet ${c.lira(10492)} plus Mehrwertsteuer, die Kaution für eine Therme beträgt ${c.lira(5329)}.

Schulden des Vorbesitzers werden vor dem Kauf beglichen. Bei den Verträgen hilft die [Betreuung nach dem Kauf](${R.service("after-sales")}) von AZPO.

## Was im Jahr zusammenkommt

- Hausgeld: ${c.lira(18000, 60000)}.
- DASK-Versicherung für eine Wohnung mit 100\u00a0m²: ${c.lira(900, 3600)}.
- Grundsteuer: 0,2\u00a0% des amtlichen Werts. Ein Beispiel steht auf der Seite [Steuern](${G("taxes")}).
- Wasser und Strom: nach Zähler. Eine leere Wohnung verbraucht fast nichts.
`,
    faq: [
      { q: "Was ist Aidat in der Türkei?", a: "Das monatliche Hausgeld für die Gemeinschaftsbereiche des Hauses: Reinigung, Sicherheitsdienst, Aufzug, Pool und Garten. Die Höhe legen die Eigentümer auf ihrer Versammlung selbst fest." },
      { q: "Wie hoch ist das Hausgeld in Alanya?", a: `Meist ${c.lira(1500, 5000)} im Monat. In großen Wohnanlagen mit Hotelservice können es ab ${c.lira(7000)} sein.` },
      { q: "Muss ich Hausgeld zahlen, wenn ich den Pool nicht nutze?", a: "Ja. Alle Eigentümer zahlen, auch wenn die Wohnung leer steht. Bei Verspätung kommen 5\u00a0% im Monat hinzu." },
      { q: "Wer zahlt das Hausgeld, wenn die Wohnung vermietet ist?", a: "Meist der Mieter, und das steht im Mietvertrag. Gegenüber dem Haus haftet aber der Eigentümer, prüfen Sie deshalb, ob gezahlt wird." },
      { q: "Was kostet eine leere Wohnung?", a: "Sie zahlen Hausgeld, DASK-Versicherung und Grundsteuer. Wasser und Strom werden kaum verbraucht, kleine Grundgebühren können aber bleiben." },
      { q: "Wie erfahre ich das Hausgeld vor dem Kauf?", a: "Lassen Sie sich vom Verkäufer oder Verwalter die letzte Quittung, das Protokoll der Eigentümerversammlung und eine Bescheinigung zeigen, dass nichts offen ist. Bei der rechtlichen Prüfung fordern wir diese Unterlagen an." },
    ],
    sources: [S.condominium, S.aidatPress, S.electricity, S.electricityLimit, S.water, S.utilities, S.dask, S.revaluation],
    links: [["Steuern für Eigentümer", G("taxes")], ["Betreuung nach dem Kauf", R.service("after-sales")], ["Wohnungen in Alanya", "/de/turkey/alanya/sale/apartments/"], ["Nebenkosten beim Kauf", G("costs")]],
  }),

  mortgage: (c) => ({
    title: "Immobilienkredit in der Türkei für Ausländer: Zinsen",
    description: "Bekommen Ausländer in der Türkei einen Immobilienkredit? Zinsen von etwa 3\u00a0% im Monat, bis 10 Jahre, 30 bis 50\u00a0% Eigenkapital, Unterlagen und Ratenzahlung als Alternative.",
    h1: "Immobilienkredit in der Türkei für Ausländer",
    lead: "Immobilienkredite gibt es in der Türkei, aber sie sind teuer: Ende Dezember 2026 verlangen die Banken etwa 3\u00a0% im Monat. Mit Aufenthaltserlaubnis und nachgewiesenem Einkommen hat ein Ausländer bessere Chancen. Die meisten kaufen deshalb mit eigenem Geld oder mit Ratenzahlung beim Bauträger.",
    facts: [["2,84–2,99\u00a0%", "im Monat, Dezember 2026"], ["bis 10 Jahre", "übliche Laufzeit eines Kredits in Lira"], ["30–50\u00a0%", "Eigenkapital, das Banken meist verlangen"]],
    body: `
## Zinsen

Ende Dezember 2026 boten türkische Banken Kredite über 10 Jahre zu 2,84–2,99\u00a0% im Monat an. Nach Angaben der türkischen Zentralbank lag der Durchschnittszins für neue Immobilienkredite im November bei 41,15\u00a0% im Jahr.

Beispiel: ein Kredit über 3.000.000\u00a0₺ für 10 Jahre zu 2,9\u00a0% im Monat. Die Rate beträgt ${c.lira(89900)} im Monat, und in 10 Jahren zahlen Sie 10.800.000\u00a0₺ zurück, das 3,6-Fache.

Kredite werden in Lira vergeben. Kredite in Euro oder Dollar an Menschen, die in der Türkei leben, sind nicht erlaubt.

## Bekommen Ausländer einen Immobilienkredit?

Das Gesetz verbietet Banken nicht, Ausländern Kredite zu geben, und Einschränkungen nach Staatsangehörigkeit gibt es in den Vorschriften nicht. Aber jede Bank entscheidet selbst. In der Praxis:

- Viele Banken arbeiten nur mit Menschen, die in der Türkei leben, und verlangen die Aufenthaltskarte.
- Ihr Einkommen weisen Sie mit übersetzten Unterlagen nach: Bescheinigung des Arbeitgebers, Kontoauszüge, Kreditauskunft.
- Die Bank kann ohne Angabe von Gründen ablehnen. Holen Sie deshalb zuerst ihre schriftliche Antwort ein und leisten Sie danach die Anzahlung.

## Wie viel eine Bank verleihen darf

Die Obergrenze legt die Bankenaufsicht BDDK fest. Sie hängt vom Gutachterwert der Wohnung und von der Energieklasse des Gebäudes ab:

| Gutachterwert der Wohnung | Klasse A und B | Klasse C | Übrige |
| bis 5 Mio.\u00a0₺ (${c.eur(5e6)}) | 90\u00a0% | 80\u00a0% | 70\u00a0% |
| 5–7 Mio.\u00a0₺ (${c.eur(7e6)}) | 80\u00a0% | 70\u00a0% | 60\u00a0% |
| 7–10 Mio.\u00a0₺ (${c.eur(10e6)}) | 70\u00a0% | 60\u00a0% | 50\u00a0% |
| 10–20 Mio.\u00a0₺ (${c.eur(20e6)}) | 50\u00a0% | 40\u00a0% | 30\u00a0% |
| über 20 Mio.\u00a0₺ | 40\u00a0% | 30\u00a0% | 20\u00a0% |

Besitzt die Familie schon zwei oder mehr Wohnungen, werden diese Anteile um 75\u00a0% gekürzt. Eine Bank kann auch weniger geben: Ausländern bietet man meist 50 bis 70\u00a0% des Gutachterwerts an.

## Unterlagen

- Reisepass mit Übersetzung, Steuernummer, Aufenthaltskarte, falls vorhanden.
- Ein Konto bei der Bank, die den Kredit gibt.
- Einkommensnachweis und Kontoauszüge für 3 bis 6 Monate, alles mit beglaubigter Übersetzung.
- Ein Wertgutachten. Für einen Immobilienkredit ist es Pflicht, die Bank bestellt es selbst.
- Tapu, İskan und DASK-Police.

Für einen Neubau ohne İskan ist ein Kredit schwer zu bekommen.

## Was statt eines Kredits möglich ist

**Ratenzahlung beim Bauträger.** Meist ohne Zinsen und bis zur Fertigstellung des Hauses. Anzahlung und Laufzeit sind in jedem Projekt anders. Sie brauchen keine Bank, keinen Einkommensnachweis und keine Aufenthaltserlaubnis. Ein Projekt finden Sie unter [Neubau](${R.complexes}).

**Ein Kredit im eigenen Land.** Manchmal ist es günstiger, die eigene Immobilie zu Hause zu beleihen und mit eigenem Geld zu kommen.

**Eine kleinere Wohnung.** Ein Studio oder eine 1+1 ohne Kredit ist oft besser als eine 2+1, die man dreimal bezahlt. Preise nach Stadtteilen finden Sie für [Alanya](/de/turkey/alanya/sale/apartments/) und [Antalya](/de/turkey/antalya/sale/apartments/).

## Kredit und Staatsbürgerschaft

Für die Staatsbürgerschaft brauchen Sie 400.000\u00a0$ eigenes Geld. Der Kredit zählt nicht: Kostet eine Wohnung 600.000\u00a0$ und gibt die Bank 200.000\u00a0$, werden 400.000\u00a0$ angerechnet.
`,
    faq: [
      { q: "Bekommen Ausländer in der Türkei einen Immobilienkredit?", a: "Ja, ein Verbot gibt es nicht, aber jede Bank entscheidet selbst. Meist verlangen Banken eine Aufenthaltserlaubnis, nachgewiesenes Einkommen und viel Eigenkapital. Holen Sie vor der Anzahlung eine schriftliche Antwort ein." },
      { q: "Wie hoch sind die Zinsen für Immobilienkredite in der Türkei?", a: "Ende Dezember 2026 von 2,84 bis 2,99\u00a0% im Monat bei 10 Jahren. Mit Zinseszins sind das etwa 40\u00a0% im Jahr." },
      { q: "Wie viel Eigenkapital braucht man?", a: "Meist 30 bis 50\u00a0% des Gutachterwerts. Je teurer die Wohnung und je niedriger die Energieklasse des Gebäudes, desto mehr zahlen Sie am Anfang." },
      { q: "Was ist der Unterschied zwischen Ratenzahlung und Kredit?", a: "Einen Kredit gibt die Bank, mit Zinsen und Prüfung Ihres Einkommens. Ratenzahlung bietet der Bauträger an, meist ohne Zinsen und bis zur Fertigstellung, ohne Einkommensnachweis." },
      { q: "Kann man den Kredit vorzeitig zurückzahlen?", a: "Ja. Bei einem Kredit mit festem Zins darf die Bank dafür bis zu 2\u00a0% des vorzeitig zurückgezahlten Betrags verlangen." },
      { q: "Kann man einen Kredit in Euro bekommen?", a: "Wer in der Türkei lebt, nicht: Solche Kredite gibt es nur in Lira. Einzelne Banken bieten Nichtansässigen einen Fremdwährungskredit an, das ist aber selten. Fragen Sie direkt bei der Bank." },
    ],
    sources: [S.ltv, S.ltvSecond, S.mortgageForeign, S.mortgageLawyer],
    links: [["Neubau mit Ratenzahlung", R.complexes], ["Wohnungen bis 100.000\u00a0€", "/de/turkey/sale/apartments/price-to-100000/"], ["Nebenkosten beim Kauf", G("costs")], ["Kauf Schritt für Schritt", R.guide]],
  }),
};

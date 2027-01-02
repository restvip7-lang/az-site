// German texts of the price pages: the same facts as in prices/ru.ts and prices/en.ts.
import { routes } from "../routes";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR } from "../prices/market";
import type { Cell, PlaceRow, PriceCtx, PriceTexts, SeaRow } from "../prices/index";
import type { PriceCity, PriceSlug } from "../prices/slugs";
import { eur, layoutDe, price, propsN, times } from "./cities";

const R = routes("de");
const pct = (n: number) => `${Math.abs(n).toLocaleString("de-DE")}\u00a0%`;
const some = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const about = (c: Cell | null) => (c ? `${c.from ? "ab" : "etwa"} ${eur(c.eur)}` : null);
const num = (n: number) => n.toLocaleString("de-DE");

const inBoth = (c: PriceCtx, k: "one" | "two", what: string) => {
  const { alanya: a, antalya: b } = c.city;
  return a[k] && b[k] && `${what} kostet meist etwa ${eur(a[k].eur)} in Alanya und etwa ${eur(b[k].eur)} in Antalya.`;
};
const layouts = (c: PriceCtx) => c.layouts.slice(0, 3).map((r) => `${layoutDe(r.layout)} etwa ${eur(r.median)}`).join(", ");
const spread = (c: PriceCtx) =>
  c.low && c.high && `Am günstigsten ist der Quadratmeter ${c.low.in} mit etwa ${eur(c.low.m2!)}, am teuersten ${c.high.in} mit etwa ${eur(c.high.m2!)}: das ist das ${times(c.high.m2!, c.low.m2!)}-Fache.`;
const sea = (rows: SeaRow[], where: string) =>
  rows.length > 0 && `${where} kostet der Quadratmeter bis 500\u00a0m vom Meer meist etwa ${eur(rows[0].m2)}, weiter als 2,5\u00a0km entfernt etwa ${eur(rows[rows.length - 1].m2)}.`;
const cheapest = (rows: PlaceRow[]) => [...rows].filter((r) => r.one && !r.one.from).sort((a, b) => a.one!.eur - b.one!.eur).slice(0, 3);
const costs = (c: PriceCtx) =>
  c.costs && `Zum Preis einer bezugsfertigen Wohnung für ${eur(c.costs.price)} kommen etwa ${num(Math.round(c.costs.min / 100) * 100)} bis ${eur(Math.round(c.costs.max / 100) * 100)} hinzu. Darin enthalten sind die Tapu-Gebühr von 4\u00a0%, die Leistungen des Grundbuchamts, Dolmetscher, Versicherung und die Anmeldung von Wasser und Strom.`;
const falling = () => ({
  q: "Fallen die Immobilienpreise in der Türkei?",
  a: `Auf dem Preisschild nicht. Nach dem Index der türkischen Zentralbank wurden Wohnungen im Jahr bis November 2026 in Lira um ${pct(INDEX_YEAR.turkey)} teurer, in Euro um etwa ${pct(INDEX_YEAR_EUR)}. Die Inflation in der Türkei ist höher, deshalb sind die Preise nach Abzug der Inflation um ${pct(INDEX_YEAR.real)} gesunken. Darum ist in den Nachrichten mal von steigenden und mal von fallenden Preisen die Rede.`,
});
const forecast = (c: PriceCtx) => ({
  q: `Wie entwickeln sich die Immobilienpreise in der Türkei ${c.year + 1}?`,
  a: "Prognosen geben wir nicht ab: Niemand kennt den künftigen Lira-Kurs und die Inflation, und davon hängen die Preise am stärksten ab. Den Markt können Sie selbst verfolgen: Jeden Monat veröffentlicht die Zentralbank ihren Hauspreisindex und das Statistikamt TÜİK die Zahl der Verkäufe. Die Links und die neuesten Zahlen stehen in der Übersicht auf dieser Seite.",
});
const extra = (c: PriceCtx) => c.costs && { q: "Wie viel Geld brauche ich zusätzlich zum Kaufpreis?", a: `${costs(c)} Den genauen Betrag für Ihren Preis zeigt der Rechner in unserem Ratgeber für Käufer. Maklerprovision, Möbel und die Mehrwertsteuer des Bauträgers kommen gesondert hinzu.` };
const qa = (...x: ({ q: string; a: string } | false | null | undefined | 0 | "")[]) => x.filter((i): i is { q: string; a: string } => !!i && !!i.a);

const method = `
## So berechnen wir die Preise

- **Der typische Preis** ist die Mitte der Spanne: Die Hälfte solcher Wohnungen kostet weniger, die andere Hälfte mehr. Eine einzelne teure Wohnung verändert ihn nicht.
- **Der durchschnittliche Quadratmeterpreis** wird aus bezugsfertigen Wohnungen mit festem Preis berechnet. Projekte von Bauträgern sind nicht enthalten.
- **Der Ab-Preis eines Projekts** ist der Preis der kleinsten Wohnung in der Wohnanlage.
- Preise in Dollar rechnen wir zum Kurs der Europäischen Zentralbank in Euro um.
- Es sind die Angebotspreise aus dem AZPO-Katalog. Der endgültige Preis wird mit dem Verkäufer vereinbart.
- Ein Strich bedeutet: Es gibt zu wenige Angebote für eine Berechnung.
`;

const costPart = (c: PriceCtx) => c.costs && `
## Was zum Kaufpreis hinzukommt

${costs(c)}

Danach zahlen Sie das monatliche Hausgeld (Aidat) für die Pflege der Anlage und einmal im Jahr die Grundsteuer.

[Nebenkosten berechnen](${R.guidePage("costs")}#calc) · [Hausgeld und Nebenkosten](${R.guidePage("aidat")}) · [Steuern](${R.guidePage("taxes")})
`;

const home: PriceTexts = (c) => {
  const { alanya: a, antalya: b } = c.city;
  const second = a.one && a.two && !a.two.from && a.two.eur - a.one.eur;
  const houses = c.places.filter((p) => p.house).map((p) => `etwa ${eur(p.house!)} ${p.in}`);
  const low = [...cheapest(c.places), ...c.places.filter((p) => p.one?.from)].slice(0, 3);
  return {
    title: `Immobilienpreise in der Türkei ${c.year}: Wohnung und Haus`,
    description: `Was kostet eine Wohnung oder ein Haus in der Türkei ${c.year}: Preise nach Stadt, Stadtteil und Zimmerzahl, Villen und Quadratmeterpreise. Was Ihr Budget hergibt.`,
    h1: "Immobilienpreise in der Türkei",
    lead: some(
      c.median && `Eine typische bezugsfertige Wohnung kostet etwa ${eur(c.median)}.`,
      inBoth(c, "one", "Eine Wohnung mit einem Schlafzimmer (1+1, also 2 Zimmer)"),
      `Die Preise sind aus dem AZPO-Katalog berechnet, Stand ${c.date}, und ändern sich mit ihm.`,
    ),
    body: `
## Wovon der Preis abhängt

- **Stadt und Stadtteil.** ${some(a.m2 && b.m2 && `Ein Quadratmeter kostet in Antalya im Durchschnitt ${eur(b.m2)}, in Alanya ${eur(a.m2)}.`, "Innerhalb einer Stadt kann der Unterschied zwischen den Stadtteilen noch größer sein.")}
- **Das Meer.** ${some(sea(c.sea.antalya, "In Antalya"), sea(c.sea.alanya, "In Alanya")) || "Je näher der Strand, desto teurer der Quadratmeter."}
- **Ein zweites Schlafzimmer.** ${second ? `In Alanya liegt zwischen einer typischen 1+1 und einer 2+1 ein Unterschied von etwa ${eur(second)}.` : "Je größer die Wohnung, desto günstiger der einzelne Quadratmeter."}
- **Die Wohnanlage.** Pool, Sicherheitsdienst und Fitnessraum erhöhen den Preis und auch das Hausgeld.
- **Bezugsfertig oder im Bau.** Bauträger nennen einen Ab-Preis: Er gilt für die kleinste Wohnung der Anlage. Mit einer fertigen 2+1 lässt er sich nicht vergleichen.

[Stadtteile von Antalya auf der Karte](${R.areas}) · [Preise in Alanya nach Stadtteilen](${R.pricesCity("alanya")}) · [Preise in Antalya nach Stadtteilen](${R.pricesCity("antalya")})
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: "Was kostet eine Wohnung in der Türkei?",
        a: some(
          `Stand ${c.date} kostet eine typische bezugsfertige Wohnung im AZPO-Katalog etwa ${eur(c.median)}.`,
          c.range && `Acht von zehn Wohnungen kosten zwischen ${eur(c.range[0])} und ${eur(c.range[1])}.`,
          c.flats.avgM2 && `Der durchschnittliche Quadratmeterpreis beträgt ${eur(c.flats.avgM2)}.`,
        ),
      },
      {
        q: "Was kostet eine 2-Zimmer- oder 3-Zimmer-Wohnung?",
        a: some("In der Türkei heißt eine Wohnung mit einem Schlafzimmer 1+1 (Schlafzimmer und Wohnzimmer mit Küche, nach deutscher Zählung 2 Zimmer), mit zwei Schlafzimmern 2+1 (3 Zimmer).", inBoth(c, "one", "Eine 1+1"), inBoth(c, "two", "Eine 2+1")),
      },
      c.houses && {
        q: "Was kostet ein Haus oder eine Villa in der Türkei?",
        a: some(`Der typische Preis eines Hauses oder einer Villa in unserem Katalog liegt zurzeit bei etwa ${eur(c.houses.middle)}, die günstigsten gibt es ab ${price(c.houses.from)}.`, houses.length > 1 && `Nach Städten: ${houses.join(", ")}.`),
      },
      low.length > 1 && {
        q: "Wo in der Türkei sind Wohnungen am günstigsten?",
        a: some(`Nach dem typischen Preis einer 1+1: ${low.map((p) => `${about(p.one)} ${p.in}`).join(", ")}.`, low.some((p) => p.one!.from) && "Ab-Preise gelten für Wohnanlagen im Bau."),
      },
      extra(c),
      falling(),
      forecast(c),
      {
        q: "Ab welchem Preis sind Aufenthaltserlaubnis und Staatsbürgerschaft möglich?",
        a: `Für die Aufenthaltserlaubnis muss die Wohnimmobilie laut Tapu mindestens 200.000\u00a0$ wert sein, für die Staatsbürgerschaft sind es 400.000\u00a0$. Im AZPO-Katalog gibt es ${propsN(c.permit)} ab 200.000\u00a0$ und ${propsN(c.citizen)} ab 400.000\u00a0$. Neben dem Preis gelten weitere Bedingungen, die wir vor der Anzahlung prüfen.`,
      },
    ),
  };
};

const CITY: Record<PriceCity, { name: string; meter: string }> = {
  alanya: { name: "Alanya", meter: "mahmutlar" },
  antalya: { name: "Antalya", meter: "konyaalti" },
};

const city = (slug: PriceCity): PriceTexts => (c) => {
  const { name, meter } = CITY[slug];
  const row = c.city[slug];
  const other = c.city[slug === "alanya" ? "antalya" : "alanya"];
  const share = FOREIGN_PART.now.alanya / FOREIGN_PART.now.turkey;
  const low = cheapest(c.places);
  const known = c.places.find((p) => p.key === meter);
  return {
    title: `Immobilienpreise ${name} ${c.year}: Stadtteile, Preis pro m²`,
    description: `Was Wohnungen und Villen in ${name} kosten: Preise nach Stadtteilen, 1+1 und 2+1, pro Quadratmeter und am Meer. Was Ihr Budget hergibt. Aktualisiert ${c.year}.`,
    h1: `Immobilienpreise in ${name}`,
    lead: some(
      c.layouts.length > 0 && `Typische Preise: ${layouts(c)}.`,
      row.m2 && `Ein Quadratmeter kostet im Durchschnitt ${eur(row.m2)}.`,
      `Die Preise sind aus dem AZPO-Katalog berechnet, Stand ${c.date}, und ändern sich mit ihm.`,
    ),
    body: `
## Wo es günstiger und wo es teurer ist

${some(spread(c), low.length > 1 && `Die günstigsten typischen Wohnungen 1+1: ${low.map((p) => `etwa ${eur(p.one!.eur)} ${p.in}`).join(", ")}.`)}

${row.m2 && other.m2 ? `Zum Vergleich: In ${CITY[slug === "alanya" ? "antalya" : "alanya"].name} kostet ein Quadratmeter im Durchschnitt ${eur(other.m2)}. ` : ""}${slug === "alanya"
  ? `Alanya ist bei ausländischen Käufern auch der beliebteste Ort: In den ersten ${FOREIGN_PART.months} Monaten ${FOREIGN_PART.year} entfielen ${Math.round(share * 100)}\u00a0% aller in der Türkei an Ausländer verkauften Wohnungen auf Alanya.`
  : "Lara und Altıntaş zählen wir getrennt von ihren Gemeinden: Die Preise unterscheiden sich dort deutlich von den Nachbarvierteln."}

${slug === "antalya" ? `[Stadtteile von Antalya auf der Karte](${R.areas}) · ` : ""}[Alle Wohnungen in ${name}](/de/turkey/${slug}/sale/apartments/)

## Was Wohnen am Meer kostet

${sea(c.sea[slug], `In ${name}`) || "Je näher der Strand, desto teurer der Quadratmeter."} Prüfen Sie die Entfernung vor dem Kauf auf der Karte: In Anzeigen steht sie oft als Luftlinie, der Fußweg kann länger sein.
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: `Was kostet eine Wohnung in ${name}?`,
        a: some(
          `Stand ${c.date} kostet eine typische bezugsfertige Wohnung in ${name} etwa ${eur(c.median)}.`,
          c.layouts.length > 0 && `Nach Zimmerzahl: ${layouts(c)}.`,
          c.range && `Acht von zehn Wohnungen kosten zwischen ${eur(c.range[0])} und ${eur(c.range[1])}.`,
        ),
      },
      known?.m2 && {
        q: `Wie hoch ist der Quadratmeterpreis ${known.in}?`,
        a: some(`Bei bezugsfertigen Wohnungen etwa ${eur(known.m2)}.`, row.m2 && `Der Durchschnitt für ${name} liegt bei ${eur(row.m2)}.`, known.one && !known.one.from && `Eine typische 1+1 ${known.in} kostet etwa ${eur(known.one.eur)}.`),
      },
      c.houses && {
        q: `Was kostet ein Haus oder eine Villa in ${name}?`,
        a: `Der typische Preis liegt bei etwa ${eur(c.houses.middle)}, die günstigsten gibt es ab ${price(c.houses.from)}. Im Katalog finden Sie zurzeit ${propsN(c.houses.n)}.`,
      },
      low.length > 1 && { q: `Wo in ${name} sind Wohnungen am günstigsten?`, a: `Nach dem typischen Preis einer 1+1: ${low.map((p) => `etwa ${eur(p.one!.eur)} ${p.in}`).join(", ")}. ${some(spread(c))}` },
      c.sea[slug].length > 0 && { q: `Wie viel teurer sind Wohnungen am Meer in ${name}?`, a: `${some(sea(c.sea[slug], `In ${name}`))} Pro Quadratmeter ist das das ${times(c.sea[slug][0].m2, c.sea[slug][c.sea[slug].length - 1].m2)}-Fache. Wir rechnen mit der Entfernung, die in den Angeboten steht.` },
      extra(c),
      {
        q: `Kann man in ${name} eine Wohnung für weniger als 100.000\u00a0€ kaufen?`,
        a: `Ja. Im Katalog gibt es zurzeit ${propsN(c.upTo(100_000))} bis 100.000\u00a0€ und ${num(c.upTo(150_000))} bis 150.000\u00a0€. Für eine Aufenthaltserlaubnis reicht ein solcher Preis nicht: Dafür braucht es mindestens 200.000\u00a0$ in der Tapu.`,
      },
      {
        q: `Wie haben sich die Preise in ${name} in einem Jahr verändert?`,
        a: `Die türkische Zentralbank zählt Antalya zusammen mit den Nachbarprovinzen Burdur und Isparta. Im Jahr bis November 2026 wurden Wohnungen dort in Lira um ${pct(INDEX_YEAR.antalya)} teurer. In derselben Zeit stieg der Euro gegenüber der Lira um ${pct(EURO_YEAR)}, in Euro beträgt der Anstieg also etwa ${pct(INDEX_YEAR_EUR)}.`,
      },
    ),
  };
};

export const DE_PRICES: Record<PriceSlug, PriceTexts> = { "": home, alanya: city("alanya"), antalya: city("antalya") };

// German texts of the landings across all property types, the same structure as in ../landings.ts.
import type { Landing } from "../landings";
import { CITIZEN_RULES_DE, CITIZEN_SEVERAL_DE, CITIZEN_TERM_DE, CITIZEN_VALUE_DE, RESIDENCE_CLOSED_DE, RESIDENCE_FAMILY_DE, RESIDENCE_PRICE_DE } from "./legal";

export const LANDINGS_DE: Record<string, Landing> = {
  exclusive: {
    title: "Warum es diese Immobilien nur bei AZPO gibt",
    lead: (n, from) => `Nur bei AZPO: ${n}${from}. Wir verkaufen im Auftrag des Eigentümers oder als Eigentümer. Wo es Vergleichbares gibt, stehen neben unserem Preis die Preise ähnlicher Wohnungen in derselben Wohnanlage.`,
    description: (n, from) => `Exklusiv bei AZPO: ${n}${from}. Vertrag mit dem Eigentümer oder eigene Immobilie, mit Preisvergleich zu ähnlichen Wohnungen in derselben Wohnanlage.`,
    empty: "Hier erscheinen Immobilien, die nur AZPO verkauft: im Auftrag des Eigentümers oder aus eigenem Bestand.",
    facts: [
      ["Vertrag mit dem Eigentümer", "nur AZPO verkauft: Preis, Besichtigungen und Angebote klären wir direkt mit dem Eigentümer"],
      ["Eigene Immobilien", "manche Wohnungen findet das Unternehmen zu einem guten Preis, kauft sie und verkauft sie selbst"],
      ["Preis im Vergleich", "auf der Seite der Immobilie steht, was andere für ähnliche Wohnungen in derselben Wohnanlage verlangen"],
      ["Prüfung vor der Anzahlung", "AZPO-Juristen prüfen Tapu, Schulden und Belastungen, bevor Sie zahlen"],
    ],
    service: "due-diligence",
    serviceLabel: "So prüfen wir",
    text: [
      { h: "Was ein Exklusivobjekt ist", p: ["Eine Wohnung, eine Villa oder Gewerberäume, die nur AZPO verkauft. Der Eigentümer hat mit uns einen Vertrag geschlossen, und andere Agenturen bieten die Immobilie nicht an. Oder das Unternehmen hat sie selbst gekauft und verkauft sie nun als Eigentümer."] },
      { h: "Warum das für Käufer gut ist", p: ["Es gibt einen Preis, den der Eigentümer festlegt und den keine Zwischenhändler ändern. Auf Ihr Angebot antwortet der Eigentümer selbst, ohne eine Kette von Agenturen. Und wir wissen als Erste, ob die Immobilie noch frei ist, deshalb zeigen wir nichts, was schon verkauft ist."] },
      { h: "So lesen Sie den Preisvergleich", p: ["Auf der Seite der Immobilie steht eine Tabelle: unser Preis und die Preise ähnlicher Wohnungen in derselben Wohnanlage aus öffentlichen Anzeigen. Daneben sind Fläche, Etage, Möbel und Aussicht angegeben, damit der Vergleich fair ist. Gibt es keinen Preisvorteil, zeigen wir die Tabelle nicht."] },
      { h: "So kaufen Sie", p: ["Wählen Sie eine Immobilie und schreiben Sie dem Experten. Er vereinbart mit dem Eigentümer eine Besichtigung, vor Ort oder per Video. Vor der Anzahlung prüfen AZPO-Juristen Tapu, Schulden und Belastungen, danach unterschreiben beide Seiten den Vertrag und der Eigentümerwechsel wird im Grundbuchamt eingetragen."] },
    ],
    cta: "Erfahren Sie als Erste von neuen Exklusivobjekten",
    ctaSub: "Solche Immobilien sind schnell verkauft. Hinterlassen Sie Kontakt und Budget: Ein AZPO-Experte schickt Ihnen neue Objekte, bevor sie in der Werbung erscheinen.",
    faq: [
      { q: "Was bedeutet „exklusiv bei AZPO“?", a: "Diese Immobilie verkauft nur AZPO: Der Eigentümer hat mit dem Unternehmen einen Vertrag geschlossen, oder AZPO hat die Immobilie selbst gekauft. Bei anderen Agenturen können Sie sie nicht kaufen." },
      { q: "Warum kann der Preis niedriger sein als in ähnlichen Anzeigen?", a: "Zwischen Käufer und Eigentümer steht keine Kette von Agenturen, und einen Teil der Immobilien kauft AZPO selbst zu einem guten Preis. Ist eine Immobilie wegen der Etage oder der Aussicht günstiger, schreiben wir das offen auf ihre Seite." },
      { q: "Woher kommen die Preise im Vergleich?", a: "Aus öffentlichen Verkaufsanzeigen in derselben Wohnanlage mit demselben Grundriss. Bei jeder Tabelle steht das Datum der Prüfung. Es sind Angebotspreise, keine tatsächlichen Kaufpreise." },
      { q: "Kann man verhandeln?", a: "Ja. AZPO spricht direkt mit dem Eigentümer, deshalb bekommen Sie schnell eine Antwort auf Ihr Angebot." },
    ],
  },
  citizenship: {
    title: "Bedingungen des Staatsbürgerschaftsprogramms",
    facts: [
      ["ab 400.000\u00a0$", "Preis in der Tapu: eine fertige Immobilie oder mehrere, die Beträge werden addiert"],
      ["3 Jahre", "so lange verpflichten Sie sich, nicht zu verkaufen"],
      ["Die ganze Familie", "Ehepartner und Kinder unter 18 Jahren erhalten die Staatsbürgerschaft zusammen mit dem Investor"],
      ["ab 8 Monaten", "so lange dauert es meist bis zum Pass; eine genaue Frist nennt das Gesetz nicht"],
    ],
    service: "citizenship",
    serviceLabel: "Mehr zum Programm",
    cta: "Wir finden eine Immobilie für die Staatsbürgerschaft",
    ctaSub: "Nennen Sie uns Budget und Familiengröße: Ein AZPO-Experte schickt Ihnen geeignete Immobilien und erklärt die Schritte.",
    faq: [
      { q: "Wie schnell bekommt man die türkische Staatsbürgerschaft durch Immobilienkauf?", a: `Die Staatsbürgerschaft durch Investition ist der schnellste Weg, eine Mindestaufenthaltszeit gibt es nicht. ${CITIZEN_TERM_DE}` },
      { q: "Gibt es Anforderungen an die Immobilie?", a: CITIZEN_RULES_DE },
      { q: "Kann man mehrere Wohnungen für zusammen 400.000\u00a0$ kaufen?", a: CITIZEN_SEVERAL_DE },
      { q: "Wird der Wert der Immobilie geprüft?", a: CITIZEN_VALUE_DE },
      { q: "Muss ich meine bisherige Staatsangehörigkeit aufgeben?", a: "Die Türkei verlangt das nicht. Deutschland lässt Mehrstaatigkeit seit dem 27. Juni 2024 zu. In Österreich und anderen Ländern können strengere Regeln gelten, klären Sie das deshalb vor dem Antrag bei den Behörden Ihres Landes." },
    ],
    skip: /Staatsbürgerschaft/i,
  },
  "residence-permit": {
    title: "Aufenthaltserlaubnis durch Immobilienkauf",
    facts: [
      ["ab 200.000\u00a0$", "Preis der Wohnimmobilie in der Tapu: in allen Städten für Käufe seit dem 16.10.2023"],
      ["Prüfung vor der Anzahlung", "wir prüfen das Viertel: Manche waren für neue Aufenthaltserlaubnisse gesperrt"],
      ["Für die Familie", "Ehepartner und Kinder erhalten die Aufenthaltserlaubnis mit derselben Immobilie, wenn sie als Miteigentümer in der Tapu stehen"],
      ["Verlängerung", "die Aufenthaltserlaubnis ist befristet und wird verlängert, solange Ihnen die Immobilie gehört"],
    ],
    service: "residence-permit",
    serviceLabel: "So erhalten Sie die Aufenthaltserlaubnis",
    cta: "Wir finden eine Immobilie für die Aufenthaltserlaubnis",
    ctaSub: "Nennen Sie uns Budget und Stadt: Ein AZPO-Experte schickt Ihnen geeignete Immobilien und prüft sie vor der Anzahlung.",
    faq: [
      { q: "Was muss eine Immobilie für die türkische Aufenthaltserlaubnis kosten?", a: RESIDENCE_PRICE_DE },
      { q: "Welche Viertel von Alanya sind für Aufenthaltserlaubnisse gesperrt?", a: RESIDENCE_CLOSED_DE },
      { q: "Kann meine Familie mit meiner Immobilie eine Aufenthaltserlaubnis erhalten?", a: RESIDENCE_FAMILY_DE },
      { q: "Darf man mit dieser Aufenthaltserlaubnis in der Türkei arbeiten?", a: "Nein. Die Aufenthaltserlaubnis durch Immobilienbesitz gibt Ihnen das Recht, im Land zu leben; zum Arbeiten brauchen Sie eine eigene Arbeitserlaubnis." },
      { q: "Muss man für den Antrag in die Türkei reisen?", a: "Der Kauf lässt sich aus der Ferne per Vollmacht abwickeln, den Termin bei der Migrationsbehörde nimmt man aber in der Regel persönlich wahr." },
    ],
  },
  investment: {
    title: "So wählen wir Immobilien zur Kapitalanlage aus",
    facts: [
      ["Wertsteigerung", "Lage und Baufortschritt: Zu Beginn sind die Preise der Bauträger niedriger"],
      ["Mieteinnahmen", "Nachfrage von Mietern das ganze Jahr über, nicht nur in der Saison"],
      ["Wiederverkauf", "Immobilien, die sich später leichter verkaufen lassen"],
      ["Prüfung", "jede Immobilie wird vor der Anzahlung rechtlich geprüft"],
    ],
    service: "due-diligence",
    serviceLabel: "So prüfen wir Immobilien",
    cta: "Wir finden eine Immobilie als Kapitalanlage",
    ctaSub: "Nennen Sie uns Budget und Ziel: Mieteinnahmen, Wiederverkauf oder ein späterer Umzug. Ein AZPO-Experte schickt Ihnen eine Auswahl.",
    faq: [
      { q: "Wie wählt AZPO Immobilien zur Kapitalanlage aus?", a: "AZPO-Experten achten auf mögliche Wertsteigerung und Mieteinnahmen: Lage, Wiederverkäuflichkeit und Baufortschritt." },
      { q: "Kann man schon während der Bauzeit kaufen?", a: "Ja. Viele Bauträger verkaufen Wohnungen während der Bauzeit mit Ratenzahlung bis zur Fertigstellung. Die Bedingungen des konkreten Projekts bestätigt Ihnen ein AZPO-Experte." },
    ],
  },
  hot: {
    title: "So funktionieren die Top-Angebote",
    facts: [
      ["Auswahl der Experten", "Immobilien, die AZPO-Experten als die derzeit vorteilhaftesten ausgewählt haben"],
      ["Die Auswahl ändert sich", "solche Immobilien sind schnell verkauft, die Liste wird oft aktualisiert"],
      ["Bedingungen sofort", "ein Experte bestätigt den aktuellen Preis und die Verfügbarkeit"],
    ],
    cta: "Erfahren Sie von neuen Top-Angeboten",
    ctaSub: "Hinterlassen Sie Ihren Kontakt: Ein AZPO-Experte nennt Ihnen die Bedingungen und schickt neue Angebote, sobald sie erscheinen.",
    faq: [
      { q: "Was ist ein Top-Angebot?", a: "Eine Immobilie, die AZPO-Experten als eines der derzeit besten Angebote ausgewählt haben, zum Beispiel wegen eines gesenkten Preises oder besonderer Bedingungen vom Bauträger oder Eigentümer." },
      { q: "Warum soll ich die Bedingungen beim Experten erfragen?", a: "Top-Angebote sind schnell verkauft, und die Bedingungen können sich ändern. Ein Experte bestätigt Ihnen Preis und Verfügbarkeit der konkreten Immobilie." },
    ],
  },
};

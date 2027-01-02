// German texts of the area guides: the same facts as in areas/ru.ts and areas/en.ts.
import type { AreaGuide, AreaHub } from "../areas/index";
import type { AreaSlug } from "../areas/slugs";

const PERMIT = "2026 berichtete die Presse, dass Anträge aus den gesperrten Vierteln wieder angenommen werden, ein offizielles Dokument haben wir aber nicht gefunden. Deshalb prüfen wir die Adresse vor der Anzahlung.";

export const DE_AREA_GUIDES: Record<AreaSlug, AreaGuide> = {
  konyaalti: {
    short: "Sieben Kilometer Kiesstrand, Promenade und Universität. Zum Leben das ganze Jahr.",
    title: "Leben in Konyaaltı, Antalya: Strand, Viertel, Preise",
    description: "Konyaaltı im Überblick: 7\u00a0km Kiesstrand, Liman, Hurma, Gürsu und Uncalı, Fahrzeiten ins Zentrum und zum Flughafen, Aufenthaltserlaubnis, Wohnungspreise.",
    h1: "Konyaaltı: Leben am langen Strand im Westen von Antalya",
    lead: "Konyaaltı wählen Menschen, die das ganze Jahr hier leben möchten: sieben Kilometer Strand mit Promenade, eine Universität mit Klinik, Parks und Geschäfte in der Nähe. Wohnungen kosten mehr als in Kepez oder Altıntaş, und der Flughafen liegt am anderen Ende der Stadt.",
    fits: [
      "Wer das ganze Jahr am Meer leben möchte, nicht nur im Sommer",
      "Familien: Promenade, Radwege, Parks und die Universitätsklinik",
      "Wer sich mit anderen Ausländern in der Nähe wohler fühlt: Hier leben viele",
    ],
    mind: [
      "Der Strand ist kiesig und wird schnell tief",
      "Der Flughafen ist etwa 22\u00a0km entfernt, quer durch die Stadt",
      "Keine Straßenbahn im Bezirk, die neue Linie ist erst geplant",
      "Hurma, Liman und Sarısu wurden 2022 für Aufenthaltserlaubnisse gesperrt",
    ],
    body: `
## Die Viertel von Konyaaltı
Der Bezirk nimmt den Westen der Stadt ein: von den Klippen am Antalya-Museum bis zum Hafen und weiter in die Berge. Hier leben etwa 196.000 Menschen. Die Häuser ziehen sich am Meer entlang, und die Viertel unterscheiden sich stark.

- **Gürsu, Altınkum und Arapsuyu.** Am nächsten zum Anfang des Strandes und zum Zentrum. Häuser aus allen Jahren, auch alte. Geschäfte, Cafés und Bushaltestellen in der Nähe.
- **Liman und Hurma.** Der westliche Teil am Hafen und an den Bergen. Viele Wohnanlagen mit Pool, hier leben die meisten Ausländer.
- **Uncalı.** Ein Wohnviertel ein paar Kilometer vom Meer, neben der Universität. Kaum Touristen.
- **Sarısu.** Der äußerste Rand der Stadt am Fuß der Berge, hinter dem Hafen.

## Strand und Meer
Der Strand zieht sich etwa 7\u00a0km vom Hafen bis zu den Klippen. Er ist kiesig und wird schnell tief, Kinder sind mit Badeschuhen und nah am Ufer besser aufgehoben. Der Zugang ist kostenlos, einen Teil des Ufers nehmen Cafés und Liegen ein. Der Strand trägt die Blaue Flagge: Wasser und Ufer werden also regelmäßig geprüft.

Am Meer entlang verlaufen Promenade, Radwege und Parks. Hier wird das ganze Jahr spaziert und Sport getrieben.

## Verkehr
Bis zur Altstadt Kaleiçi sind es etwa 10\u00a0km, ohne Stau 20 Minuten mit dem Auto. Zum Flughafen sind es 22\u00a0km und 25 Minuten. Nach Westen führt die Straße direkt nach Kemer.

Die Straßenbahn fährt nicht in den Bezirk. Die nächste Endhaltestelle der Linie T3 liegt am Museum, am Rand des Strandes. Die Stadt plant Linien von Konyaaltı nach Varsak und nach Lara, ein Eröffnungsdatum gibt es aber nicht. Rechnen Sie beim Kauf also nicht damit. Im Bezirk fahren Stadtbusse.

## Einkaufen, Studium, Gesundheit
Der Campus der Akdeniz-Universität und die Universitätsklinik liegen nebenan. Das wichtigste Einkaufszentrum ist 5M Migros, am Strand steht das Antalya Aquarium. Supermarkt und Apotheke sind meist in wenigen Minuten zu erreichen.

## Aufenthaltserlaubnis: welche Viertel zu prüfen sind
2022 sperrte die Migrationsbehörde Hurma, Liman und Sarısu für neue Aufenthaltserlaubnisse: Der Ausländeranteil war dort zu hoch geworden. Andere Viertel von Konyaaltı stehen nicht auf dieser Liste. ${PERMIT}

Die Wohnung selbst muss laut Tapu mindestens 200.000\u00a0$ kosten. Mehr dazu auf der Seite [Aufenthaltserlaubnis durch Immobilienkauf](/de/services/residence-permit/).`,
    faq: [
      { q: "Ist der Strand von Konyaaltı sandig oder kiesig?", a: "Kiesig. Der Sandstrand liegt am anderen Ende der Stadt, in Lara: Mit dem Auto fährt man dafür durch das Zentrum." },
      { q: "Konyaaltı oder Lara: Wo lebt man besser?", a: "Konyaaltı hat einen langen kostenlosen Kiesstrand, die Promenade, die Universität und die Berge in der Nähe. Lara hat Sand, Restaurants und Einkaufszentren und liegt näher am Flughafen, aber in einigen Häusern hört man die Flugzeuge. Beide eignen sich zum Leben das ganze Jahr. Vergleichen Sie den Quadratmeterpreis und sehen Sie sich beide an einem Tag an." },
      { q: "Wie weit ist Konyaaltı vom Flughafen Antalya entfernt?", a: "Etwa 22\u00a0km, ohne Stau 25 Minuten mit dem Auto. Zur Hauptverkehrszeit dauert es durch die Stadt länger." },
      { q: "Bekommt man mit einer Wohnung in Liman oder Hurma eine Aufenthaltserlaubnis?", a: "Diese Viertel wurden 2022 für neue Aufenthaltserlaubnisse gesperrt. 2026 berichtete die Presse, dass Anträge wieder angenommen werden, ein offizielles Dokument haben wir aber nicht gefunden. Wir prüfen die genaue Adresse, bevor Sie eine Anzahlung leisten." },
    ],
    sources: ["map", "konyaalti", "people", "tram", "closed", "goc"],
  },

  muratpasa: {
    short: "Das Stadtzentrum und die Altstadt Kaleiçi. Straßenbahn, Geschäfte und Krankenhäuser zu Fuß.",
    title: "Leben in Muratpaşa: Altstadt, Straßenbahn und Preise",
    description: "Muratpaşa, das Zentrum von Antalya: Altstadt Kaleiçi, Straßenbahn zum Flughafen, Badestellen an den Klippen, Viertel zum Wohnen und Wohnungspreise.",
    h1: "Muratpaşa: das Zentrum von Antalya und seine Altstadt",
    lead: "Muratpaşa ist das historische und geschäftliche Zentrum der Stadt: Kaleiçi, der alte Hafen, Straßenbahn, Krankenhäuser und Geschäfte sind zu Fuß erreichbar. Ein Auto braucht man hier nicht. Der östliche Teil des Bezirks, Lara, hat eine eigene Seite.",
    fits: [
      "Wer in der Stadt leben und überall zu Fuß hingehen möchte",
      "Wer nicht Auto fährt: Die Straßenbahn führt zum Flughafen und zum Busbahnhof",
      "Wer auf den Preis achtet: Bestandswohnungen im Zentrum kosten weniger als neue Anlagen am Meer",
    ],
    mind: [
      "Im Sommer ist das Zentrum voll und laut, Parkplätze sind knapp",
      "Viele Häuser sind alt: Prüfen Sie das Gebäude, nicht nur die Unterlagen",
      "Einen großen Sandstrand gibt es im Zentrum nicht, er liegt in Lara",
      "Das Viertel Topçular wurde 2022 für Aufenthaltserlaubnisse gesperrt",
    ],
    body: `
## Die Viertel von Muratpaşa
Muratpaşa hat 55 Viertel und etwa 20\u00a0km Küste, vom Antalya-Museum im Westen bis zur Grenze von Aksu im Osten. Hier leben etwa 509.000 Menschen.

- **Kaleiçi.** Die Altstadt hinter dem Hadrianstor: enge Gassen, kleine Hotels und Restaurants in osmanischen Häusern. Im Sommer ist es laut, Parkplätze gibt es kaum, und Umbauten an alten Häusern muss die Denkmalbehörde genehmigen.
- **Rund um das Zentrum.** Zwischen Kaleiçi und der Straßenbahn: Märkte, das Einkaufszentrum MarkAntalya, Schulen und Krankenhäuser. Hier gibt es die meisten Bestandswohnungen.
- **Die Küste hinter Kaleiçi.** Der Karaalioğlu-Park und die Straßen über den Klippen. Von den Häusern am Rand sieht man die ganze Bucht.
- **Lara.** Der östliche Teil von Muratpaşa mit Sandstrand. Dafür gibt es [eine eigene Seite](/de/blog/area-guides/lara/).

## Meer und Strände im Zentrum
Die Küste im Zentrum ist hoch: Über dem Wasser stehen Klippen, zum Meer führen Treppen hinunter. Der kleine Strand Mermerli liegt am alten Hafen. An den Klippen östlich des Zentrums gibt es städtische Badestellen mit Plattformen, Treppen und Aufzügen: Erenkuş, Erdal İnönü, İnciraltı, Mobil und Konserve Koyu. Sie tragen die Blaue Flagge.

Für Sand und einen flachen Einstieg fährt man nach Lara, für die lange Promenade ins benachbarte Konyaaltı.

## Straßenbahn und Straßen
In keinem anderen Bezirk lebt es sich so leicht ohne Auto. Die Linie T1 durchquert das Zentrum mit den Haltestellen İsmetpaşa, Doğu Garajı und Meydan. Sie bringt Sie ohne Umsteigen zum Flughafen und in der anderen Richtung zum Busbahnhof. Die Linie T3 verbindet das Museum mit Varsak im Norden. Die historische Straßenbahn T2 ist zurzeit außer Betrieb.

Mit dem Auto sind es von Kaleiçi zum Flughafen 15\u00a0km, etwa 25 Minuten.

## Was vor dem Kauf zu prüfen ist
Bei einer Bestandswohnung kommt es auf das Gebäude an. Wir sehen uns Baujahr, Nutzungsgenehmigung (İskan), Zustand von Treppenhaus und Dach, offenes Hausgeld und Umbauten an. In Kaleiçi klären wir auch, was am Haus verändert werden darf. Der Kauf ist Schritt für Schritt unter [So kaufen Sie](/de/guide/) beschrieben.

Das Viertel Topçular kam 2022 auf die Liste der für neue Aufenthaltserlaubnisse gesperrten Viertel. ${PERMIT}`,
    faq: [
      { q: "Kann man das ganze Jahr in Kaleiçi, der Altstadt von Antalya, leben?", a: "Ja, aber es passt nicht zu jedem. Im Sommer sind Restaurants und Touristen unter den Fenstern, Parken ist schwierig, und die Häuser sind alt. Wenn Ihnen Ruhe und Aufzug wichtig sind, suchen Sie 10 bis 15 Gehminuten von der Altstadt entfernt." },
      { q: "Gibt es im Zentrum von Antalya einen Strand?", a: "Es gibt den kleinen Strand Mermerli am alten Hafen und städtische Badeplattformen mit Treppen an den Klippen. Die großen Strände liegen an den Rändern der Stadt: Kies in Konyaaltı, Sand in Lara." },
      { q: "Wie kommt man vom Flughafen ins Zentrum von Antalya?", a: "Mit der Straßenbahn T1A ohne Umsteigen bis zu den Haltestellen im Zentrum oder mit dem Auto: 15\u00a0km, ohne Stau etwa 25 Minuten." },
      { q: "Warum sind die Preise in Muratpaşa so unterschiedlich?", a: "In einem Bezirk gibt es alte Häuser ohne Aufzug, neue Wohnanlagen und Wohnungen über dem Meer. Deshalb zählen wir Lara gesondert und achten im Zentrum auf Alter und Zustand des Hauses." },
    ],
    sources: ["map", "people", "cliffs", "tram", "closed", "goc"],
  },

  lara: {
    short: "Sandstrand, Parks über den Klippen, Restaurants und Einkaufszentren.",
    title: "Leben in Lara, Antalya: Strand, Viertel und Preise",
    description: "Lara im Überblick: Sandstrand und Klippen, Fener, Şirinyalı, Güzeloba und Ermenek, Fluglärm, Fahrzeiten ins Zentrum und Wohnungspreise.",
    h1: "Lara: Sandstrand und gefragte Straßen von Antalya",
    lead: "Lara ist die östliche Küste von Muratpaşa: im Westen Parks über den Klippen, im Osten Sandstrand und Hotels. Zum Flughafen sind es etwa 14\u00a0km. Auch das AZPO-Büro in Antalya liegt hier, im Viertel Fener.",
    fits: [
      "Wer Sandstrand möchte, keinen Kies",
      "Wer oft fliegt: Der Flughafen ist gut 20 Minuten entfernt",
      "Wer Restaurants und Einkaufszentren in der Nähe haben möchte",
    ],
    mind: [
      "Im Juli und August sind Strand und Straßen voll",
      "Keine Straßenbahn, die neue Linie ist erst geplant",
      "In Teilen von Güzeloba und Ermenek hört man nachts Flugzeuge",
      "Im Westen von Lara ist die Küste felsig: Der Sand ist etwa 6\u00a0km entfernt",
    ],
    body: `
## Wo Lara liegt
Lara ist kein eigener Bezirk, sondern der östliche Teil von Muratpaşa. Meist sind damit sechs Viertel gemeint.

- **Şirinyalı und Fener.** Näher am Zentrum: Parks über den Klippen, Restaurants, die Einkaufszentren TerraCity und Laura. In Fener liegt das AZPO-Büro, 650\u00a0m von TerraCity entfernt.
- **Çağlayan und Güzeloluk.** Ruhige Wohnstraßen zwischen Küste und Flughafen.
- **Güzeloba und Ermenek.** Am nächsten zum Sandstrand und zum Flughafen.

Östlich des Strandes liegt **Kundu** mit seinen großen Hotels. Das gehört bereits zum Bezirk Aksu.

## Lara-Strand und Klippen
Das sandige Ufer ist etwa 10\u00a0km lang, den größten Teil nehmen aber Hotels ein. Der kostenlose öffentliche Strand ist etwa 2\u00a0km lang. Das Ufer fällt flach ins Meer ab, deshalb kommen Familien mit Kindern hierher. Im Juli und August ist es voll, im Juni und September ruhiger.

Im Westen von Lara sieht die Küste anders aus: Klippen und städtische Badestellen mit Treppen oder Aufzügen zum Wasser. Dort stürzt der Untere Düden-Wasserfall 40\u00a0m tief direkt ins Meer.

## Verkehr
Von TerraCity sind es 7\u00a0km nach Kaleiçi, etwa 17 Minuten mit dem Auto, und 14\u00a0km und 23 Minuten zum Flughafen. Zum Strand fahren die Busse KL07, KL08 und KL09. Eine Straßenbahn durch Lara nach Kundu ist erst geplant, ohne Eröffnungsdatum.

## Fluglärm
Der Flughafen ist nah, und das sollten Sie berücksichtigen. Nach seinem Lärmaktionsplan liegt der Lärm nachts in Teilen von Güzeloba und Ermenek über 60 dBA. Für Fener und Şirinyalı weist der Plan keine solchen Zonen aus. Wenn Ihnen eine Wohnung gefällt, kommen Sie zur zweiten Besichtigung am Abend und achten Sie auf die Fenster.

## Einkaufen und Gesundheit
Zum Einkaufen fährt man zu TerraCity und Laura, in den Straßen gibt es viele Supermärkte und Cafés. In Lara befindet sich die Privatklinik Anatolia, die großen staatlichen Krankenhäuser liegen näher am Zentrum und in Kepez.`,
    faq: [
      { q: "Lara oder Konyaaltı: Wo lebt man besser?", a: "Lara hat Sand und Restaurants und liegt näher am Flughafen. Konyaaltı hat eine lange Promenade, die Universität, die Berge und weniger Flugzeuge, der Strand ist aber kiesig. Mit kleinen Kindern ist Lara einfacher: Das Meer wird langsam tief." },
      { q: "Hört man in Lara die Flugzeuge?", a: "Das hängt vom Viertel ab. Nachtlärm über 60 dBA wird in Teilen von Güzeloba und Ermenek gemessen. Fener und Şirinyalı liegen außerhalb dieser Zonen." },
      { q: "Ist der Lara-Strand kostenlos?", a: "Etwa 2\u00a0km des Ufers sind ein kostenloser öffentlicher Strand. Den Rest nutzen Hotels für ihre Gäste." },
      { q: "Sind Lara und Kundu dasselbe?", a: "Nein. Kundu liegt weiter östlich, gehört zum Bezirk Aksu und besteht fast nur aus großen Hotels. Touristen nennen oft die ganze Küste Lara." },
    ],
    sources: ["map", "laraBeach", "cliffs", "noise", "tram"],
  },

  altintas: {
    short: "Neue Wohnanlagen mit Pool am Flughafen. Günstiger als an der Küste, aber man hört die Flugzeuge.",
    title: "Altıntaş, Antalya: Lage, Preise, Vor- und Nachteile",
    description: "Altıntaş in Aksu, Antalya: neue Wohnanlagen 10 Minuten vom Flughafen, Fluglärm, Straßen und Leitungen, Entfernung zum Meer, Aussichten und Preise.",
    h1: "Altıntaş und Aksu: neue Wohnanlagen neben dem Flughafen",
    lead: "Altıntaş ist ein junger Teil des Bezirks Aksu, in dem neue Wohnanlagen entstehen. Zum Flughafen sind es 10 Minuten, zum Lara-Strand 15 Minuten mit dem Auto. Wohnungen kosten weniger als am Meer, das Gebiet wird aber noch gebaut, und man hört die Flugzeuge.",
    fits: [
      "Wer eine neue Wohnung in einer Anlage mit Pool sucht, günstiger als am Meer",
      "Wer oft fliegt",
      "Wer warten kann, bis das Gebiet fertig ist",
    ],
    mind: [
      "Baustellen nebenan, ein Teil der Straßen und Leitungen ist noch nicht fertig",
      "In einem Teil des Gebiets sind Flugzeuge nachts lauter als 60 dBA",
      "Das Meer ist nicht zu Fuß erreichbar: Zum Lara-Strand sind es 8 bis 10\u00a0km",
      "Ohne Auto ist es unpraktisch: Die Straßenbahn fährt an der nächsten Hauptstraße",
    ],
    body: `
## Wo Altıntaş liegt
Das Gebiet liegt zwischen dem Flughafen und Lara, gleich hinter der Grenze von Muratpaşa. Es gehört zum Bezirk Aksu, in dem etwa 82.000 Menschen leben. Weiter nördlich, an der Hauptstraße nach Alanya, liegen das Messezentrum Antalya Expo und der Ort Aksu selbst, an der Küste die Hotelzeile von Kundu.

## Wie das Gebiet gebaut wird
Fast alle Häuser sind hier neu: Wohnanlagen mit Pool, Fitnessraum und Stellplätzen. Straßen und Leitungen werden gleichzeitig mit den Häusern gebaut. Nach Angaben der Stadt sind in Altıntaş 36\u00a0km Straßen entstanden, die Kanalisation sollte bis Sommer 2026 zu 85\u00a0% fertig sein, und das Projekt für die Regenentwässerung steht noch aus.

In der Praxis ist eine Straße fertig, während in der nächsten noch Maschinen arbeiten. Sehen Sie sich deshalb nicht nur die Wohnung an, sondern auch die Zufahrt, die Nachbargrundstücke und ob das Haus eine Nutzungsgenehmigung (İskan) hat.

## Fluglärm
Das sollten Sie unbedingt vorher wissen. Nach dem Lärmaktionsplan des Flughafens liegt ein Teil von Altıntaş nachts in der Zone über 60 dBA, stellenweise über 65. Das kostenlose Dämmprogramm gilt nur für Häuser, die vor dem 5. Januar 2022 gebaut wurden. Neue Wohnanlagen gehören also nicht dazu.

Wir raten, zur zweiten Besichtigung am Abend zu kommen, den Bauträger nach der Verglasung zu fragen und die Adresse auf der Lärmkarte des Flughafens zu prüfen.

## Meer, Straßen, Geschäfte
Zum Lara-Strand sind es 8 bis 10\u00a0km, etwa 15 Minuten mit dem Auto. Nach Kaleiçi sind es 18\u00a0km, fast eine halbe Stunde. An der Hauptstraße nebenan fährt die Straßenbahn T1B mit den Haltestellen Pınarlı ANFAŞ, Kurşunlu und Aksu.

Geschäfte im Gebiet öffnen nach und nach, wenn die Häuser fertig werden. Für größere Einkäufe fährt man zu TerraCity oder zu Mall of Antalya und Deepo am Flughafen.

## Aussichten
Eine neue Straßenbahnlinie von Konyaaltı über Lara nach Kundu steht in den Plänen der Stadt, aber ohne Datum. Steigende Preise versprechen wir deshalb nicht. Beurteilen Sie, was schon da ist: wie weit das Haus ist, die Straße, die Ruhe in der Nacht und den Quadratmeterpreis nebenan.`,
    faq: [
      { q: "Lohnt es sich, in Altıntaş eine Wohnung zu kaufen?", a: "Ja, wenn Sie eine neue Wohnung nahe am Flughafen suchen und zum Meer fahren können. Wenn Ruhe, Spaziergänge und eine fertige Straße wichtiger sind, sehen Sie sich zuerst Lara, Konyaaltı oder Kepez an." },
      { q: "Wie weit ist Altıntaş vom Meer entfernt?", a: "Zum öffentlichen Strand von Lara sind es 8 bis 10\u00a0km, etwa 15 Minuten mit dem Auto. Zu Fuß ist das zu weit." },
      { q: "Bekommt man mit einer Wohnung in Altıntaş eine Aufenthaltserlaubnis?", a: "Altıntaş steht nicht auf der Liste der gesperrten Viertel von 2022. Die Wohnung muss laut Tapu mindestens 200.000\u00a0$ kosten, und viele Wohnungen hier kosten weniger. Prüfen Sie den Preis deshalb vorher." },
      { q: "Wie laut sind die Flugzeuge in Altıntaş?", a: "In einem Teil des Gebiets ist es nachts lauter als 60 dBA, stellenweise lauter als 65. Das hängt von der Straße und den Fenstern ab, kommen Sie deshalb am Abend zur Besichtigung." },
    ],
    sources: ["map", "altintas", "noise", "insulation", "tram", "people", "closed"],
  },

  kepez: {
    short: "Der günstigste Quadratmeter der Stadt, zwei Straßenbahnen und ein großes Krankenhaus. 12\u00a0km bis zum Meer.",
    title: "Leben in Kepez, Antalya: Preise, Straßenbahn, Nachteile",
    description: "Kepez im Überblick: die günstigsten Wohnungen in Antalya, zwei Straßenbahnlinien, Busbahnhof und neues Stadtkrankenhaus. Für wen es passt, Weg zum Meer, Preise.",
    h1: "Kepez: der günstigste große Bezirk von Antalya",
    lead: "Kepez ist der bevölkerungsreichste Bezirk der Stadt: etwa 629.000 Einwohner, zwei Straßenbahnlinien, der Busbahnhof und das neue Stadtkrankenhaus. Zum Strand sind es 12\u00a0km, dafür kosten Wohnungen deutlich weniger als an der Küste.",
    fits: [
      "Wer dauerhaft in Antalya lebt und den Strand nicht jeden Tag braucht",
      "Käufer mit kleinem Budget",
      "Wer Straßenbahn und großes Krankenhaus in der Nähe haben möchte",
    ],
    mind: [
      "Zum großen Strand sind es etwa 20 Minuten mit dem Auto",
      "Die Nachbarn sind überwiegend türkische Familien, ohne Türkisch oder Dolmetscher ist es schwieriger",
      "Die Häuser sind sehr verschieden: von alten ohne Aufzug bis zu neuen geschlossenen Wohnanlagen",
      "Viele Wohnungen kosten weniger als 200.000\u00a0$, das reicht nicht für eine Aufenthaltserlaubnis",
    ],
    body: `
## Welcher Teil von Kepez passt
- **Santral.** Die Siedlung Sur Yapı Antalya hat hier alte Häuser ersetzt: 7.500 fertige Wohnungen, etwa 25.000 Bewohner und ein Park von 156.000\u00a0m².
- **Dokuma und das Zentrum von Kepez.** Am nächsten zum Stadtzentrum. Ein Park auf dem Gelände einer alten Textilfabrik, Straßenbahnhaltestellen in der Nähe.
- **Varsak.** Der Norden des Bezirks und die Endhaltestelle der Linie T3. Weiter vom Zentrum, niedrigere Preise.
- **Der Westen von Kepez.** Viertel hinter dem Busbahnhof, in der Nähe des Stadtkrankenhauses.

## Straßenbahn und Straßen
Durch Kepez fahren zwei Linien. Die T1 führt von Fatih über den Busbahnhof und das Zentrum zum Flughafen. Die T3 verbindet Varsak mit dem Museum am Strand von Konyaaltı, man kommt also auch ohne Auto ans Meer.

Mit dem Auto sind es vom Rathaus Kepez 5\u00a0km und 12 Minuten nach Kaleiçi und 12\u00a0km und 13 Minuten zum Flughafen.

## Krankenhaus, Schulen, Geschäfte
Im März 2024 wurde in Kepez das Stadtkrankenhaus Antalya mit 1.500 Betten eröffnet. Im Bezirk gibt es viele Schulen, Märkte und Supermärkte: Hier wohnt man das ganze Jahr. Die Einkaufszentren Mall of Antalya und Deepo stehen an der Hauptstraße am Flughafen.

## Wie weit ist es zum Meer?
Kepez hat keine Küste. Der nächste große Strand ist Konyaaltı: 12\u00a0km, 18 bis 20 Minuten mit dem Auto. Wenn Sie zu Fuß zum Strand gehen möchten, sehen Sie sich [Konyaaltı](/de/blog/area-guides/konyaalti/) oder [Lara](/de/blog/area-guides/lara/) an.

## Preis und Aufenthaltserlaubnis
Kein Viertel von Kepez steht auf der Liste der für Aufenthaltserlaubnisse gesperrten Viertel. Es gibt aber eine andere Bedingung: Die Wohnung muss laut Tapu mindestens 200.000\u00a0$ kosten, und viele Angebote in Kepez liegen darunter. Wenn Sie eine Aufenthaltserlaubnis brauchen, sagen Sie es uns gleich, dann suchen wir passende Wohnungen aus. Mehr dazu auf der Seite [Aufenthaltserlaubnis durch Immobilienkauf](/de/services/residence-permit/).`,
    faq: [
      { q: "Warum ist Kepez günstiger als andere Bezirke von Antalya?", a: "Es hat keine Küste, wenig Touristen und viele Neubauten. Auch das Alter zählt: Es gibt alte Häuser ohne Aufzug." },
      { q: "Wie kommt man von Kepez ans Meer?", a: "Mit der Straßenbahn T3 bis zum Museum, dort beginnt der Strand von Konyaaltı. Mit dem Auto sind es vom Rathaus Kepez 12\u00a0km, etwa 20 Minuten." },
      { q: "Bekommt man mit einer Wohnung in Kepez eine Aufenthaltserlaubnis?", a: "Ja, wenn der Preis in der Tapu mindestens 200.000\u00a0$ beträgt: Kepez steht nicht auf der Liste der gesperrten Viertel von 2022. Eine günstigere Wohnung berechtigt nicht zur Aufenthaltserlaubnis." },
      { q: "Wo in Kepez wohnt man am praktischsten?", a: "In der Nähe der Straßenbahnhaltestellen: Dokuma, das Zentrum von Kepez, Santral. Dann sind Sie nicht auf ein Auto angewiesen." },
    ],
    sources: ["map", "people", "tram", "hospital", "surYapi", "closed"],
  },

  dosemealti: {
    short: "Villen mit Garten am Fuß der Berge. Kühlere Sommernächte, eine halbe Stunde bis zum Meer.",
    title: "Leben in Döşemealtı, Antalya: Villen, Klima und Preise",
    description: "Döşemealtı im Überblick: Villen mit Garten 24\u00a0km vom Meer, kühlere Sommernächte, Schulen und Krankenhaus, Weg ins Zentrum und zum Flughafen, Preise.",
    h1: "Döşemealtı: Häuser mit Garten am Fuß der Berge",
    lead: "Döşemealtı ist ein grüner Bezirk im Norden der Stadt, etwa 300\u00a0m über dem Meer. Hierher zieht man für ein eigenes Haus, einen Garten und Ruhe. Zum Meer ist es mit dem Auto eine halbe Stunde, und das Auto brauchen Sie jeden Tag.",
    fits: [
      "Familien, die ein Haus mit Grundstück brauchen und keine Wohnung",
      "Wer heiße Sommernächte schlecht verträgt",
      "Wer im Industriegebiet oder an der Universität in der Nähe arbeitet",
    ],
    mind: [
      "Zum Strand sind es etwa 24\u00a0km, ins Zentrum 26\u00a0km",
      "Keine Straßenbahn, ohne Auto ist es unpraktisch",
      "Winternächte sind kälter als am Meer: Das Haus braucht eine gute Heizung",
      "Zwei Teile des Industriegebiets wurden für Aufenthaltserlaubnisse gesperrt",
    ],
    body: `
## Was ist das für ein Bezirk?
Döşemealtı beginnt dort, wo die Stadt auf die Berge trifft. Im Bezirk leben etwa 90.000 Menschen. Das Zentrum ist Yeniköy: Dort sind Rathaus, Geschäfte und Schulen. Ringsum liegen Dörfer und Siedlungen mit Villen, Gärten und Grundstücken.

## Klima: Ist es hier wirklich kühler?
Tagsüber nicht. Im Juli und August ist es so heiß wie an der Küste: im Durchschnitt 35 bis 36\u00a0°C. Den Unterschied merkt man nachts: etwa 23\u00a0°C gegenüber 25\u00a0°C am Meer.

Im Winter ist es umgekehrt. In Januarnächten sind es im Durchschnitt etwa 5\u00a0°C, an der Küste fast 8\u00a0°C. Achten Sie deshalb auf Heizung, Fenster und Dämmung des Hauses.

## Verkehr
Nach Kaleiçi sind es 26\u00a0km, etwa 35 Minuten mit dem Auto. Zum Strand von Konyaaltı sind es 24\u00a0km und eine halbe Stunde. Zum Flughafen sind es je nach Strecke 28 bis 38\u00a0km, 35 bis 40 Minuten. Eine Straßenbahn gibt es nicht, nur Busse.

## Schulen, Krankenhaus, Arbeit
Im Bezirk gibt es ein staatliches Krankenhaus, Schulen und die private Antalya Bilim Universität. In der Nähe liegt ein großes Industriegebiet: Das bedeutet Arbeitsplätze, aber auch Lkw auf der Straße. Wählen Sie ein Haus mit Abstand dazu.

## Eine Villa: was zu prüfen ist
Bei einem Haus ist mehr zu prüfen als bei einer Wohnung:

- die Nutzungsgenehmigung (İskan) für Haus und Pool;
- die Grenzen des Grundstücks und die Zufahrt;
- Wasser, Kanalisation und Heizung;
- wer die Siedlung betreut und was das kostet.

Das erledigen wir vor der Anzahlung. Der Kauf ist unter [So kaufen Sie](/de/guide/) beschrieben, die Nebenkosten berechnen Sie mit dem [Rechner](/de/guide/costs/).`,
    faq: [
      { q: "Wie weit ist Döşemealtı vom Meer entfernt?", a: "Zum Strand von Konyaaltı sind es 24\u00a0km, etwa eine halbe Stunde mit dem Auto." },
      { q: "Ist es in Döşemealtı im Winter kalt?", a: "Kälter als am Meer: in einer durchschnittlichen Januarnacht etwa 5\u00a0°C. Ein Haus ohne gute Heizung kühlt schnell aus." },
      { q: "Kann man in Döşemealtı ohne Auto leben?", a: "In Yeniköy ja, dort sind Geschäfte und Bushaltestellen nah. In den Villensiedlungen ist es ohne Auto schwierig." },
      { q: "Eignet sich eine Villa in Döşemealtı für die Aufenthaltserlaubnis?", a: "Ja, wenn der Preis in der Tapu mindestens 200.000\u00a0$ beträgt und die Adresse für neue Anträge offen ist. Auf der Liste von 2022 standen nur zwei Teile des Industriegebiets, die Adresse prüfen wir aber immer." },
    ],
    sources: ["map", "people", "climate", "closed"],
  },

  kemer: {
    short: "Ferienorte zwischen Kiefern und Bergen. Im Sommer belebt, im Winter still.",
    title: "Leben in Kemer, Türkei: Orte, Meer, Winter und Preise",
    description: "Leben in Kemer: Unterschiede zwischen Göynük, Çamyuva und Tekirova, was im Winter geöffnet ist, Strände, Weg nach Antalya und Immobilienpreise.",
    h1: "Kemer: Leben zwischen Bergen und Meer",
    lead: "Kemer ist ein Ferienort 50\u00a0km von Antalya: Kiefern, Berge und klares Wasser direkt hinter den Häusern. Im Sommer ist es belebt, im Winter still, und vieles hat geschlossen. Kemer ist eine eigene Gemeinde, kein Stadtteil von Antalya.",
    fits: [
      "Wer Berge und Wandern genauso liebt wie das Meer",
      "Wer von Frühling bis Herbst kommt",
      "Wer im Winter Ruhe möchte und kein Stadtleben",
    ],
    mind: [
      "Die meisten Hotels und Clubs sind von November bis März geschlossen",
      "Der Flughafen ist 60\u00a0km entfernt, fast eine Stunde mit dem Auto",
      "Die Strände sind meist kiesig",
      "Die Auswahl an Immobilien ist kleiner als in der Stadt",
    ],
    body: `
## Die Orte von Kemer
Kemer ist nicht eine Stadt, sondern eine Kette von Orten am Meer. Je weiter südlich, desto ruhiger ist es und desto länger der Weg nach Antalya.

- **Beldibi und Göynük.** Am nächsten zur Stadt. Viele Hotels, in der Nähe die Schlucht von Göynük.
- **Kemer.** Das Zentrum: Jachthafen, Einkaufsstraßen, Markt und Krankenhaus. Hier lebt es sich das ganze Jahr am einfachsten.
- **Kiriş und Çamyuva.** Ruhige Orte zwischen Kiefern, gleich hinter Kemer.
- **Tekirova.** Der entfernteste Ort, neben der antiken Stadt Phaselis.

## Meer und Berge
Die Strände sind hier meist kiesig, das Wasser ist klar. Die Berge beginnen direkt hinter den Orten: Auf den Tahtalı führt eine Seilbahn, ringsum liegen ein Nationalpark und Wanderwege.

## Wie ist der Winter?
Die Saison dauert von April bis Oktober. 2025 kamen etwa 3,5 Millionen Touristen nach Kemer, ständig leben hier aber nur etwa 50.000 Menschen. Im Winter sind Hotels und Clubs geschlossen, Supermärkte, Schulen, das Krankenhaus und örtliche Cafés bleiben geöffnet.

Kommen Sie vor dem Kauf im Januar oder Februar: Dann sehen Sie, ob dieser Rhythmus zu Ihnen passt.

## Der Weg
Nach Kaleiçi sind es 52\u00a0km, etwa 50 Minuten. Zum Flughafen sind es 60\u00a0km, ohne Stau 55 Minuten. Im Sommer staut es sich auf der Küstenstraße. Ohne Auto fährt man mit dem Bus zum Busbahnhof Antalya.

## Immobilien in Kemer
Hohe Wohnanlagen gibt es kaum: Die Häuser sind niedrig, und es gibt viele Villen. Die Auswahl ist kleiner als in Antalya, deshalb lohnt es sich, mit einem Makler auf ein gutes Angebot zu warten. In Kemer steht kein Viertel auf der Liste der für Aufenthaltserlaubnisse gesperrten Viertel, und es gilt die übliche Grenze: mindestens 200.000\u00a0$ in der Tapu.`,
    faq: [
      { q: "Kann man im Winter in Kemer leben?", a: "Ja: Geschäfte, Schulen und das Krankenhaus sind geöffnet. Die meisten Hotels, Clubs und Restaurants sind von November bis März aber geschlossen, deshalb lebt es sich in Kemer selbst leichter als in den entfernten Orten." },
      { q: "Kemer oder Antalya: Wo lebt man besser?", a: "Wenn Sie Arbeit, große Krankenhäuser, Schulen und eine Straßenbahn brauchen, wählen Sie Antalya. Wenn Berge, das Meer am Haus und ruhige Winter wichtiger sind, passt Kemer zu Ihnen." },
      { q: "Welcher Ort von Kemer liegt Antalya am nächsten?", a: "Beldibi und Göynük. Von Göynük ist es etwa 8\u00a0km näher zur Stadt als vom Zentrum von Kemer. Am weitesten entfernt ist Tekirova." },
      { q: "Wie lange fährt man vom Flughafen Antalya nach Kemer?", a: "60\u00a0km, ohne Stau etwa 55 Minuten mit dem Auto. Unsere Kunden holen wir mit eigenen Autos ab." },
    ],
    sources: ["map", "kemer", "closed"],
  },

  belek: {
    short: "Villen nahe Sandstränden und Golfplätzen, eine halbe Stunde vom Flughafen.",
    title: "Leben in Belek, Türkei: Golf, Strände, Orte, Villenpreise",
    description: "Leben in Belek: Unterschiede zwischen Belek, Kadriye und Boğazkent, öffentliche Strände, 15 Golfplätze, Weg zum Flughafen und Preise für Villen.",
    h1: "Belek: Villen, Golf und Sandstrände",
    lead: "Belek ist ein Ferienort in der Gemeinde Serik, 33\u00a0km vom Flughafen. Es gibt 15 Golfplätze, Sandstrände und den Freizeitpark Land of Legends. Zum Verkauf stehen vor allem Villen und kleine Wohnanlagen mit Garten.",
    fits: [
      "Wer Golf spielt oder eine Villa an Golfer vermieten möchte",
      "Familien mit Kindern: Sand, flaches Meer, Freizeitpark",
      "Wer eine Villa am Meer, aber nahe am Flughafen sucht",
    ],
    mind: [
      "Hotels nehmen das Ufer ein: Öffentliche Strände gibt es wenige",
      "Nach Antalya sind es 43\u00a0km, und für größere Erledigungen fährt man dorthin",
      "Im Winter ist es in den Orten still",
      "Wenige Wohnungen im Angebot, meist Villen",
    ],
    body: `
## Die Orte: Belek, Kadriye, Boğazkent
- **Belek.** Das Zentrum mit Geschäften, Cafés und Markt. Zum Meer sind es etwa 3\u00a0km.
- **Kadriye.** Näher an Antalya, neben dem Park Land of Legends und einem großen kostenlosen Strand.
- **Boğazkent.** Weiter östlich, direkt am Meer. Niedrige Häuser und Villen, im Sommer belebt, im Winter still.

## Strände
Das Ufer ist sandig, in Boğazkent mit etwas feinem Kies. Den größten Teil nehmen Hotels ein, deshalb ist es beim Kauf wichtig zu wissen, wo der nächste öffentliche Strand liegt. Der größte ist in Kadriye, auch in Belek gibt es einen öffentlichen Strand.

## Golf und Saison
In Belek gibt es 15 Golfplätze. Die beste Zeit zum Spielen sind April, Mai, September und Oktober. Die Saison ist hier also länger als in einem gewöhnlichen Badeort, und ein Teil der Hotels hat auch im Frühling und Herbst geöffnet, wenn es zum Baden zu kühl ist.

Wenn Sie die Villa an Feriengäste vermieten möchten, klären Sie die Genehmigung dafür vorher: Ohne sie ist die kurzfristige Vermietung in der Türkei verboten.

## Der Weg
Zum Flughafen sind es 33\u00a0km, etwa eine halbe Stunde. Nach Kaleiçi sind es 43\u00a0km und 47 Minuten. Eine direkte, 13\u00a0km lange Straße vom Flughafen nach Belek ist bisher nur ein Vorschlag, entschieden ist nichts.

## Krankenhäuser und Studium
In Belek gibt es die Universität Antalya Belek. Alltägliches erledigt man im Ort selbst und in Serik. Zu Fachärzten und großen Einkaufszentren fährt man nach Antalya.

## Eine Villa: was zu prüfen ist
Wir prüfen die Nutzungsgenehmigung (İskan) für Haus und Pool, die Grenzen des Grundstücks, Schulden und wer die Siedlung betreut. Die Nebenkosten des Kaufs berechnen Sie mit dem [Rechner](/de/guide/costs/). Für die Aufenthaltserlaubnis muss der Preis in der Tapu mindestens 200.000\u00a0$ betragen, für die Staatsbürgerschaft mindestens 400.000\u00a0$.`,
    faq: [
      { q: "Belek oder Kemer: Was ist besser?", a: "Belek hat Sand, Golf, ebenes Gelände und den Flughafen in einer halben Stunde. Kemer hat Kies, Kiefern und Berge, der Flughafen ist aber fast eine Stunde entfernt. Mit kleinen Kindern ist Belek einfacher, Kemer passt zu Wanderern und Freunden schöner Aussicht." },
      { q: "Wo ist der öffentliche Strand in Belek?", a: "Der größte kostenlose Strand liegt in Kadriye, auch in Belek selbst gibt es einen öffentlichen Strand. Das übrige Ufer liegt meist hinter Hotels." },
      { q: "Kann man das ganze Jahr in Belek leben?", a: "Ja: Geschäfte und Schulen sind geöffnet, und Serik ist in der Nähe. Im Winter ist es still, für Krankenhäuser und größere Erledigungen fährt man nach Antalya." },
      { q: "Eignet sich eine Villa in Belek für die türkische Staatsbürgerschaft?", a: "Ja, wenn der Preis in der Tapu und die Zahlung mindestens 400.000\u00a0$ betragen und das Haus noch nicht für eine Staatsbürgerschaft genutzt wurde. Bedingungen und Ablauf stehen auf der Seite Staatsbürgerschaft." },
    ],
    sources: ["map", "belek", "people"],
  },
};

export const DE_HUB: AreaHub = {
  title: "Stadtteile von Antalya: Karte, Preise und wo man gut lebt",
  description: "Antalyas Stadtteile auf der Karte: Konyaaltı, Lara, Muratpaşa, Altıntaş, Kepez, Döşemealtı, Kemer und Belek. Meer, Straßenbahn, Flughafen und Preis pro m².",
  h1: "Stadtteile von Antalya: Wo leben und wo eine Wohnung kaufen?",
  lead: "Die Stadt selbst hat fünf Bezirke: Muratpaşa, Konyaaltı, Kepez, Aksu und Döşemealtı. In der Nähe liegen die Ferienorte Kemer und Belek. Karte und Tabelle zeigen, wo Meer, Straßenbahn und Flughafen sind und was ein Quadratmeter kostet.",
  picks: [
    { h: "Das ganze Jahr am Meer", p: "Lange Promenade, Parks, Universität und Klinik. Der Strand ist kiesig.", to: ["konyaalti"] },
    { h: "Sandstrand", p: "Lara in der Stadt selbst, Belek zwischen Hotels und Golfplätzen.", to: ["lara", "belek"] },
    { h: "Ohne Auto", p: "Straßenbahn zum Flughafen und zum Busbahnhof, Geschäfte und Krankenhäuser zu Fuß.", to: ["muratpasa", "kepez"] },
    { h: "Kleines Budget", p: "Der günstigste Quadratmeter der Stadt. Zum Strand sind es 12\u00a0km.", to: ["kepez"] },
    { h: "Neue Wohnanlage mit Pool", p: "Neben dem Flughafen und günstiger als am Meer. Es wird noch gebaut, und man hört die Flugzeuge.", to: ["altintas"] },
    { h: "Haus mit Garten", p: "Villen am Fuß der Berge oder nahe einem Sandstrand.", to: ["dosemealti", "belek"] },
    { h: "Berge und ruhige Winter", p: "Kiefern, Felsen und klares Wasser. Die Saison dauert von April bis Oktober.", to: ["kemer"] },
  ],
  body: `
## Wie viele Bezirke hat Antalya?
Antalya heißen die Stadt und die ganze Provinz. Die Provinz hat 19 Landkreise, darunter Alanya, Kemer und Serik mit Belek. Die Stadt selbst hat fünf Bezirke: Muratpaşa, Kepez, Konyaaltı, Döşemealtı und Aksu.

Lara und Altıntaş stehen nicht auf dieser Liste: Lara gehört zu Muratpaşa, Altıntaş zu Aksu. Käufer suchen aber nach diesen Namen, und die Preise unterscheiden sich, deshalb zählen wir sie gesondert.

## Wo leben Ausländer in Antalya?
Ein einzelnes Ausländerviertel gibt es nicht. Nach Angaben der Migrationsbehörde lebten im November 2026 in der Provinz 131.406 Ausländer mit Aufenthaltserlaubnis. In der Stadt selbst wohnen die meisten im Westen: 2022 war der Ausländeranteil in Hurma, Liman und Sarısu so hoch, dass diese Teile von Konyaaltı für neue Aufenthaltserlaubnisse gesperrt wurden.

Wenn Sie internationale Nachbarn, Geschäfte und Dienste suchen, beginnen Sie mit Konyaaltı und Lara. Wenn Sie unter Einheimischen leben möchten, sehen Sie sich Kepez an.

## Welche Viertel wurden für Aufenthaltserlaubnisse gesperrt?
2022 veröffentlichte die Migrationsbehörde eine Liste mit 1.169 Vierteln in der ganzen Türkei. In der Stadt Antalya standen darauf:

| Bezirk | Viertel |
|---|---|
| Konyaaltı | Hurma, Liman, Sarısu |
| Muratpaşa | Topçular |
| Döşemealtı | zwei Teile des Industriegebiets |

${PERMIT} Für eine Aufenthaltserlaubnis muss die Wohnung laut Tapu mindestens 200.000\u00a0$ kosten. Die Bedingungen stehen auf der Seite [Aufenthaltserlaubnis durch Immobilienkauf](/de/services/residence-permit/).

## Wo hört man die Flugzeuge?
Der Flughafen liegt in der Stadt, und Käufer vergessen das oft. Nach seinem Lärmaktionsplan liegt der Lärm nachts in Teilen von Altıntaş, Güzeloba, Ermenek, Güzelbağ und in den Vierteln nördlich des Flughafens über 60 dBA. In Konyaaltı und im Westen von Lara gibt es keine solchen Zonen.`,
  faq: ({ byPrice }) => [
    { q: "In welchem Stadtteil von Antalya lebt man am besten?", a: "Zum Leben das ganze Jahr wählen die meisten Konyaaltı oder Lara: Meer, Geschäfte und Parks sind nah. Muratpaşa ist ohne Auto praktisch, Kepez ist günstiger. Für ein Haus mit Garten sehen Sie sich Döşemealtı und Belek an." },
    ...(byPrice.length > 3 ? [{ q: "Wo sind Wohnungen in Antalya am günstigsten?", a: `Den niedrigsten durchschnittlichen Quadratmeterpreis bei bezugsfertigen Wohnungen hat im AZPO-Katalog zurzeit: ${byPrice.slice(0, 3).join(", ")}. Den höchsten: ${byPrice.slice(-2).reverse().join(" und ")}. Die Preise werden zusammen mit dem Katalog aktualisiert.` }] : []),
    { q: "Konyaaltı oder Lara: Was soll ich wählen?", a: "Lara hat Sand und Restaurants und liegt näher am Flughafen. Konyaaltı hat eine lange Promenade, die Universität und die Berge, aber einen Kiesstrand. Vergleichen Sie den Quadratmeterpreis in der Tabelle oben, danach entscheiden Strand, Fluglärm und das Haus selbst." },
    { q: "In welchen Stadtteilen von Antalya gibt es eine Straßenbahn?", a: "In Muratpaşa und Kepez: Die Linie T1 führt zum Flughafen, die T3 verbindet Varsak mit dem Museum. Die Linie T1B fährt an der Hauptstraße bei Altıntaş und Aksu. Konyaaltı, Lara und Döşemealtı erreicht die Straßenbahn nicht." },
    { q: "Welcher Stadtteil von Antalya liegt dem Flughafen am nächsten?", a: "Altıntaş: 6\u00a0km, etwa 10 Minuten. Nach Kepez sind es 12\u00a0km, nach Lara 14\u00a0km, nach Konyaaltı 22\u00a0km." },
  ],
  sources: ["map", "people", "foreigners", "closed", "goc", "noise", "tram"],
};

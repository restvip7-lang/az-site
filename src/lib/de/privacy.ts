// German texts of the privacy policy and of the applicant's consent, the same structure as on their pages.
import { CONTACTS } from "../contacts";
import { KEEP_MONTHS } from "../careers";
import { gaId } from "../ga";

const GA = Boolean(gaId("de"));

export const CONSENT_DE: [string, string[]][] = [
  ["Wem ich die Einwilligung erteile", ["AZPO Estate (Türkei) mit Büros in Alanya und Antalya. Der vollständige Name der juristischen Person und die Registrierungsdaten werden hier angegeben."]],
  ["Für welche Daten", ["Vor- und Nachname, Telefonnummer, E-Mail-Adresse, Text meiner Nachricht und alles, was im beigefügten Lebenslauf steht, auch ein Foto, falls vorhanden."]],
  ["Wofür", ["Um meine Bewerbung zu prüfen oder mir eine andere passende Stelle anzubieten, mich zu kontaktieren und ein Gespräch zu vereinbaren. Für Werbung und Massenmails werden diese Daten nicht verwendet."]],
  ["Was damit geschehen darf", ["Die Daten dürfen erhoben, aufgezeichnet, gespeichert, eingesehen, berichtigt, für den genannten Zweck verwendet, an die für Bewerbungen zuständigen Mitarbeiter von AZPO Estate weitergegeben und gelöscht werden. Die Verarbeitung erfolgt über die Website und die E-Mail des Unternehmens."]],
  ["Wo sie gespeichert sind und wer sie sieht", [
    "Die Bewerbung und die Datei liegen auf einem Server in Russland. Öffnen können sie nur Mitarbeiter mit persönlichem Zugang, auch aus den Büros in der Türkei, das heißt, die Daten werden ins Ausland übermittelt.",
    "Eine Benachrichtigung mit den Kontaktdaten geht an die zuständigen Mitarbeiter über die Unternehmens-E-Mail bei Microsoft 365.",
  ]],
  ["Wie lange die Einwilligung gilt", [`${KEEP_MONTHS} Monate ab dem Tag des Absendens. Danach werden die Bewerbung und die Datei automatisch von der Website gelöscht.`]],
  ["So widerrufe ich sie", [`Schreiben Sie an ${CONTACTS.email} und bitten Sie um Löschung der Bewerbung. Wir löschen die Daten und bestätigen Ihnen das.`]],
];

export const PRIVACY_DE: [string, string[]][] = [
  ["1. Wer die Daten verarbeitet", [
    "Verantwortlich für die Verarbeitung personenbezogener Daten ist AZPO Estate (Türkei) mit Büros in Alanya und Antalya. Der vollständige Name der juristischen Person und die Registrierungsdaten werden hier angegeben.",
    `Bei Fragen zur Datenverarbeitung schreiben Sie an ${CONTACTS.email}.`,
  ]],
  ["2. Welche Daten wir erhalten", [
    "Aus den Formularen auf der Website: Name, Telefonnummer, Text der Nachricht und die Immobilie oder Leistung, nach der Sie fragen.",
    "Aus dem Formular auf der Seite „Karriere“: Name, Telefon, E-Mail, ein paar Worte über Sie und die Datei mit dem Lebenslauf.",
    "Aus dem Suchauftrag für neue Immobilien: E-Mail-Adresse oder Nummer Ihres Telegram-Chats, Sprache und Suchbedingungen sowie als Nachweis Ihrer Einwilligung das Datum und ein anonymisierter Hash der IP-Adresse.",
    "Technische Daten: Adresse der Seite, von der die Anfrage kam, und ein anonymisierter Hash der IP-Adresse zum Schutz vor Spam (die IP-Adresse selbst wird nicht gespeichert).",
    "Woher Sie auf die Website gekommen sind: Werbekennungen (UTM), Nummer des Klicks auf eine Anzeige, Adresse der Website, die auf uns verwiesen hat. Diese Angaben speichern wir zusammen mit der Anfrage, um zu wissen, welche Werbung funktioniert. In Ihrem Browser bleiben sie nur mit Ihrer Einwilligung gespeichert, bis zu 90 Tage.",
    "Yandex Metrica startet erst, wenn Sie im Cookie-Fenster auf „Akzeptieren“ oder „Nur Besuche zählen“ geklickt haben. Der Dienst verwendet Cookies und erhält: welche Seiten Sie geöffnet haben, woher Sie gekommen sind, Klicks und abgesendete Formulare, IP-Adresse, Angaben zu Gerät und Browser und Ihre Besuchernummer im Zähler (sie wird auch mit der Anfrage gespeichert).",
    `Nur wenn Sie im Cookie-Fenster auf „Akzeptieren“ geklickt haben: Sitzungsaufzeichnung in Yandex Metrica (Webvisor)${GA ? ", Google Analytics" : ""} und das Pixel der VK-Werbung.`,
    ...(GA ? ["Google Analytics verwendet Cookies und erhält: welche Seiten Sie geöffnet haben, woher Sie gekommen sind, Klicks und abgesendete Formulare, IP-Adresse, Angaben zu Gerät und Browser und Ihre Besuchernummer (sie wird auch mit der Anfrage gespeichert). Wir nutzen den Dienst, um Besuche zu zählen und unsere Werbung bei Google zu messen und zu personalisieren. Wie Google diese Daten verwendet: business.safety.google/privacy."] : []),
    "Die Merkliste wird in Ihrem Browser gespeichert und nicht an uns übermittelt. Der Online-Chat Jivo wird erst geladen, wenn Sie ihn öffnen oder im Cookie-Fenster auf „Akzeptieren“ geklickt haben. Wenn Sie dort schreiben, wird der Chatverlauf bei Jivo gespeichert.",
  ]],
  ["3. Wofür", [
    "Um Sie zu Ihrer Anfrage zu kontaktieren, Immobilien für Sie zu suchen und den Kauf zu begleiten.",
    "Um Ihre Bewerbung zu prüfen und Sie zu einem Gespräch einzuladen.",
    "Um Ihnen neue Immobilien zu Ihrer Suche per E-Mail oder Telegram zu schicken, wenn Sie einen Suchauftrag angelegt und bestätigt haben: mit dem Link in der E-Mail oder der Schaltfläche „Start“ im Bot.",
    "Um die Website zu verbessern und zu verstehen, welche Seiten nützlich sind und welche Werbung funktioniert.",
    "Wir verkaufen keine Daten und verwenden sie ohne gesonderte Einwilligung nicht für Massenmails.",
  ]],
  ["4. Rechtsgrundlage", [
    "Ihre Einwilligung, die Sie erteilen, indem Sie ein Formular mit gesetztem Häkchen absenden oder im Cookie-Fenster auf „Akzeptieren“ oder „Nur Besuche zählen“ klicken (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG), sowie die Vorbereitung und Erfüllung eines Vertrags auf Ihre Anfrage (Art. 6 Abs. 1 lit. b DSGVO).",
    "Ohne Ihre Einwilligung läuft kein Zähler. Yandex verarbeitet Daten auch in Russland, wo ein anderes Datenschutzniveau gilt als in der EU; Ihre Einwilligung umfasst diese Übermittlung (Art. 49 Abs. 1 lit. a DSGVO). Sie ist freiwillig und lässt sich jederzeit widerrufen; wie das geht, steht in Abschnitt 7.",
  ]],
  ["5. An wen wir Daten weitergeben", [
    "An die Mitarbeiter von AZPO Estate, die Ihre Anfrage bearbeiten.",
    `An Dienstleister, die die Website technisch betreiben: Hosting und Datenbank, der E-Mail-Dienst Microsoft 365, Telegram, wenn Sie es für den Suchauftrag gewählt haben, der Messenger für Benachrichtigungen an Mitarbeiter, das CRM-System Bitrix24, in dem Ihre Anfrage bearbeitet wird, der Online-Chat Jivo sowie Yandex (Metrica), VK (Werbung)${GA ? " und Google (Analytics und Werbung)" : ""}: die Zähler und die Werbung nur mit Ihrer Einwilligung. Die Karte auf der Seite einer Immobilie stammt von Yandex Maps: Sie wird geladen, wenn Sie im Cookie-Fenster auf „Akzeptieren“ oder auf „Karte anzeigen“ geklickt haben, und Yandex erhält dann Ihre IP-Adresse und Angaben zum Browser. Die Daten können auf Servern außerhalb Ihres Wohnsitzlandes gespeichert werden.`,
    "An Behörden nur, wenn das Gesetz es verlangt.",
  ]],
  ["6. Wie lange wir Daten speichern", [
    "Anfragen: bis zu 3 Jahre nach dem letzten Kontakt, danach löschen oder anonymisieren wir sie.",
    "Bewerbungen und Lebensläufe: 12 Monate ab dem Tag des Absendens, danach werden sie automatisch von der Website gelöscht.",
    "Suchaufträge: bis Sie sie abbestellen und weitere 12 Monate als Nachweis der Einwilligung. Ein nicht bestätigter Suchauftrag wird nach 7 Tagen gelöscht.",
    `Daten von Yandex Metrica${GA ? ", Google Analytics" : ""} und VK-Werbung: nach den Regeln dieser Dienste, nicht länger als in den Einstellungen der Zähler angegeben. Die Angaben, woher Sie gekommen sind, speichern wir zusammen mit der Anfrage.`,
  ]],
  ["7. Ihre Rechte", [
    "Sie können erfahren, welche Daten über Sie gespeichert sind, sie berichtigen oder löschen lassen und Ihre Einwilligung widerrufen. Schreiben Sie an die oben genannte E-Mail-Adresse, wir antworten innerhalb von 10 Werktagen.",
    "Einen Suchauftrag bestellen Sie mit dem Link am Ende jeder E-Mail oder mit der Schaltfläche unter der Nachricht in Telegram ab, das wirkt sofort.",
    `Die Einwilligung in die Zählung der Besuche, die Sitzungsaufzeichnung${GA ? ", Google Analytics" : ""} und die VK-Werbung widerrufen Sie mit der Schaltfläche unten: Sie öffnet das Cookie-Fenster, dort klicken Sie auf „Ablehnen“.`,
    "Danach stoppen alle Zähler, und ihre Cookies werden gelöscht. Die Auswahl gilt für den Browser, in dem Sie sie getroffen haben.",
  ]],
  ["8. Sicherheit", [
    "Die Website ist nur über HTTPS erreichbar, und Zugriff auf Anfragen haben nur Mitarbeiter mit persönlichem Konto.",
  ]],
];

import type { CheckErrorCode } from "./types";

export const errorText: Record<CheckErrorCode, { titel: string; text: string }> = {
  eingabe: { titel: "Diese Adresse können wir nicht lesen", text: "Bitte geben Sie eine Webadresse ein, zum Beispiel ihre-firma.de." },
  ziel: { titel: "Diese Adresse prüfen wir nicht", text: "Wir rufen nur öffentliche Webseiten mit einem normalen Domainnamen ab. Interne Adressen, Zugangsdaten und besondere Ports sind ausgeschlossen." },
  dns: { titel: "Diese Domain haben wir nicht gefunden", text: "Bitte prüfen Sie die Schreibweise. Neue Domains sind manchmal erst nach einigen Stunden erreichbar." },
  robots: { titel: "Die Website möchte nicht automatisch abgerufen werden", text: "Die robots.txt schließt unseren Abruf aus oder war nicht lesbar. Das respektieren wir. Ist es Ihre Website? Dann speichern Sie die Seite als HTML-Datei und prüfen Sie die Datei." },
  zeit: { titel: "Die Seite hat zu lange gebraucht", text: "Nach 12 Sekunden brechen wir ab. Versuchen Sie es später noch einmal oder prüfen Sie eine gespeicherte HTML-Datei." },
  groesse: { titel: "Die Seite ist zu groß für die Kurzprüfung", text: "Bitte prüfen Sie eine andere Seite Ihrer Website." },
  typ: { titel: "Unter dieser Adresse liegt keine Webseite", text: "Die Adresse führt zu einer anderen Dateiart, zum Beispiel zu einem Bild oder PDF." },
  status: { titel: "Die Seite liefert keinen normalen Inhalt", text: "Der Server antwortet mit einem Fehler oder verlangt eine Anmeldung. Deshalb gibt es nichts auszuwerten." },
  netz: { titel: "Die Verbindung hat nicht geklappt", text: "Der Server war nicht erreichbar oder die Verschlüsselung ist fehlerhaft. Öffnet sich die Seite in Ihrem Browser?" },
  limit: { titel: "Kurz warten, bitte", text: "Wir begrenzen die Zahl der Prüfungen. Bitte versuchen Sie es in einigen Minuten erneut." },
  weiterleitung: { titel: "Zu viele Weiterleitungen", text: "Nach drei Weiterleitungen brechen wir ab. Bitte geben Sie die endgültige Adresse ein." },
  aus: { titel: "Der Abruf von Webadressen ist gerade nicht aktiv", text: "Sie können eine gespeicherte HTML-Datei prüfen. Das geschieht in Ihrem Browser, ohne Übertragung an uns." },
  intern: { titel: "Bei uns ist etwas schiefgelaufen", text: "Ihre Seite wurde nicht bewertet. Bitte versuchen Sie es erneut." },
};
export const stepText = { adresse: "Adresse wird überprüft", robots: "Abrufregeln (robots.txt) werden gelesen", abruf: "Website wird geladen", inhalt: "Titel, Überschriften, Technik und mobile Angaben werden analysiert", website: "Weitere Seiten, Sitemap und Links werden geprüft", auswertung: "Ergebnisse werden zusammengestellt" } as const;
export const statusText = { erfuellt: "Erfüllt", offen: "Verbessern", manuell: "Selbst prüfen", unbekannt: "Nicht erkennbar", entfaellt: "Nicht anwendbar" } as const;

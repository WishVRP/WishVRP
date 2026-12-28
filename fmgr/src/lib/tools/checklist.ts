/** Genau 26 Punkte. Die Zahl steht auf der Startseite und in den Metadaten, ein Test prüft sie. */
export const relaunch: { phase: string; items: [string, string][] }[] = [
  { phase: "Vier bis acht Wochen vorher", items: [
    ["Alle heutigen Adressen sammeln", "Aus Sitemap, CMS, Search Console und Webstatistik. Eine Liste genügt."],
    ["Seiten mit Klicks und fremden Links markieren", "Diese Seiten dürfen nicht ersatzlos verschwinden."],
    ["Ausgangswerte sichern", "Klicks, Impressionen und Positionen der letzten 28 Tage und des Vorjahreszeitraums exportieren."],
    ["Für jede alte Seite entscheiden: behalten, zusammenlegen, löschen", "Ohne Entscheidung landet später alles auf der Startseite."],
    ["Weiterleitungsplan anlegen", "Jede alte Adresse bekommt genau ein inhaltlich passendes Ziel."],
    ["Titel, Beschreibungen und Texte guter Seiten übernehmen", "Was funktioniert, sollte nicht nebenbei neu geschrieben werden."],
    ["Formulare, Tracking und Schnittstellen auflisten", "Damit nach dem Start nichts vergessen fehlt."],
    ["Startdatum außerhalb der Hauptsaison wählen", "Schwankungen kosten dann weniger."] ] },
  { phase: "In der Testumgebung", items: [
    ["Testumgebung mit Passwort schützen", "Ein noindex allein hält keine neugierigen Besucher ab."],
    ["Jede Seite auf dem Smartphone durchgehen", "Mit dem Daumen, im Stehen, bei Tageslicht."],
    ["Interne Links prüfen", "Sie sollen direkt auf neue Adressen zeigen, nicht über Weiterleitungen."],
    ["Canonicals prüfen", "Sie müssen auf die neue Live-Adresse zeigen, nicht auf die Testumgebung."],
    ["Bilder verkleinern und beschreiben", "Alt-Texte ergänzen, Dateigrößen senken."],
    ["Formular absenden und Empfang bestätigen", "Auch die Fehlermeldungen ansehen."],
    ["Ladezeit messen", "Mindestens Startseite und eine typische Leistungsseite."],
    ["Impressum, Datenschutz und Einwilligungen prüfen lassen", "Neue Dienste bedeuten neue Angaben."],
    ["Fehlerseite gestalten", "Mit Suche oder Links zu den wichtigsten Leistungen."] ] },
  { phase: "Am Tag des Starts", items: [
    ["Vollständige Sicherung der alten Website anlegen", "Und einmal prüfen, dass sie sich zurückspielen lässt."],
    ["Weiterleitungen aktivieren und Stichproben testen", "Mindestens die 20 wichtigsten alten Adressen aufrufen."],
    ["noindex und Sperren in der robots.txt entfernen", "Der häufigste vergessene Handgriff. Danach im Quelltext nachsehen."],
    ["HTTPS auf allen Seiten prüfen", "Mit und ohne www."],
    ["Neue Sitemap in der Search Console einreichen", "Danach die Startseite über die URL-Prüfung ansehen."] ] },
  { phase: "In den ersten 90 Tagen", items: [
    ["Täglich 404-Fehler ansehen, eine Woche lang", "Fehlende Weiterleitungen sofort ergänzen."],
    ["Indexierungsbericht wöchentlich öffnen", "Werden neue Adressen aufgenommen und alte ersetzt?"],
    ["Nach 30, 60 und 90 Tagen vergleichen", "Gleich lange Zeiträume, Firmennamen getrennt."],
    ["Weiterleitungen dauerhaft bestehen lassen", "Mindestens ein Jahr, besser ohne Enddatum."] ] },
];
export const relaunchCount = relaunch.reduce((a, p) => a + p.items.length, 0);

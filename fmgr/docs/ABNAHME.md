# Abnahme: 30.12.2026

Geprüft wurde der gebaute Stand in einem Linux-Container. Es gab keine Tests an fremden Systemen. Alle Personen und Betriebe in den Tests sind erfunden, ausgenommen die freigegebene Referenz Ulbrich.

## Ergebnisse
| Prüfung | Ergebnis |
|---|---|
| Typecheck, Lint, Build | ohne Fehler. Vier Lint-Warnungen |
| Unit-Tests | 145 von 145 bestanden |
| Browsertests (Chromium) | 57 verschiedene, alle bestanden. Ein Test nach dem letzten Gesamtlauf korrigiert und mit seiner Datei wiederholt (12 von 12) |
| Einrichtung aus frischem Klon | `npm ci`, Tabellen, Testdaten und Typecheck erfolgreich |
| Crawl | 115 Seiten, 106 in vier Sitemaps, 159 Bilder, 395 Sprungmarken, keine Fehler |
| WCAG-Prüfung mit axe 4.14 | alle öffentlichen Seiten und alle internen Bereiche ohne Befund. Automatik findet nur einen Teil der Hürden |
| `npm audit`, Laufzeitpakete | 0 bekannte Schwachstellen |
| Sicherung und Wiederherstellung | alle Tabellen stimmen überein |

## Was die Browsertests abdecken
- Kernseiten bei 320, 375, 390, 430, 768, 1024, 1440, 1920 und 2560 Pixeln ohne seitliches Verschieben
- Altes Modell (Betreuung, Einführungspreise, Pflicht-Abo) kommt auf keiner Seite vor
- Konfigurator auf Desktop und 375 Pixeln, manipulierter Preis wird vom Server neu berechnet
- Acht Kundenwege von der Startseite bis zur Anfrage, vom Check bis zum PDF, vom Login bis zum Projekt
- Passwort zurücksetzen, Zugang selbst einrichten, Kontaktwege nur mit hinterlegter Nummer
- Galerie: zwei Konzepte gegenüberstellen
- Supportrechner für 1 bis 12 Monate, Galerie mit Filter und Vollbild, Diagramm der Fallstudie
- Projekt: Datei hochladen, Freigabe, Übergabe, Supportbuchung, Bestätigung, Mangel und Aufgabe, Minutenkonto
- Support lässt sich keinem fremden Kundenprojekt zuordnen
- Inhalte im Adminbereich: Preis, Frage und Beitrag ändern sich überall
- PDF-Angebot, Kundenakte, interne Auswertung
- Check: erfolgreich, teilweise (JavaScript-Seite), Serverfehler, robots.txt gesperrt, unzulässiger Port, leere Eingabe, HTML-Datei ohne Übertragung, fremde Herkunft abgewiesen
- Bericht als PDF, geheimer Adressparameter erscheint nicht
- Anfrage: Neuprojekt ohne Domain, fehlende Einwilligung, Doppelklick, ohne JavaScript, Übernahme aus dem Check
- Angebot senden und annehmen, Projekt, Einladung, Anmeldung, zweiter Faktor, falscher Code
- Zwei Kunden sehen das Projekt des anderen nicht (404), Kunden sehen den internen Bereich nicht (404)
- Menü mit Tastatur, reduzierte Bewegung, ohne WebGL, langsame Verbindung
- Fallstudie ohne Anmeldung, Werte, keine Kontaktdaten im Text

## Was die Unit-Tests abdecken
Regelberechnung und unbekannte Werte, Ausschluss interner Adressen, erneute Prüfung beim Verbindungsaufbau, Zeit- und Größenlimit, Supportpreise für 1 bis 12 Monate, Ende und Erinnerung beim Support, Paketberechnung auf dem Server, Mailfehler, doppeltes Absenden, eingefrorene Preise, Werkzeuge, Sitemap, Vollständigkeit der Methodik.

## Ladezeit im Labor
`npm run messen`, Chromium, Median aus drei Läufen, Server auf demselben Rechner. Smartphone: 390 × 844, 1,6 Mbit/s, 150 ms, Prozessor vierfach gebremst. Desktop: 1440 × 900, 10 Mbit/s, 40 ms.

| Seite | LCP mobil | CLS mobil | Reaktion mobil | LCP Desktop | CLS Desktop |
|---|---|---|---|---|---|
| Startseite | 1,28 s | 0,000 | 80 ms | 0,31 s | 0,000 |
| Website-Check | 1,10 s | 0,000 | 48 ms | 0,29 s | 0,000 |
| Preise | 1,23 s | 0,000 | 96 ms | 0,29 s | 0,000 |
| Konfigurator | 1,04 s | 0,000 | 48 ms | 0,30 s | 0,000 |
| Designbeispiele | 1,16 s | 0,000 | 80 ms | 0,29 s | 0,000 |
| Support | 1,08 s | 0,000 | 64 ms | 0,28 s | 0,000 |

„Reaktion“ ist die langsamste von wenigen künstlichen Bedienungen, kein INP aus echter Nutzung. Felddaten gibt es noch nicht. Ein echter Server fügt Antwortzeit hinzu.

## Durch die Tests gefunden und behoben
- Anmeldung und zweiter Faktor scheiterten an einer Weiterleitung der Schnittstelle
- Anmeldeversuche aller Besucher zählten in einen gemeinsamen Topf
- Aufgaben standen in falscher Reihenfolge
- Mobiler Artikel war breiter als der Bildschirm
- Scrollbare Tabellen waren mit der Tastatur nicht erreichbar
- `npm run golive` startete nicht
- Seiten mit Tabellen ließen sich um 81 Pixel seitlich verschieben
- Lupe auf der Startseite fuhr über eine leere Stelle
- Druckbericht enthielt Knöpfe und fremde Abschnitte

## Gestaltung
Zwei Durchgänge, Bilder in `docs/screenshots/`. Beurteilung am Bild:
- **Erster Bildschirm:** Frage, Eingabe und Knopf liegen vor der Lupe. Bei 390 Pixeln sind Eingabe und Knopf ohne Scrollen sichtbar.
- **Motiv:** Lupe in Kopf, Check, Seitenköpfen und Aufzählungen wiedererkennbar.
- **Daumen:** Hauptknopf über die ganze Breite, in der Bildschirmmitte.
- **Schwäche:** Auf Smartphones müssen breite Tabellen seitlich gewischt werden.

## Nicht geprüft
| Punkt | Grund | Nächster Schritt |
|---|---|---|
| Firefox und Safari/WebKit | Browser hier nicht vorhanden | `npx playwright install firefox webkit` auf eigenem Rechner, Tests wiederholen |
| Docker-Build und Compose | kein Docker-Dienst in dieser Umgebung | auf Staging bauen |
| Echter Mailversand | keine Zugangsdaten | SMTP eintragen, Testanfrage senden |
| Abruf fremder Websites | bewusst nicht getestet | nach Livegang mit der eigenen Domain prüfen |
| Bildschirmleser, echte Geräte | nicht verfügbar | Startseite, Check und Anfrage mit VoiceOver oder TalkBack prüfen |
| Verständlichkeit mit Menschen | keine Testpersonen | fünf Betriebe den Check bedienen lassen |

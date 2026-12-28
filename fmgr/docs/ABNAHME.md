# Abnahme: 28.12.2026

Geprüft wurde der gebaute Stand in einem Linux-Container. Es gab keine Tests an fremden Systemen. Alle Personen und Betriebe in den Tests sind erfunden, ausgenommen die freigegebene Referenz Ulbrich.

## Ergebnisse
| Prüfung | Ergebnis |
|---|---|
| Typecheck, Lint, Build | ohne Fehler. Vier Lint-Warnungen: ein Bild in der Vorschaugrafik, dreimal bewusstes Neuladen nach der Anmeldung |
| Unit-Tests | 80 von 80 bestanden |
| Browsertests (Chromium) | 33 von 33 bestanden |
| Einrichtung aus frischem Klon | `npm ci`, Tabellen, Testdaten und Typecheck erfolgreich |
| Crawl | 63 Seiten, 59 in vier Sitemaps, 67 Bilder, 272 Sprungmarken, keine Fehler |
| WCAG-Prüfung mit axe 4.14 | alle öffentlichen Seiten und acht interne Seiten ohne Befund. Automatik findet nur einen Teil der Hürden |
| `npm audit`, Laufzeitpakete | 0 bekannte Schwachstellen |
| Sicherung und Wiederherstellung | alle Tabellen stimmen überein |

## Was die Browsertests abdecken
- 14 Seitentypen bei 360, 390, 430, 768, 1024, 1440 und 1920 Pixeln ohne seitliches Verschieben
- Check: erfolgreich, teilweise (JavaScript-Seite), Serverfehler, robots.txt gesperrt, unzulässiger Port, leere Eingabe, HTML-Datei ohne Übertragung, fremde Herkunft abgewiesen
- Bericht als PDF, geheimer Adressparameter erscheint nicht
- Anfrage: Neuprojekt ohne Domain, fehlende Einwilligung, Doppelklick, ohne JavaScript, Übernahme aus dem Check
- Angebot senden und annehmen, Projekt, Einladung, Anmeldung, zweiter Faktor, falscher Code
- Zwei Kunden sehen das Projekt des anderen nicht (404), Kunden sehen den internen Bereich nicht (404)
- Menü mit Tastatur, reduzierte Bewegung, ohne WebGL, langsame Verbindung
- Fallstudie ohne Anmeldung, Werte, keine Kontaktdaten im Text

## Was die Unit-Tests abdecken
Regelberechnung und unbekannte Werte, Ausschluss interner Adressen, erneute Prüfung beim Verbindungsaufbau, Zeit- und Größenlimit, Rabattgrenze bei gleichzeitiger Annahme, Monatstarif, Mailfehler, doppeltes Absenden, eingefrorene Preise, Werkzeuge, Sitemap, Vollständigkeit der Methodik.

## Ladezeit im Labor
`npm run messen`, Chromium, Median aus drei Läufen, Server auf demselben Rechner. Smartphone: 390 × 844, 1,6 Mbit/s, 150 ms, Prozessor vierfach gebremst. Desktop: 1440 × 900, 10 Mbit/s, 40 ms.

| Seite | LCP mobil | CLS mobil | Reaktion mobil | LCP Desktop | Reaktion Desktop |
|---|---|---|---|---|---|
| Startseite | 1,12 s | 0,000 | 64 ms | 0,26 s | 128 ms |
| SEO-Check | 1,14 s | 0,000 | 40 ms | 0,28 s | 168 ms |
| Preise | 0,80 s | 0,000 | 32 ms | 0,26 s | 24 ms |
| Fallstudie | 0,83 s | 0,000 | 40 ms | 0,20 s | 24 ms |
| Wissen | 0,80 s | 0,000 | 56 ms | 0,25 s | 32 ms |
| Beitrag | 0,78 s | 0,000 | 32 ms | 0,26 s | nicht gemessen |
| Projektanfrage | 0,72 s | 0,019 | 24 ms | 0,22 s | nicht gemessen |

„Reaktion“ ist die langsamste von wenigen künstlichen Bedienungen, kein INP aus echter Nutzung. Felddaten gibt es noch nicht. Ein echter Server fügt Antwortzeit hinzu.

## Durch die Tests gefunden und behoben
- Anmeldung und zweiter Faktor scheiterten an einer Weiterleitung der Schnittstelle
- Anmeldeversuche aller Besucher zählten in einen gemeinsamen Topf
- Aufgaben standen in falscher Reihenfolge
- Mobiler Artikel war breiter als der Bildschirm
- Scrollbare Tabellen waren mit der Tastatur nicht erreichbar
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

# Status

Stand 28. Dezember 2026. Alles läuft lokal. Es gab keine Veröffentlichung, keine Buchung, keine echte Zahlung und keine versandte Nachricht nach außen.

## Nächster Einstieg

1. Offene Punkte unter „Braucht dich“ klären. Ohne sie bleibt der Verkauf gesperrt.
2. Danach `betrieb/server-einrichten.sh` auf einem Testserver ausführen, Restore-Test dort wiederholen.
3. Als nächste Entwicklung: die mit „als Nächstes“ markierten Punkte unten.

## Fertig und geprüft

- [x] Startseite nur mit zwei Bildhälften, ohne Scrollen. Beim Darüberfahren wächst eine Hälfte auf 73 %, die andere wird dunkel
- [x] Ausführliche Bereichsseiten: jede Funktion mit Symbol, Erklärung und Beispiel, Zeitplan, Begriffe, Fragen, Kontakt und Rückruf (`resources/texte/`, `config/planer.php`)
- [x] Geführter Planer im Fenster, sieben Schritte, für beide Bereiche. Mündet in Baukasten, Designanfrage oder Beratung und nennt das kleinste passende Paket
- [x] Verwaltung „Anfragen“: alle Eingänge mit Farben, Bildern und Funktionen, Designanfragen eigens gekennzeichnet, Status und Notiz
- [x] Zwei Bereiche, zwei Marken, 12 Vorlagen für Hochzeit, Feier, Mensch und Tier
- [x] Editor ohne Konto, 14 Tage Entwurf, Übernahme ins Konto, Fassungen, Vorschau, Freigabe
- [x] Gestaltungsservice: Briefing, Bilder, Bestellung, Zuweisung, Rückfragen, Fassungen, Kommentare je Abschnitt, Freigabe
- [x] Partyspiel einzeln kaufbar: Tischcodes, Teams, Aufgaben, Missionen, Joker, Punkte, Moderation, Rangliste, Urkunden, Bingo, Quiz, Abstimmung, Leinwand
- [x] Gästeliste, Rückmeldungen, Tischplan, Musikwünsche mit DJ-Ansicht, Gästebuch mit Bild, Ton und Video, Zeitkapsel (Text), Film, ZIP-Export
- [x] Gedenkseite: Lebensgeschichte, Zeitleiste, Stammbaum, Kondolenzbuch, Kerzen, Stimmen, Nachlasskontakt, Übergabe, Offline-Archiv, Sicht eines Fremden vor der Freigabe
- [x] Versionierte Preise, Anrechnung, Preisdeckel, Gutscheine, Verlängerung, Erstattung, Rechnungen und Korrekturen als PDF
- [x] Partnerportal ohne Kundendetails, Provisionsjournal, Auszahlungsliste, Infoblatt
- [x] Verwaltung mit Pflicht zum zweiten Faktor, Gewinnrechner, Kennzahlen, Suchdatenimport
- [x] 51 Ratgeber- und Partnerseiten (7 davon Übersichten), 14 davon weitergehende Seiten zu Gedenken und Grab, 4 Gratiswerkzeuge
- [x] Widerruf ohne Konto in zwei Schritten
- [x] Verschlüsselte Sicherung, Restore-Test, Löschjournal, Veröffentlichung mit Rückfall

## Prüfergebnisse vom 28.12.2026

| Prüfung | Ergebnis |
|---|---|
| Regel- und Integrationstests | 95 von 95 bestanden, 1131 Prüfungen |
| Typprüfung PHP (Larastan Stufe 5), Lint (Pint) | ohne Fehler |
| Browserläufe Hochzeit, Gedenkseite, Planer, Beispiele und die vier großen Auftritte | bestanden |
| Zugänglichkeit: 35 Seiten in 5 Breiten mit axe, Überlauf, Tastaturfokus | keine Beanstandungen |
| Crawl: 172 Adressen, 79 in Sitemaps | keine Beanstandungen, größte Textüberschneidung 41 % |
| Ladezeit im Labor, gedrosseltes Handyprofil, 10 Seiten | LCP 0,7 bis 1,4 s, CLS höchstens 0,001, Klickreaktion höchstens 72 ms |
| Sicherung zurückspielen | Zahlen und alle Prüfsummen gleich, gelöschtes Projekt blieb gelöscht |
| Fehlerhafte Version ausrollen | automatisch zurückgegangen |
| Bekannte Lücken in Paketen (`composer audit`, `npm audit`) | keine |

Laborwerte ersetzen keine Felddaten. axe findet nur einen Teil möglicher Hürden, ein Test mit Screenreader-Nutzenden fehlt.

### 100 Gäste gleichzeitig

Eigene Datenbank, eigener Port, erzeugte Bilder. Alles lief auf einem Rechner mit 4 Kernen, einschließlich der Gäste selbst.

| Wert | Ergebnis |
|---|---|
| Ablauf | Ankunft über 20 s, je Gast 2 Aufgaben mit 2 Bildern |
| Vollständig durchgekommen | 100 von 100, 1.620 Anfragen, keine Serverfehler, keine Begrenzung |
| Durchsatz | 49 Anfragen je Sekunde mit 3 Workern, 62 mit einem |
| Antwortzeit, 95 % unter | 1,4 s, Bildabschnitte 4,0 s (3 Worker) |
| Alle 200 Bilder verarbeitet | 81 s nach Beginn mit 3 Workern. Mit einem Worker waren nach 88 s erst 107 fertig |
| Doppelt abgeschickt | 20-mal, keine doppelte Einreichung |

Grenzen: Die Rechenleistung ist der Engpass, nicht die Datenbank. Mehr als 100 gleichzeitige Gäste, lange Videos und mehrere Feiern zur selben Zeit sind nicht gemessen. Die Virenprüfung lief nur mit Testsignatur.

## Simuliert, in Produktion gesperrt

| Dienst | Lokal | Für den Betrieb |
|---|---|---|
| Zahlung | Testseite mit bestätigt, ausstehend, fehlgeschlagen, abgebrochen | Stripe Checkout ist angebunden, aber noch **nie mit echten Testschlüsseln gelaufen** |
| E-Mail | Protokolldatei | SMTP-Zugang |
| Virenprüfung | ClamAV mit eigener Testsignatur | ClamAV-Dienst mit offiziellen Signaturen |
| Objektspeicher | lokaler Ordner | S3-Anbindung ist gebaut, aber ungetestet |

## Braucht dich

- [ ] Telefonnummer für „Anrufen“ (`BETREIBER_TELEFON`). Solange sie fehlt, steht dort lokal ein gelber Hinweis, in Produktion nur die Rückrufbitte
- [ ] Betreiberangaben und Steuerstatus
- [ ] Rechtliche Prüfung, Liste in `RECHT-UND-DATENSCHUTZ.md`
- [ ] Markenrecherche, Entscheidung über eine Anmeldung
- [ ] Besitz oder Kauf der Domain `momentseiten.de` bestätigen
- [ ] Server, SMTP und Sicherungsziel auswählen, AV-Verträge
- [ ] Stripe-Testschlüssel, danach Liveschlüssel
- [ ] Preise bestätigen, sie sind Testwerte aus dem Auftrag
- [ ] Redaktionelle Abnahme der 51 Seiten, besonders Bildrechte und Genehmigung am Grab. Originalquellen waren nicht abrufbar
- [ ] Zugang zu Search Console, Bing und Keyword Planner
- [ ] Lieferant für Plaketten: Material, Preis, Lieferzeit

## Bewusst nicht angeboten

- Eigene Domain und Plakette sind sichtbar als nicht kaufbar markiert, bis Technik und Lieferant geprüft sind.
- Speicherausbau als Zusatzkauf und Partnerbranding gibt es nicht.
- Startseite und Bereichsseiten nutzen zwei Fotos aus dem Entwurf des Auftraggebers (`paar`, `kerze`). Nutzungsrecht vor dem Livegang bestätigen, siehe BILDREGISTER.md. Alle übrigen Motive sind eigene Illustrationen, austauschbar mit `bilder:import`.
- Keine Suchvolumina und keine KI-Stichproben. Die 30 Testfragen stehen mit leeren Ergebnissen bereit.

## Als Nächstes

- [ ] Stripe im Testmodus durchspielen, einschließlich Webhook und Teilerstattung
- [ ] S3-Speicher gegen MinIO testen (`docker compose up -d`), hier lief kein Docker-Dienst
- [ ] Bedienung auf echten iPhones und Android-Geräten, in Safari und Firefox. Bisher nur Chromium
- [ ] Gedruckte Codes scannen: Papier, Folie, Metall, Stein
- [ ] Zweisprachige Einladungen ausbauen
- [ ] 22 geplante Themen aus `research/redaktionsplan.md`
- [ ] Externer Sicherheitstest vor größerer Werbung

## Ausbau mit Beispielen und Einblicken

- `/eventvault/beispiele/` und `/evermemory/beispiele/`: acht fertige Beispielseiten (fünf Feiern, drei Gedenkseiten), scrollbares Handy mit der echten Seite, Rundgang aus Sicht der Gäste, Blick in die Verwaltung.
- Bereichsseiten: Beispielreihe, Rundgang, Kartenstapel mit echten Aufgaben, Namensprobe mit Übergabe an den Planer.
- Unterseiten und Ratgeber zeigen passende Bildschirmfotos, Zuordnung in `config/einblicke.php`, Erzeugung mit `werkzeug/einblicke.mjs`.
- Mitmach-Bereich der Gäste neu gestaltet: Symbolleiste, Karten, Rangliste mit Plätzen. Fehler behoben: Lange Musikwünsche liefen aus dem Bild.
- Tests: `tests/Feature/BeispieleTest.php`, `tests/e2e/beispiele.mjs`.

## Die vier großen Auftritte

| Funktion | Gast oder Besucher | Verwaltung | Eigene Seite |
|---|---|---|---|
| Das lebende Mosaik | `/s/…/mosaik`, Leinwand mit `?beamer=1` | „Am Abend“: Zielbild, Größe, Uhrzeit für den letzten Stein, Poster (rund 6000 Bildpunkte) | `/eventvault/mosaik/` |
| Das Lichtermeer | `/s/…/licht` | „Am Abend“ und DJ-Ansicht: vier Lichtspiele, Farben, eigener Code | `/eventvault/lichtermeer/` |
| Der Abend aus allen Augen | `/s/…/zeitreise` | entsteht von allein | `/eventvault/zeitreise/` |
| Dinge, die erzählen | `/s/…/dinge`, `/s/…/ding/…` | „Dinge, die erzählen“: Bild, Aufnahme, Abschrift, Etiketten | `/evermemory/dinge-die-erzaehlen/` |

- Mosaik, Lichtermeer und Zeitreise gehören zu EventVault Deluxe und höher, die Dinge zu EverMemory Plus und höher. Preisfassung `2026-12-test-2`. Eine neue Fassung wird erst gültig, wenn sie in der Verwaltung aktiviert ist.
- Mosaik und Zeitreise zeigen nur freigegebene Bilder mit Einwilligung. Verglichen werden Durchschnittsfarben, keine Gesichter.
- Das Licht leuchtet über den Bildschirm. Die Taschenlampe können Internetseiten nicht verlässlich steuern. Handys fragen alle drei Sekunden nach dem Start, danach rechnet jedes Handy selbst.
- Tests: `tests/Feature/GlanzstueckeTest.php`, `tests/e2e/glanzstuecke.mjs`.
- [ ] Lichtermeer mit 50 und mehr echten Handys in einem Saal proben. Bisher im Browser mit drei Geräten geprüft
- [ ] Aufnahme mit dem Mikrofon auf echten Geräten prüfen

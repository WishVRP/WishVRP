# Status FMGR: 28.12.2026

Nur lokal lauffähig. Nichts ist veröffentlicht, es wurde keine Nachricht versendet und nichts gekauft.

| Abschnitt | Stand |
|---|---|
| A Startseite, Lupe, Marke | fertig, zwei Gestaltungsdurchgänge |
| B Check, drei Angebote, Anfrage | fertig, im Browser getestet |
| C Kernseiten, 41 Fachseiten, Fallstudie, Redaktion, Abläufe | fertig, menschliche Abnahme der Beiträge offen |
| D Interner Bereich, Kundenbereich, Berichte, Tests | fertig. Docker-Betrieb ungetestet |

**62 öffentliche Seiten im Seitenplan:** 19 Kernseiten einschließlich Methodik, Beispielbericht und Hilfe, 41 Fachseiten (28 Wissensbeiträge, 6 Branchen, 7 Werkzeuge) und 2 Pflichtseiten. Der Crawl zählt zusätzlich die Anmeldeseite. Weitere 95 Themenideen in `docs/seo/themenideen.csv`, davon einige bewusst mit vorhandenen Seiten zusammengelegt.

## Entscheidungen des Betreibers
| Offen | Wohin | Folge, solange offen |
|---|---|---|
| Domain | `SITE_URL` | kein Livebetrieb |
| Name, Anschrift, Rechtsform, E-Mail | `OPERATOR_*` | gelbe Markierungen auf Kontakt, Über FMGR, Impressum und Datenschutz |
| Steuerregel | `TAX_MODE` | keine Rechnungen |
| Freigabe der Preise | `APPROVED_PRICES` | Hinweis „Geplante Preise“ |
| Einführungspreise 349, 999 und 99 Euro, Dauer des Monatspreises | `PROMO_ACTIVE`, `PROMO_MONTHLY_DURATION` | nur Regelpreise sichtbar |
| Mailzugang | `SMTP_*`, `MAIL_FROM`, `MAIL_TO` | Nachrichten bleiben im Testpostfach |
| Impressum, Datenschutz, Vertragsangaben | Fachprüfung, dann `APPROVED_*` | kein Livebetrieb |

## Bitte gegenlesen
- Alle 34 Beiträge. Geschrieben mit KI-Unterstützung und Originalquellen, noch von keinem Menschen abgenommen. Danach `npm run redaktion -- freigeben …`
- Die Aussage „Vertrauliche Unterlagen geben wir nicht ohne Ihre Zustimmung in fremde KI-Dienste“
- Ablauf auf `/arbeitsweise/`: Entwurf aus Startseite und Leistungsseite, Umgang mit KI

## Fehlende Dienste
Search Console, Bing Webmaster Tools, Keyword Planner und PageSpeed-Schlüssel. Suchvolumina fehlen deshalb. Einzelheiten in `docs/seo/RECHERCHE.md`.

## Kosten
Alle Bausteine laufen ohne Lizenzkosten. Es bleiben Server, Domain, Mailversand und Speicher für Sicherungen, dazu die Rechtsprüfung. Angebote wurden nicht eingeholt. Grobe Annahme ohne Prüfung: 10 bis 30 Euro im Monat ohne Rechtsprüfung.

## Reihenfolge ab jetzt
1. Betreiberangaben und Domain eintragen
2. Beiträge und Preise abnehmen
3. Staging nach `docs/BETRIEB.md` aufsetzen, Mailempfang testen
4. Rechtstexte prüfen lassen
5. `npm run golive`, dann über den Livegang entscheiden
6. Nach 28 Tagen Suchdaten auswerten und die nächsten A-Themen schreiben

# FMGR: Arbeitsstand

Stand: 30.12.2026. Mit dieser Datei lässt sich die Arbeit nach einer Unterbrechung fortsetzen. Nichts ist veröffentlicht, keine Nachricht wurde an echte Empfänger gesendet.

## Aufgaben nach Auftrag

| Nr. | Bereich | Stand | Wo im Projekt |
|---|---|---|---|
| 1 | Bestand geprüft, Marke erhalten, Duplikate entfernt | erledigt | `docs/MARKE.md`, `src/components/` |
| 2 | Positionierung, Sie-Ansprache | erledigt | alle öffentlichen Seiten |
| 3 | Altes Modell entfernt | erledigt | Test „Altes Modell ist nirgends mehr sichtbar“. Alte Angebots- und Rechnungsfelder bleiben für historische Daten lesbar |
| 4 | Zentrale Preise, Prüfung auf dem Server | erledigt | `src/config/katalog.ts`, Tabelle `inhalte`, `src/lib/planung.ts` |
| 5 | SEO & GEO Komplettoptimierung, 249 € | erledigt | `/seo-geo-optimierung/` |
| 6 | Onepager, Business, Premium, Individuell | erledigt | `/webdesign/`, `/preise/` |
| 7 | Optionaler Support mit Rechner | erledigt | `/support/`, `src/lib/support.ts` |
| 8 | Startseite | erledigt | `src/app/page.tsx` |
| 9 | Verkaufspsychologie ohne Tricks | erledigt | Handlungsaufforderungen, Paketvergleich, Empfehlung im Konfigurator |
| 10 | Konfigurator | erledigt | `/website-planen/` |
| 11 | Designgalerie, 20 Branchen | erledigt | `/webdesign/beispiele/` |
| 12 | Website-Check | erledigt | `/seo-check/`, `src/lib/check/`, `services/checker/` |
| 13 | Fallstudie und Referenzsystem | erledigt | `/ergebnisse/`, `src/config/referenzen.ts` |
| 14 | Navigation, Seitenliste, Weiterleitungen | erledigt | `src/config/nav.ts`, `docs/WEITERLEITUNGEN.md` |
| 15 | Branchenseiten | erledigt | `src/config/branchen-seiten.ts`, `content/branchen/` |
| 16 | Technische SEO- und GEO-Grundlagen | erledigt | `src/lib/seo.tsx`, Sitemaps, robots.txt |
| 17 | Wissensbereich, 20 Themen | erledigt, Abnahme durch einen Menschen offen | `content/wissen/`. Sechs weitere Themen als Entwurf |
| 18 | Design, mobile Leiste, Barrierefreiheit | erledigt | `src/styles/` |
| 19 | Adminbereich | erledigt | `/intern/` |
| 20 | Kundenbereich | erledigt | `/portal/` |
| 21 | Automatisierungen, Nachrichten | erledigt, SMTP offen | `src/lib/business.ts`, `src/lib/vorlagen.ts`, `scripts/aufraeumen.ts` |
| 22 | Wirtschaftlichkeit, intern | erledigt | Projektseite, `/intern/auswertung/` |
| 23 | Anonyme Zählung, zehn Ereignisse | erledigt, ab Werk aus | `MEASURE_FUNNEL` |
| 24 | Technik und Sicherheit | erledigt | siehe Tests |
| 25 | Qualitätskontrolle | erledigt, Ausnahmen unten | `docs/ABNAHME.md` |
| 26 | Bericht | erledigt | Abschlussbericht im Chat, diese Datei |

**In Arbeit:** nichts.

## Offen vor der Veröffentlichung
`npm run golive` listet die Punkte jederzeit aktuell auf.

| Was fehlt | Wer | Wo eintragen |
|---|---|---|
| Domain | Betreiber | `SITE_URL` |
| Name, Rechtsform, Anschrift, E-Mail, Telefon | Betreiber | interner Bereich, Inhalte, Unternehmen, oder `OPERATOR_*` |
| Steuerregel | Betreiber mit Steuerberatung | `TAX_MODE` |
| Freigabe der Preise | Betreiber | `APPROVED_PRICES` |
| Impressum, Datenschutz, AGB | Fachprüfung | `APPROVED_IMPRINT`, `APPROVED_PRIVACY`, `APPROVED_TERMS` |
| Mailzugang | Betreiber | `SMTP_*`, `MAIL_FROM`, `MAIL_TO` |
| Gegenlesen der Beiträge | Betreiber | `npm run redaktion -- freigeben …` |
| Namen der Fotografen, Lizenz je Bild | Betreiber | `assets/entwurfsbilder.json` |
| Aussagen über FMGR bestätigen (persönliche Ansprechperson, Umgang mit KI, Arbeitsweise) | Betreiber | `/ueber-uns/`, `/arbeitsweise/` |
| Hosting, Staging, Sicherungsziel | Betreiber | `docs/BETRIEB.md` |

## Technische Abhängigkeiten
- Node 22, PostgreSQL 16. Lokal: Datenbanken `fmgr` und `fmgr_test`.
- Zwei Prozesse: Website und Abrufdienst für den Check. Beide startet `npm run dev` oder `npm start`.
- Täglich per Cron: `scripts/aufraeumen.ts`. Ohne diesen Lauf endet Support zwar rechnerisch, aber Status und Erinnerung fehlen.
- Optional: Google PageSpeed (`PAGESPEED_API_KEY`). Ohne Schlüssel bleibt die Kategorie Performance auf das beschränkt, was der Abruf selbst zeigt.
- Zahlungsanbieter: bewusst keiner. Zahlungseingänge werden nach Kontoauszug von Hand erfasst.

## Testergebnisse
Letzter vollständiger Lauf am 30.12.2026, Einzelheiten in der [Abnahme](docs/ABNAHME.md):
- Unit-Tests 131 von 131, Browsertests (Chromium) 46 von 46
- Typecheck und Build ohne Fehler, Lint ohne Fehler mit sechs Warnungen
- Crawl über 113 Seiten ohne Fehler, `npm audit` ohne bekannte Schwachstellen
- Nicht prüfbar in dieser Umgebung: Firefox, Safari, Docker, echter Mailversand, echte Geräte
- Die Browsertests nicht neben Build, Lint oder Export laufen lassen. Unter Last überschreiten die Check-Tests ihr Zeitlimit.

## Weiterarbeiten
1. `npm ci && npm run setup && npm run dev`, Zugänge stehen in `.lokal-zugang.txt`.
2. Vor jeder Übergabe: `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e`, danach `npm run crawl` bei laufendem Server.
3. Nach Änderungen an Designkonzepten: `node scripts/entwuerfe.mjs`.
4. Neue Themen: `docs/seo/themenideen.txt`, danach `npm run recherche`.

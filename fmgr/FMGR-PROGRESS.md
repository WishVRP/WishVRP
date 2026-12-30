# FMGR: Arbeitsstand

Stand: 30.12.2026. Mit dieser Datei lässt sich die Arbeit nach einer Unterbrechung fortsetzen. Kein Livesystem wurde verändert, keine Nachricht ging an echte Empfänger.

Aktueller Auftrag: **Finaler Design-, Conversion- und Funktionsfeinschliff** (22 Abschnitte). Der frühere Auftrag „Finale Website-Entwicklung“ ist abgeschlossen und steckt in diesem Stand.

## Aufgaben nach Auftrag
| Nr. | Bereich | Stand | Wo im Projekt |
|---|---|---|---|
| 1 | Bestand geprüft, Marke erhalten | erledigt | `docs/MARKE.md` |
| 2 | Startbereich mit austauschbarer Überschrift | erledigt | `src/components/start/hero.tsx`, `src/config/hero.ts` |
| 3 | Lupe als bedienbare Vorführung | erledigt | `src/components/start/schau.tsx` |
| 4 | Gründer und persönliche Betreuung | erledigt, Porträtfoto fehlt | `/ueber-uns/`, Startseite |
| 5 | Preisbegründung | erledigt | `src/components/preisgrund.tsx` |
| 6 | Preise, § 19 UStG, eine Quelle | erledigt, Bestätigung offen | `src/config/katalog.ts`, `TAX_MODE` |
| 7 | Kostenvergleich | erledigt | `src/components/kostenvergleich.tsx` |
| 8 | Website-Check | erledigt | `/seo-check/`, `src/lib/check/`, `services/checker/` |
| 9 | Persönliches Angebot nach dem Check | erledigt | `src/components/check/report-view.tsx` |
| 10 | PDF-Bericht | erledigt | `src/lib/pdf-bericht.ts` |
| 11 | Galerie mit 20 eigenen Aufbauten, Vergleich, Live-Ansicht | erledigt | `src/components/galerie.tsx`, `src/components/entwurf/` |
| 12 | Konfigurator verkürzt | erledigt | `src/components/planer.tsx`, `src/lib/planung.ts` |
| 13 | Fallstudie Ulbrich | erledigt | `/ergebnisse/messermanufaktur-ulbrich/` |
| 14 | Kontaktwege, passende Handlung je Seite | erledigt, Nummern fehlen | `src/config/kontakt.ts` |
| 15 | FAQ | erledigt | `src/config/faq.ts` |
| 16 | Rechtliches | vorbereitet, Fachprüfung offen | Impressum, Datenschutz, AGB, `src/config/rechtliches.ts` |
| 17 | Funktionsprüfung | erledigt | [FMGR-FUNCTION-STATUS.md](FMGR-FUNCTION-STATUS.md) |
| 18 | SEO-Vorbereitung | erledigt | [FMGR-SEO-PREPARATION.md](FMGR-SEO-PREPARATION.md), `/intern/seiten/` |
| 19 | Feinschliff auf zehn Breiten | erledigt | 16 Seiten × 10 Breiten ohne Überlauf |
| 20 | Betrieb | vorbereitet, Docker ungetestet | [FMGR-DEPLOYMENT.md](FMGR-DEPLOYMENT.md), [FMGR-LAUNCH-CHECKLIST.md](FMGR-LAUNCH-CHECKLIST.md) |
| 21 | Qualitätssicherung | erledigt | unten und [docs/ABNAHME.md](docs/ABNAHME.md) |
| 22 | Abschluss | erledigt | Bericht im Chat |

**In Arbeit:** nichts.

## Offen
Alles in [FMGR-LAUNCH-CHECKLIST.md](FMGR-LAUNCH-CHECKLIST.md). `npm run golive` nennt die Punkte jederzeit aktuell.

## Zuletzt geändert
- Passwort zurücksetzen und Zugang selbst einrichten, mit neutraler Antwort und begrenzter Zahl an Nachrichten
- Check zur Anfrage: Leistung und Adresse werden nicht noch einmal gefragt
- Interne Seitenübersicht, rechtliche Checkliste, Steuernummer auf Rechnungen
- `.env.example` vollständig
- Kontrast des Preiszusatzes „einmalig“ auf dunklem Grund, Lupe auf Tablets, Kopfzeile bei 320 Pixeln

## Testergebnisse
- Unit-Tests 145 von 145, Browsertests (Chromium) 57 verschiedene, alle bestanden. Im letzten Gesamtlauf scheiterte ein Test, weil er nicht auf eine Nachricht wartete. Test korrigiert, die Datei danach mit 12 von 12 bestanden
- Typecheck und Build ohne Fehler, Lint ohne Fehler mit vier Warnungen
- Crawl über 115 Seiten ohne Fehler, `npm audit` ohne bekannte Schwachstellen
- Ladezeit im Labor: LCP mobil 1,0 bis 1,3 s, keine Layoutsprünge
- Nicht prüfbar in dieser Umgebung: Firefox, Safari, Docker, echter Mailversand, echte Geräte, Website-Check gegen fremde Websites

## Technische Abhängigkeiten
- Node 22, PostgreSQL 16. Lokal: Datenbanken `fmgr` und `fmgr_test`
- Zwei Prozesse: Website und Abrufdienst. Beide startet `npm run dev` oder `npm start`
- Täglich per Cron: `scripts/aufraeumen.ts`
- Optional: `PAGESPEED_API_KEY`
- Kein Zahlungsanbieter: Zahlungseingänge werden von Hand erfasst

## Weiterarbeiten
1. `npm ci && npm run setup && npm run dev`, Zugänge stehen in `.lokal-zugang.txt`.
2. Vor jeder Übergabe: `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e`, danach `npm run crawl` bei laufendem Server.
3. Browsertests nicht neben Build, Lint oder Export laufen lassen.
4. Nach Änderungen an Designkonzepten: `node scripts/entwuerfe.mjs`. Nach neuen Seiten: `npm run seitenliste`.
5. Klickbare Vorschau ohne Server: `node scripts/vorschau.mjs <leerer Ordner>` bei laufendem gebauten Stand.

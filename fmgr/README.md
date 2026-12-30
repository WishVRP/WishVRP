# FMGR

Website, Website-Check, Konfigurator, Designgalerie, interner Bereich und Kundenbereich. Stand der Arbeit: [FMGR-PROGRESS.md](FMGR-PROGRESS.md)

## Lokal starten
Voraussetzung: Node 22 und PostgreSQL 16 mit leerer Datenbank `fmgr` (Benutzer und Passwort `fmgr`, nur lokal). Für Tests zusätzlich eine leere Datenbank `fmgr_test`.

```bash
npm ci
npm run setup   # .env.local, Tabellen, erfundene Testdaten
npm run dev     # http://localhost:3000, Abrufdienst auf 4100
```

Zugänge der Testkunden stehen danach in `.lokal-zugang.txt`. Diese Datei wird nicht eingecheckt. Lokal verlässt keine Mail den Rechner, alles liegt unter `/intern/postfach/`.

Gebauten Stand starten: `npm run build && npm start`

## Prüfen
| Befehl | Zweck |
|---|---|
| `npm run typecheck`, `npm run lint` | Typen und Stil |
| `npm test` | Regeln, Preise, Abrufschutz, Angebote. Nutzt die Datenbank `fmgr_test` und leert sie |
| `npm run build && npm run test:e2e` | Browsertests auf Port 3100 mit eigener Umgebung. Nicht gleichzeitig mit `npm test` |
| `npm run crawl` | Links, Titel, Canonicals, JSON-LD, Sitemaps am laufenden Stand |
| `npm run messen` | Ladezeit im Labor am laufenden Stand |
| `npm run redaktion -- pruefen` | veraltete, verwaiste und doppelte Beiträge |
| `npm run golive` | was vor dem Livebetrieb fehlt |

## Wo steht was?
- Preise, Umfang, Support: Vorgaben in `src/config/katalog.ts`, Änderungen im internen Bereich unter „Inhalte“ (Tabelle `inhalte`)
- Konfigurator: Regeln in `src/lib/planung.ts`, Oberfläche in `src/components/planer.tsx`
- Designkonzepte: `src/config/designs.ts`, `src/components/entwurf/`, Bilder neu erzeugen mit `node scripts/entwuerfe.mjs`
- Branchen: `src/config/branchen.ts`, `src/config/branchen-seiten.ts`
- Suchseiten wie `/website-kosten/`: `src/config/landing.ts`
- Nachrichten: `src/lib/vorlagen.ts`
- Betreiber und Schalter: `.env`, Vorlage `.env.example`
- Titel und Beschreibungen der Kernseiten: `src/config/pages.ts`
- Beiträge: `content/wissen/`, `content/branchen/`, eigene Beiträge im internen Bereich
- Zahlen der Fallstudie: `src/config/case-ulbrich.ts`
- Prüfregeln: `src/lib/check/`, Abrufdienst: `services/checker/`
- Datenbank: `db/migrations/`

## Redaktion
Neuer Beitrag mit `status: entwurf`. Nur `freigegeben` erscheint öffentlich.
`npm run redaktion -- status wissen/name pruefung`, nach sachlicher Prüfung `npm run redaktion -- freigeben wissen/name --von "Name"`. Danach neu bauen.

## Weiterlesen
[Arbeitsstand](FMGR-PROGRESS.md) · [Funktionen und Status](FMGR-FUNCTION-STATUS.md) · [Bereitstellung](FMGR-DEPLOYMENT.md) · [Launch-Checkliste](FMGR-LAUNCH-CHECKLIST.md) · [SEO-Vorbereitung](FMGR-SEO-PREPARATION.md) · [Abnahme](docs/ABNAHME.md) · [Betrieb](docs/BETRIEB.md) · [Marke](docs/MARKE.md) · [Recherche](docs/seo/RECHERCHE.md) · Abläufe in `docs/prozesse/`

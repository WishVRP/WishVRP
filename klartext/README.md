# KLARTEXT

KI-gestützte Analyse- und Self-Discovery-Plattform. Sechs Analyseprodukte plus Analysepaket, kostenlose Vorschau,
Einmalzahlungen über Stripe, Gastkauf oder optionales Konto, PDF-Berichte und ein geschütztes Admin-Dashboard.

> Eigenständige Anwendung im Unterordner `klartext/`. Sie hat keine Verbindung zur Ulbrich-Website im übrigen Repository.

Dazu kommt ein Ratgeber unter `/ratgeber/` mit 23 SEO-Artikeln (`content/ratgeber/*.md`) und englischen Guides unter `/en/guides/` (`content/en/guides/*.md`).

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Three.js · Drizzle ORM · PostgreSQL (Supabase) / PGlite ·
Anthropic API · Stripe · pdf-lib · Vitest · Playwright

## Schnellstart (lokal, ohne Zugangsdaten)

```bash
cd klartext
npm install
cp .env.example .env
# Für einen Probelauf ohne Schlüssel in .env setzen:
#   AI_PROVIDER=mock  PAYMENT_PROVIDER=mock  KLARTEXT_TEST_MODE=1
npm run dev                       # http://localhost:3000
npm run admin:create -- admin@example.com 'ein-sicheres-passwort'   # Server vorher stoppen (PGlite ist Ein-Prozess)
```

Ohne `DATABASE_URL` startet ein eingebettetes PostgreSQL (PGlite) unter `.data/pglite`. Es migriert sich selbst und
wird beim ersten Start mit dem Produktkatalog befüllt.

Im **Testmodus** ist jede KI-Ausgabe als „[Testmodus – keine echte KI-Analyse]“ gekennzeichnet. Die Zahlung läuft
über eine simulierte Checkout-Seite. Auf jeder Seite erscheint ein Hinweis, dass der Testmodus aktiv ist.

## Mit echten Diensten

| Variable | Zweck |
|---|---|
| `DATABASE_URL` | PostgreSQL-Verbindung (Supabase: *Project Settings → Database → Connection string*, Pooler-URL mit `sslmode=require`) |
| `ENCRYPTION_KEY` | 32 Byte, base64. Damit werden Eingaben, Vorschauen und Berichte verschlüsselt. **Pflicht in Produktion, danach nicht mehr ändern.** |
| `ANTHROPIC_API_KEY` | API-Schlüssel aus der Claude Console |
| `STRIPE_SECRET_KEY` | zunächst `sk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` des Endpunkts `{APP_URL}/api/stripe/webhook/` |
| `SMTP_URL`, `MAIL_FROM` | Versand von Passwort-Reset und Zahlungsbestätigung |
| `CRON_SECRET` | schützt `/api/cron/cleanup/` (tägliche Löschläufe) |
| `APP_URL` | öffentliche URL ohne Slash am Ende |

Alle Variablen mit Erklärung stehen in [`.env.example`](.env.example).

```bash
npm run db:migrate     # Migrationen (drizzle/) inkl. Row Level Security
npm run db:seed        # Kategorien, 6 Analysen, Paket, Content-Ideen (überschreibt nichts)
npm run admin:create -- admin@example.com 'passwort'
npm run build && npm start
```

**Stripe-Webhook** mit diesen Ereignissen einrichten: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`.
Lokal: `stripe listen --forward-to localhost:3000/api/stripe/webhook/`.

## Tests

```bash
npm test               # 134 Unit-/Integrationstests (Vitest, In-Memory-Postgres, KI und Stripe gemockt)
npm run build && npm run test:e2e   # 16 Browser-Tests (Playwright) gegen den Produktions-Build im Testmodus
npm run typecheck
```

Die Tests decken ab: Registrierung, Login, Passwort-Reset, Gastkauf, kostenlose und Premium-Analyse, Testzahlung,
Webhook-Verarbeitung (Signatur, Idempotenz, asynchrone Zahlung, Ablauf, Erstattung), Doppelzahlung mit automatischer
Erstattung, Freischaltung, PDF-Erstellung, Paket-Codes, Admin-Zugriff und Rechteprüfung, Datenlöschung, Löschfristen,
Rate-Limits, KI-Fehlerbehandlung (Ablehnung, Abbruch, Netzwerkfehler), Kostenbremse, CSRF-Schutz und die mobile Darstellung.

## Dokumentation

- [Architektur & Entscheidungen](docs/architektur.md)
- [KI-Engine, Prompts, Kostenkontrolle](docs/ki.md)
- [Datenschutz & Sicherheit (technisch)](docs/datenschutz-technik.md)
- [Marketing, SEO, Themenrecherche, Ratgeber](docs/marketing.md)
- [Themenplan Kommunikation (Cluster 2)](docs/themenplan-kommunikation.md)
- [Keyword-Cluster & Kannibalisierungsregeln](docs/keyword-cluster.md)
- [Strukturierte Daten (JSON-LD), OG-Bilder](docs/strukturierte-daten.md)
- [Mehrsprachigkeit (Englisch), hreflang](docs/mehrsprachigkeit.md)
- [SEO-/GEO-Audit mit Lighthouse-Messwerten](docs/seo-audit.md)
- [KI-Sichtbarkeit (GEO): Bericht, Monitor, Aktionsplan](docs/ki-sichtbarkeit.md)
- [Interne Verlinkung (Hub & Spoke, Kennzahlen)](docs/interne-verlinkung.md)
- [Umsatz-Funktionen: Nachfrage, Zusatz-Analyse, Gutschein](docs/umsatz-funktionen.md)
- [Deployment & Betrieb](docs/deployment.md)

# Architektur

## Überblick

```
Browser ──► Next.js (App Router, Server Components, Server Actions, Route Handler)
              │
              ├── src/lib/analyses   Analyse-Lebenszyklus (anlegen → Vorschau → freischalten → Bericht)
              ├── src/lib/ai         Gemeinsame KI-Engine (Anthropic), Prompts, Schemas, Kosten
              ├── src/lib/payments   Checkout, Fulfillment, Webhook, Paket-Guthaben
              ├── src/lib/auth       Sitzungen, Rollen, Passwort-Reset
              ├── src/lib/admin      Kennzahlen
              └── src/db             Drizzle-Schema, Migrationen, Seed
                     │
                     └── PostgreSQL (Supabase) | PGlite (lokal/Tests)
Externe Dienste: Anthropic API · Stripe Checkout + Webhooks · SMTP
```

## Eine Engine für alle Analysen

Ein Produkt ist ein **Datensatz**, kein Code. Dazu gehören Fragenkatalog (JSON), Berichtsabschnitte, Produkt-Systemprompt,
Preis, Modell-Overrides und die Optionen Antwortvorschläge und Foto-Upload. Alle Produkte nutzen dieselben Schritte:

1. `validateAnswers` prüft die Antworten serverseitig gegen den Fragenkatalog.
2. `createAnalysis` speichert die Eingaben verschlüsselt und erzeugt die kostenlose Vorschau (`PreviewSchema`).
3. `startCheckout` → Stripe → `fulfillOrder` (idempotent) → `unlockAnalysis`.
4. `ensureReport` erzeugt den vollständigen Bericht (`ReportSchema`) genau einmal und löscht danach die Eingaben.

**Neue Analysen** lassen sich deshalb im Admin unter *Produkte → Neue Analyse* (oder *Duplizieren*) anlegen,
ohne dass die Anwendung umgebaut werden muss.

## Wichtige Entscheidungen

| Thema | Entscheidung | Begründung |
|---|---|---|
| Ort im Repo | Unterordner `klartext/` | Das Repository enthält bereits die Ulbrich-Website. KLARTEXT bleibt vollständig getrennt und lässt sich mit `git subtree split -P klartext` in ein eigenes Repo übernehmen. |
| Datenbank | PostgreSQL über Drizzle; Supabase als Hosting vorgesehen | Typsichere Abfragen, versionierte SQL-Migrationen. Mit PGlite laufen Entwicklung und Tests ohne Datenbankserver. |
| Authentifizierung | Eigene Sitzungen (scrypt, HttpOnly-Cookie, Token-Hash in der DB) statt Supabase Auth | Gastkäufe brauchen ohnehin eigene Zugriffstoken. So bleibt alles in einer Datenbankverbindung, ist komplett testbar und hängt nicht vom Supabase-Client ab. Ein Wechsel zu Supabase Auth ist möglich, da `users.id` eine UUID ist. |
| RLS | `ENABLE ROW LEVEL SECURITY` auf allen Tabellen, keine Policies | Die öffentliche Supabase-REST-API (anon/authenticated) hat damit keinen Zugriff. Die App greift nur serverseitig als Tabelleneigentümer zu. |
| Gastzugang | Geheimes 192-Bit-Token in der URL; in der DB nur der SHA-256-Hash plus eine verschlüsselte Kopie für den Link in der Bestätigungsmail | Kein Konto nötig, nicht erratbar. |
| Bericht nach Zahlung | Webhook **und** Erfolgsseite (Stripe-Abfrage) lösen dasselbe idempotente Fulfillment aus. Die Generierung läuft per `after()` und wird vom Status-Polling neu angestoßen. | Kommt der Webhook verspätet, gibt es trotzdem keine Wartezeit. Mehrfache Aufrufe sind sicher, weil der Bericht per bedingtem `UPDATE … RETURNING` beansprucht wird. |
| Doppelzahlung | Offene Checkout-Sitzung wird wiederverwendet; ein partieller Unique-Index erlaubt nur eine bezahlte Bestellung je Analyse; eine zweite Zahlung wird automatisch erstattet | Verhindert doppelte Zahlungen und doppelte Freischaltungen |
| Pakete | Code mit Guthaben (Tabelle `credits`), einlösbar nach jeder Vorschau; mit Konto automatisch hinterlegt | Funktioniert auch für Gäste |
| UI | Eigene Komponenten im shadcn-Stil (Tailwind-Utilities) statt shadcn-CLI | Die CLI braucht Netzwerkzugriff auf ui.shadcn.com. Das Ergebnis ist gleichwertig und ohne Laufzeitabhängigkeiten. |
| Weltkugel | Three.js mit eigenen Shadern (Punktwolke, Fresnel-Glow, Halo, animierte Bögen, Partikel), dynamisch nachgeladen | Volle Kontrolle über Performance: Punktzahl und DPR je Gerät, Pause außerhalb des Sichtbereichs, statisch bei `prefers-reduced-motion`, CSS-Fallback ohne WebGL |
| CSP | Nonce pro Anfrage (`src/proxy.ts`); keine `style`-Attribute im Markup | Ohne externe Skripte oder Fonts; Schriften kommen per `@fontsource` vom eigenen Server |
| Analytics | Eigene, cookielose Zählung (Pfad, Verweis-Domain, UTM) | Keine Einwilligung nötig, keine IP-Speicherung |

## Datenmodell (Kurzfassung)

`users`, `sessions`, `password_resets` · `categories`, `products` · `analyses` (verschlüsselt: Eingaben, Vorschau, Bericht) ·
`orders` (Status, Erstattung, Widerrufsverzicht-Zeitpunkt) · `credits` · `processed_events` (Webhook-Idempotenz) ·
`ai_calls` (Tokens, Kosten, Fehler – ohne Inhalte) · `settings` · `page_views` · `content_ideas` · `rate_limits`

## Routen

| Öffentlich | |
|---|---|
| `/` | Startseite mit Weltkugel |
| `/analysen/`, `/analysen/{slug}/` | Übersicht, Produktseite mit Fragebogen |
| `/ergebnis/{token}/` (+ `/pdf/`) | Vorschau, Kauf, Bericht, PDF |
| `/kauf/erfolg/`, `/kauf/abgebrochen/`, `/kauf/testzahlung/` | Rückkehr von Stripe / Test-Checkout |
| `/{kategorie}/{thema}/` | SEO-Landingpages (`src/content/landings.ts`) |
| `/konto/…` | Anmelden, Registrieren, Passwort, Käufe, Analysen, Einstellungen, Löschen |
| `/so-funktioniert-es/`, `/ueber-uns/`, `/faq/`, `/impressum/`, `/datenschutz/`, `/ki-hinweise/`, `/agb/`, `/widerruf/` | Inhalts- und Rechtsseiten (Platzhalter markiert) |
| **API** | `POST /api/analyses/`, `GET /api/analyses/{token}/status/`, `POST /api/checkout/`, `POST /api/stripe/webhook/`, `POST /api/track/`, `GET /api/cron/cleanup/` |
| **Admin** | `/admin/` (Dashboard), `/admin/produkte/`, `/admin/bestellungen/`, `/admin/ki/`, `/admin/marketing/`, `/admin/content/` – jede Seite und jede Aktion prüft serverseitig `role = admin` |

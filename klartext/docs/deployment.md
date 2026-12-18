# Deployment & Betrieb

## Empfohlen: Vercel + Supabase (EU)

1. **Supabase-Projekt** in einer EU-Region anlegen. Die Connection-String des Poolers (Transaction-Modus, Port 6543) als `DATABASE_URL` verwenden.
   Für Migrationen besser die direkte Verbindung (Port 5432) nehmen:
   `DATABASE_URL=… npm run db:migrate && npm run db:seed`
2. **Vercel-Projekt** mit Root Directory `klartext` anlegen. Alle Variablen aus `.env.example` setzen, insbesondere
   `ENCRYPTION_KEY`, `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SMTP_URL`, `CRON_SECRET` und `APP_URL`.
   `KLARTEXT_TEST_MODE` **nicht** setzen. Region `fra1` ist in `vercel.json` vorgegeben.
3. **Cron**: `vercel.json` ruft täglich `/api/cron/cleanup/` auf. Vercel sendet dabei automatisch `Authorization: Bearer $CRON_SECRET`.
4. **Stripe** (Testmodus): Webhook-Endpunkt `https://<domain>/api/stripe/webhook/` mit den Ereignissen aus dem README anlegen.
   In den Stripe-Einstellungen Belege per E-Mail und Rechnungen aktivieren. Die Checkout-Sitzung erzeugt mit `invoice_creation` eine Rechnung.
5. **Admin anlegen**: lokal mit Produktions-`DATABASE_URL` `npm run admin:create -- <email> <passwort>` ausführen.
6. **Live gehen**: Rechtstexte ersetzen (siehe `docs/datenschutz-technik.md`), danach Stripe auf Live-Schlüssel umstellen.

Langlaufende Vollanalysen: Die Route-Handler erlauben bis zu 300 s (`maxDuration`). Auf Vercel ist dafür ein Plan mit entsprechender
Function-Laufzeit nötig, alternativ Fluid Compute.

## Alternative: eigener Server (VPS)

```bash
cd klartext && npm ci && npm run build
DATABASE_URL=postgres://… npm run db:migrate && npm run db:seed
NODE_ENV=production npm start   # hinter Nginx/Caddy mit HTTPS, z. B. als systemd-Dienst
# täglicher Cron:
17 3 * * *  curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/cleanup/
```

PGlite eignet sich **nicht** für die Produktion (nur ein Prozess, keine Backups). Verwende immer PostgreSQL.

## Checkliste vor dem Livegang

- [ ] `ENCRYPTION_KEY` erzeugt und sicher gesichert (Verlust = gespeicherte Berichte unlesbar)
- [ ] Rechtstexte ersetzt, alle `[FEHLT]`-Markierungen entfernt
- [ ] Stripe-Testzahlung mit echter Webhook-Zustellung durchgespielt (`stripe trigger checkout.session.completed` reicht nicht, da die Metadaten fehlen – besser einen echten Testkauf mit Karte 4242 4242 4242 4242)
- [ ] KI-Tagesbudget und Modelle im Admin geprüft; eine echte Vorschau und eine Vollanalyse je Produkt gelesen
- [ ] SMTP getestet (Passwort-Reset, Zahlungsbestätigung)
- [ ] Backups der Datenbank aktiv (Supabase: Point-in-Time-Recovery)
- [ ] Search Console eingerichtet, Sitemap `https://<domain>/sitemap.xml` eingereicht

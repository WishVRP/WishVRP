# FMGR: Betrieb vorbereiten

Stand: 30.12.2026. Diese Anleitung beschreibt den Weg auf einen Server. Ausgeführt wurde davon hier: Installation, Build, Start, Datenbank, Tests. **Nicht ausgeführt** wurden Docker, echter Mailversand, Domain und Zertifikat. Zuerst auf einem geschützten Testserver (Staging) proben.

## Was der Server können muss
| Punkt | Anforderung |
|---|---|
| Betriebssystem | Linux mit eigenem Zugriff (Root oder sudo), 64 Bit |
| Größe, Empfehlung | 2 Kerne, 4 GB Speicher, 40 GB SSD. Schätzung, nicht unter Last gemessen |
| Software | Node.js 22, PostgreSQL 16, Caddy oder nginx. Alternativ Docker mit Compose |
| Dauerhafte Prozesse | zwei: Website (Port 3000) und Abrufdienst des Checks (Port 4100). Beide nur intern erreichbar |
| Tägliche Aufgabe | Cron für `scripts/aufraeumen.ts` (Löschfristen, Supportende, Erinnerungen) und für die Sicherung |
| Netz nach außen | HTTP und HTTPS für den Website-Check, SMTP (meist 587) für Nachrichten |
| Speicherplatz für Dateien | keiner nötig: Kundendateien (bis 4 MB) liegen in der Datenbank |

## Passt das zu meinem Hosting?
Entscheidend sind drei Fragen: Läuft Node.js 22 dauerhaft? Gibt es PostgreSQL? Darf ein zweiter Prozess laufen? Klassischer Webspace für PHP erfüllt das meist nicht.

| Produkt | Einschätzung | Grundlage |
|---|---|---|
| Virtueller Server (VPS) mit Root-Zugriff, gleich welcher Anbieter | geeignet | Alle drei Punkte liegen in eigener Hand |
| IONOS VPS (Linux) | grundsätzlich geeignet | Laut Suchergebnissen voller Root-Zugriff per SSH, damit Node.js, PostgreSQL und Docker selbst installierbar. Tarif und Docker-Freigabe vor dem Kauf bestätigen lassen |
| IONOS Deploy Now | **nicht geeignet** | Laut IONOS-Hilfe für statische Seiten, kein Server-Rendering mit Node.js. FMGR braucht Datenbank, Anmeldung und Mailversand auf dem Server |
| IONOS Webhosting (PHP-Webspace) | vermutlich nicht geeignet, nicht bestätigt | Keine Herstellerangabe zu dauerhaften Node-Prozessen und PostgreSQL gefunden |
| One.com Webhosting | vermutlich nicht geeignet, nicht bestätigt | Produktseiten nennen Apache, PHP und MariaDB. Zu Node.js und PostgreSQL gibt es dort keine Angabe |

Die Hilfeseiten der Anbieter waren aus der Arbeitsumgebung nicht direkt abrufbar. Grundlage sind Suchergebnisse vom 30.12.2026: [IONOS Deploy Now, unterstützte Technologien](https://www.ionos.de/hilfe/hosting/deploy-now/unterstuetzte-technologien-und-umfang-des-kundenservice/), [One.com PHP und MariaDB](https://www.one.com/en/hosting/php), [One.com MariaDB](https://www.one.com/en/hosting/mariadb).

**Empfehlung:** Domain und Postfach können bei IONOS oder One.com bleiben. Die Website läuft auf einem VPS mit Serverstandort in der EU, die Domain zeigt per DNS dorthin.

**Frage an den Support, zum Kopieren:** „Kann ich in diesem Tarif zwei dauerhafte Node.js-22-Prozesse und eine PostgreSQL-16-Datenbank betreiben, dazu Cronjobs und ausgehende HTTPS-Verbindungen? Wo steht der Server und gibt es einen Vertrag zur Auftragsverarbeitung?“

## Umgebungsvariablen
Vollständige Vorlage mit Erklärung: [.env.example](.env.example). Kopieren nach `.env`, Rechte auf 600, nie einchecken.
Pflicht: `SITE_MODE`, `SITE_URL`, `DATABASE_URL` (mit Docker `DB_PASSWORD`), `AUTH_SECRET`, `CHECKER_TOKEN`, `MAIL_TRANSPORT=smtp`, `MAIL_FROM`, `MAIL_TO`, `SMTP_*`. Geheimnisse erzeugen: `openssl rand -hex 32`.

`APPROVED_*`, `TAX_MODE`, `SITE_MODE` und `SITE_URL` werden beim Bau eingesetzt. Nach einer Änderung neu bauen.

## Weg A: Docker
Schritt für Schritt in [docs/BETRIEB.md](docs/BETRIEB.md). Kurz: `cp .env.example .env`, ausfüllen, `docker compose build && docker compose up -d`. Tabellen legt der Dienst `migration` an.

## Weg B: ohne Docker
```bash
npm ci
cp .env.example .env.local      # ausfüllen, chmod 600
npm run db:migrate              # Tabellen anlegen, mehrfach ausführbar
npm run build
npm start                       # Website und Abrufdienst
npm run admin -- name@firma.de  # Einladung für den Administrator
```
Als Dienst (systemd) mit eigenem Benutzer ohne Root-Rechte und Neustart bei Absturz einrichten. **Nicht** `npm run setup` oder `db:seed` auf dem Server ausführen, das legt Testdaten an.

## Domain und SSL
1. Beim Domainanbieter A-Eintrag (und AAAA) auf den Server setzen, `www` auf die Hauptadresse leiten. E-Mail-Einträge (MX) nicht verändern.
2. `SITE_URL=https://…` eintragen.
3. [betrieb/Caddyfile.beispiel](betrieb/Caddyfile.beispiel) anpassen. Caddy holt und erneuert das Zertifikat selbst. Mit nginx: Certbot, HTTP auf HTTPS leiten, `X-Forwarded-For` auf die echte Adresse des Besuchers setzen.
4. Firewall: nur 22, 80 und 443 offen.

## E-Mail
1. Eigenes Postfach oder Versanddienst mit SMTP, Absender auf der eigenen Domain.
2. SPF, DKIM und DMARC beim Domainanbieter setzen, sonst landen Nachrichten im Spam.
3. `MAIL_TRANSPORT=smtp` und Zugangsdaten eintragen. Mit `datei` landet alles nur im internen Testpostfach, die Website weist darauf hin.
4. Testanfrage an sich selbst senden. Im Postausgang (`/intern/postfach/`) steht, ob der Versand gelang.

## Sicherung und Wiederherstellung
- Täglich `betrieb/sicherung.sh`: verschlüsselt, 14 Tage aufbewahrt. Ziel außerhalb des Servers. Die Datenbank enthält auch die Kundendateien.
- Monatlich `betrieb/wiederherstellung-testen.sh`. Eine nie geprobte Sicherung zählt nicht.
- `.env` getrennt und verschlüsselt aufbewahren. Ohne `AUTH_SECRET` sind verschickte Angebotslinks ungültig.
- Wiederherstellen: Website stoppen, leere Datenbank anlegen, `pg_restore --no-owner -d "$DATABASE_URL" datei.dump`, `npm run db:migrate`, starten.

## Sicherheit
- Umgesetzt: Einladungen statt offener Registrierung, zweiter Faktor für Administratoren, Mengengrenzen, Content-Security-Policy, geprüfte Ziele beim Website-Check, private Bereiche ohne Index und ohne Zwischenspeicher.
- Auf dem Server einzurichten: Anmeldung per SSH-Schlüssel, automatische Sicherheitsupdates, Datenbank nur lokal erreichbar, keine Zugriffsprotokolle mit Einmallinks, Benachrichtigung bei Ausfall.
- Staging: `SITE_MODE=staging` mit `STAGING_USER` und `STAGING_PASSWORD` sperrt Besucher und Suchmaschinen aus.

## Aktualisieren
1. Sicherung anlegen, laufende Version merken (`git rev-parse HEAD` oder `docker tag`).
2. Auf Staging: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npm run crawl`.
3. Live: `npm run db:migrate`, bauen, neu starten, Startseite, Check und Anfrage prüfen.
4. Bei Störung vorige Version starten. Datenbankänderungen sind nur ergänzend.

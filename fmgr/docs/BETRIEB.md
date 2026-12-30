# Betrieb auf einem kleinen Linux-Server

Gedacht für einen Server mit 2 Kernen und 4 GB Speicher, Docker und Caddy. **Der Docker-Build wurde hier nicht ausgeführt**, weil in der Arbeitsumgebung kein Docker-Dienst läuft. Zuerst auf Staging testen.

## Einrichten
1. DNS auf den Server zeigen lassen. Firewall: nur 22, 80 und 443.
2. Projekt kopieren, `cp .env.example .env`, Rechte auf 600 setzen.
3. In `.env` eintragen: `SITE_MODE=staging`, `SITE_URL`, `STAGING_USER`, `STAGING_PASSWORD`, `DB_PASSWORD`, `AUTH_SECRET` und `CHECKER_TOKEN` (je `openssl rand -hex 32`), SMTP-Daten.
4. `docker compose build && docker compose up -d`
5. `betrieb/Caddyfile.beispiel` anpassen und Caddy neu laden.
6. Administrator einladen: `docker compose run --rm migration node --conditions=react-server --import tsx scripts/admin.ts name@firma.de`

Schalter und Freigaben (`APPROVED_*`, `TAX_MODE`) werden beim Bau eingesetzt. Danach neu bauen. Preise, Texte, FAQ, Referenzen und Betreiberangaben lassen sich im internen Bereich unter „Inhalte“ ohne neuen Bau ändern.

## Von Staging zu live
1. `docker compose run --rm migration node --import tsx scripts/golive.ts` darf nur noch „SITE_MODE steht nicht auf live“ melden.
2. Testanfrage senden: Kommt die Mail an? Kommt die Antwort beim Absender an?
3. `SITE_MODE=live` setzen, neu bauen, starten.
4. Prüfen: `/robots.txt`, `/sitemap.xml`, keine Kopfzeile `x-robots-tag` auf der Startseite.
5. Search Console und Bing Webmaster Tools mit eigener Property einrichten.

## Regelmäßig
| Aufgabe | Wann | Befehl |
|---|---|---|
| Sicherung, verschlüsselt | täglich | `betrieb/sicherung.sh`, Ziel außerhalb des Servers |
| Wiederherstellung proben | monatlich | `betrieb/wiederherstellung-testen.sh` |
| Support beenden und erinnern, Löschfristen anwenden | täglich | `scripts/aufraeumen.ts` |
| Updates und `npm audit` | monatlich | auf Staging, dann Tests |
| Beiträge mit abgelaufenem Prüfdatum | monatlich | `npm run redaktion -- pruefen` |

## Rückfall
Vor jedem Update Sicherung anlegen und das laufende Abbild benennen (`docker tag`). Bei Störung altes Abbild starten. Datenbankänderungen sind nur ergänzend, sonst Sicherung einspielen.

## Schalter
| Variable | Wirkung |
|---|---|
| `CHECKER_ENABLED=false` | nur noch HTML-Dateien prüfen |
| `PAGESPEED_API_KEY` leer | Geschwindigkeitsmessung ausgeblendet |
| `MEASURE_FUNNEL` | anonyme Tageszähler |
| `KI_TRAINING` | Trainingsbots sperren oder erlauben |
| `RETENTION_INQUIRY_DAYS` | Löschfrist für Anfragen ohne Auftrag |

## Notfälle
- **Zweiter Faktor verloren:** Wiederherstellungscode nutzen. Ohne Code kann nur jemand mit Datenbankzugang den Faktor entfernen. Vorher Identität klären.
- **Mailversand gestört:** Anfragen bleiben gespeichert. Der Postausgang zeigt den Fehler.
- **Verdacht auf Zugriff:** Website stoppen, `AUTH_SECRET` erneuern (meldet alle ab, Angebotslinks werden ungültig), Sicherung aufbewahren, Meldepflichten mit Fachleuten klären.

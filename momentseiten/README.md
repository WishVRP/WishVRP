# Momentseiten

Plattform für Hochzeits- und Festseiten (**EventVault**) und Gedenkseiten (**EverMemory**). Laravel 13, PostgreSQL, Blade und schlankes JavaScript. Eigenständige Anwendung in diesem Unterordner, das übrige Repository gehört zu einem anderen Projekt und bleibt unberührt.

## Starten

Voraussetzung: PHP 8.3, Composer, Node ab 20, PostgreSQL 16 und die Programme aus `betrieb/pakete.txt`. Datenbank, Objektspeicher und Testpostfach gibt es auch per Docker.

```bash
cd momentseiten
docker compose up -d          # oder ein eigenes PostgreSQL mit Benutzer, Passwort und Datenbank "momentseiten"
werkzeug/einrichten.sh        # Abhängigkeiten, .env, Datenbank, Testdaten, Build
PHP_CLI_SERVER_WORKERS=6 php artisan serve --no-reload   # Fenster 1
php artisan queue:work                                   # Fenster 2
```

Dann <http://localhost:8000> öffnen. E-Mails stehen in `storage/logs/laravel.log`, mit `MAIL_MAILER=smtp` im Testpostfach <http://localhost:8025>.

## Ansehen

| Adresse | Was |
|---|---|
| `/` | geteilte Startseite |
| `/eventvault/`, `/evermemory/` | die beiden Marken |
| `/s/demo-hochzeit` | Hochzeitsseite, Galerie unter `/galerie`, Leinwand unter `/wand` |
| `/s/demo-partyspiel/mitmachen` | Fotospiel aus Gastsicht |
| `/s/demo-gedenkseite` | Gedenkseite |
| `/tools/` | vier Gratiswerkzeuge |
| `/admin` | Verwaltung, verlangt einen zweiten Faktor |

## Kürzester Weg zum Testkauf

1. Auf `/eventvault/` den Planer öffnen, Schritte durchklicken, „Wir machen es selbst“, „Baukasten öffnen“.
2. Im Editor „Veröffentlichen“, Konto anlegen oder als `lena@example.test` anmelden.
3. Paket wählen, Angaben ausfüllen, kostenpflichtig bestellen. Es öffnet sich die **simulierte** Zahlungsseite.
4. „Zahlung bestätigen“. Danach ist die Seite veröffentlichbar und unter „QR-Codes“ liegen die Druckdateien.

Gutscheine zum Testen: `TEST10`, `GESCHENK50`.

## Lokale Testzugänge

Passwort überall `momentseiten-lokal`. In Produktion werden diese Konten nicht angelegt.

| Konto | Rolle |
|---|---|
| `betrieb@example.test` | Betrieb, Verwaltung |
| `designer@example.test` | Gestaltung, sieht nur zugewiesene Aufträge |
| `lena@example.test` | Kundin mit Hochzeit und Partyspiel |
| `familie@example.test` | Kundin mit Gedenkseite |
| `partner@example.test` | Partnerportal, Code `FOTOMUSTER` |

## Prüfen

```bash
php artisan test                         # Regeln, Rechte, Zahlungen, Medien, Inhalte (Datenbank momentseiten_test)
vendor/bin/phpstan analyse --memory-limit=1500M
vendor/bin/pint --test
npm run build
export PLAYWRIGHT=$(npm root -g)/playwright        # Playwright mit Chromium
node tests/e2e/hochzeit.mjs              # Paar, zwei Gäste, Moderation, Export
node tests/e2e/planer.mjs                # Planer, Designanfrage mit Bildern, Rückruf, Startseite
node tests/e2e/gedenkseite.mjs           # Auftrag, Gestaltung, Freigabe, Fremde, Archiv, Löschung
TEST_NOINDEX_OK=1 node werkzeug/crawl.mjs   # Links, Metadaten, JSON-LD, Ähnlichkeit
node werkzeug/zugaenglich.mjs            # axe, Überläufe und Fokus in fünf Breiten
node werkzeug/tempo.mjs                  # Ladezeiten im Labor
tests/e2e/feier100.sh                    # 100 Gäste, eigene Datenbank und eigener Port
```

Die Browserläufe brauchen den Server und den Worker auf Port 8000. Der Lauf mit 100 Gästen startet beides selbst. Neue Konten sind auf 10 je 10 Minuten und Adresse begrenzt, bei häufigen Wiederholungen vorher `php artisan cache:clear`.

## Dokumente

| Datei | Inhalt |
|---|---|
| [docs/STATUS.md](docs/STATUS.md) | was fertig, simuliert und offen ist |
| [docs/BETRIEB.md](docs/BETRIEB.md) | Server, Sicherung, Rollback, QR-Dauerbetrieb |
| [docs/KOSTENMODELL.md](docs/KOSTENMODELL.md) | Kosten und Deckungsbeiträge |
| [docs/VERTRIEB-8-WOCHEN.md](docs/VERTRIEB-8-WOCHEN.md) | Wochenplan, Videos, Partnergespräch |
| [docs/RECHT-UND-DATENSCHUTZ.md](docs/RECHT-UND-DATENSCHUTZ.md) | offene Prüfungen |
| [docs/BILDREGISTER.md](docs/BILDREGISTER.md) | Bilder, Schriften, Lizenzen |
| [docs/research/](docs/research/) | Quellen, Keyword-Karte, Redaktionsplan, KI-Testfragen |

Aufbau: Preise `config/preise.php`, Marke und Pflichtangaben `config/marke.php`, Texte der Ratgeber `content/`, Vorlagen `config/vorlagen.php`. Die Verwaltung liegt in `app/Filament`.

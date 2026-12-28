# Betriebsanleitung für einen kleinen Linux-Server

Geprüft am 28.12.2026: Veröffentlichung, automatischer Rückfall, Rollback, Sicherung und Wiederherstellung liefen in einer getrennten lokalen Umgebung. Die Caddy-Konfiguration ist gültig, die Pakete sind in Ubuntu 24.04 auflösbar. **Noch nicht geprüft:** `server-einrichten.sh` auf einem echten Server, TLS mit der echten Domain, SMTP, Stripe im Livebetrieb.

## Größe

Zum Start reichen 4 vCPU, 8 GB RAM und 80 GB Platte. Die Simulation mit 100 Gästen (200 Bilder in 33 Sekunden Ankunft, alles auf einem 4-Kern-Rechner) lief ohne Serverfehler. Grenzen und Messwerte stehen in `STATUS.md`. Medien wachsen, deshalb ab etwa 60 % Belegung einen Zusatzdatenträger unter `/srv/momentseiten/gemeinsam/storage/app/medien` einhängen oder auf S3 wechseln (`MEDIEN_DISK=s3`).

## Ersteinrichtung

1. Server mit Ubuntu 24.04 bestellen, SSH nur mit Schlüssel erlauben. Region in `HOSTING_REGION` notieren.
2. DNS: A- und AAAA-Eintrag für `momentseiten.de` und `www`. Das macht die Person mit Domainzugang.
3. Node.js ab Version 20 installieren, Repository klonen, dann `sudo betrieb/server-einrichten.sh`.
4. `/srv/momentseiten/gemeinsam/.env` ausfüllen: SMTP, Betreiberangaben, Stripe.
5. `/etc/momentseiten/sicherung.env`: Ziel außerhalb des Servers eintragen. Das Passwort zusätzlich im Passwortmanager ablegen. Ohne dieses Passwort ist jede Sicherung wertlos.

### Erste Version

```bash
sudo -iu momentseiten
git clone <Repository> quelle && cd quelle/momentseiten
betrieb/veroeffentlichen.sh <Repository> <Tag>
cd /srv/momentseiten/current
php artisan db:seed --class=DemoSeeder --force          # öffentliche Demoseiten
php artisan momentseiten:betreiber du@deinedomain.de    # erster Verwaltungszugang, fragt das Passwort ab
exit
sudo systemctl enable --now caddy momentseiten-worker@1 momentseiten-worker@2 \
  momentseiten-zeitplan.timer momentseiten-sicherung.timer momentseiten-restoretest.timer
```

Beim ersten Aufruf von `/admin` wird die Zwei-Faktor-Anmeldung eingerichtet. Wiederherstellungscodes offline aufbewahren.

Vor dem Livestart: `php artisan momentseiten:freigabe`. Solange der Befehl offene Punkte nennt, bleibt der Verkauf gesperrt. Es gibt keine Umgehung.

## Neue Version und Rollback

```bash
betrieb/veroeffentlichen.sh <Repository> <Tag>   # sichert, baut, migriert, schaltet um, prüft /up
betrieb/veroeffentlichen.sh zurueck               # vorige Version
```

Antwortet `/up` nach dem Umschalten nicht, geht das Skript selbst zurück und markiert den Stand als `.defekt`. Die letzten fünf Versionen bleiben liegen. Der Rollback betrifft nur Code. Deshalb gilt für Datenbankänderungen: erst Spalten ergänzen, Altes frühestens eine Version später entfernen. Hintergrunddienste starten nach dem Umschalten von selbst neu.

## Hintergrundaufträge

`momentseiten-worker@1` und `@2` verarbeiten Bilder, Videos, Exporte, Filme und E-Mails. Für eine angekündigte große Feier `sudo systemctl start momentseiten-worker@3`. Fehlgeschlagene Aufträge: `php artisan queue:failed`, erneut mit `php artisan queue:retry all`.

`DB_QUEUE_RETRY_AFTER` muss größer bleiben als die längste Auftragsdauer (3.500 Sekunden), sonst laufen lange Videos doppelt.

Virenprüfung: auf dem Server `CLAMAV_BINARY=/usr/bin/clamdscan`, `CLAMAV_DB` leer. Der Dienst belegt etwa 1 bis 1,5 GB RAM. Fällt er aus, bleiben neue Uploads in Quarantäne und werden später nachgeholt.

## Sicherung und Wiederherstellung

- Täglich 3:17 Uhr: Datenbank, Medien und `.env` verschlüsselt mit restic. Aufbewahrung 30 Tage.
- Sonntags 4:41 Uhr: automatischer Restore-Test in eine getrennte Datenbank. Er vergleicht Datensatzzahlen und die Prüfsumme jedes Originals.
- Bei `MEDIEN_DISK=s3` sichert das Skript die Medien **nicht** mit. Dann Versionierung im Speicher einschalten und eine zweite Kopie bei einem anderen Anbieter einrichten.

```bash
betrieb/sicherung.sh
betrieb/restore-test.sh
betrieb/wiederherstellung.sh JA-UEBERSCHREIBEN latest [/pfad/loeschjournal.csv]
```

Nach einem erfolgreichen Restore-Test auf dem echten Server `BACKUP_TEST_AM` setzen.

**Gelöschtes bleibt gelöscht.** Jede Löschung wird mit ihrer Kennung, ohne Inhalte, im Löschjournal vermerkt. Die Wiederherstellung wendet es automatisch erneut an. Ist der alte Server noch lesbar, sein Journal als dritten Parameter mitgeben: `/srv/momentseiten/gemeinsam/storage/app/private/loeschjournal.csv`.

### Totalausfall

1. Neuen Server nach „Ersteinrichtung“ aufsetzen, `sicherung.env` mit dem aufbewahrten Passwort füllen.
2. `.env` aus der Sicherung zurückholen (`restic dump`), denn ohne `APP_KEY` sind verschlüsselte Felder und Zwei-Faktor-Geheimnisse verloren.
3. Version ausrollen, `wiederherstellung.sh` ausführen, DNS umstellen.
4. Einen gedruckten QR-Code scannen. Erst wenn er richtig ankommt, ist der Ausfall behoben.

## Überwachung

- Extern: ein Prüfdienst ruft alle 5 Minuten `https://momentseiten.de/up` auf. Nur das bemerkt einen kompletten Ausfall.
- Intern: `momentseiten:gesundheit` läuft alle 10 Minuten und meldet per E-Mail wartende oder gescheiterte Aufträge, knappen Speicher, ausgefallenen Virenscanner, alte Sicherungen und überfällige Gestaltungsaufträge.
- Monatlich: Zertifikat, Domainablauf, `apt`-Aktualisierungen, `composer audit`, `npm audit`.

Zugriffsprotokolle sind aus, weil Adressen von Gastseiten und QR-Kennungen nicht in Logs gehören. Bei einem Angriff befristet einschalten und danach löschen.

## QR-Codes, die Jahre halten müssen

Gedruckte und gravierte Codes zeigen auf `https://momentseiten.de/q/<Kennung>`. Daraus folgen feste Regeln:

1. **Domain nie auslaufen lassen.** Automatische Verlängerung, zweite hinterlegte Zahlungsart, zwei Personen mit Zugang, Erinnerung im Kalender.
2. **`/q/` nie ändern oder neu vergeben.** Kennungen gelöschter Projekte bleiben gesperrt reserviert.
3. **Nach Ablauf** zeigt der Code eine neutrale Hinweisseite. Nach Verlängerung funktioniert derselbe Druck wieder.
4. **Verkauf der Domain oder Wechsel der Plattform** nur mit vertraglicher Pflicht, `/q/` weiter zu betreiben.

### Geordnetes Betriebsende

1. Neuverkauf und Verlängerungen stoppen. Zugesagte Laufzeiten weiter erfüllen oder anteilig erstatten.
2. Alle Verwaltenden und Nachlasskontakte per E-Mail informieren. Welche Frist zugesagt wird, vorher rechtlich klären und in die Vertragsbedingungen aufnehmen.
3. Für jedes aktive Projekt das lesbare Offline-Archiv anbieten.
4. Danach mindestens für die längste zugesagte Laufzeit eine kleine statische Seite unter der Domain betreiben, die jede `/q/`-Adresse mit einem Hinweis beantwortet. Kosten dafür sind im Kostenmodell als Rücklage geführt.

# Go-live: neue Website messermanufaktur-ulbrich.de

Stand: 10.12.2026 · Paket `ulbrich-live-final.zip` (enthält alle Änderungen seit dem Komplettpaket vom 14.11.2026)

## 1. Hochladen (5–10 Minuten)

1. In FileZilla „Server → Anzeige versteckter Dateien erzwingen“ einschalten.
2. Auf dem Server den Ordner der **neuen** Website öffnen – dort, wo `app`, `vendor`, `artisan` und `.env` liegen (laut Fehlerprotokoll `/home/www/public`).
3. **Zur Sicherheit die `.env` von dort auf den PC herunterladen** (Sicherungskopie).
4. ZIP entpacken und den **Inhalt** von `ulbrich-live` in diesen Ordner laden – „Überschreiben“ wählen. Das Paket enthält **keine** `.env` und **keine** Datenbank.
5. `cron.php`: Rechtsklick → Dateiberechtigungen → `755` (nur falls der Cronjob über `cron.php` läuft).

## 2. In der `.env` (nur diese Zeilen prüfen)

> **Wichtig:** Werte mit Leerzeichen (z. B. Kontoinhaber, Bankname, Passwörter) **in Anführungszeichen** setzen: `BANK_HOLDER="Max Muster"`. Ein Leerzeichen ohne Anführungszeichen legt die ganze Seite lahm (leere Seite „HTTP ERROR 500“).

```
APP_URL=https://messermanufaktur-ulbrich.de
MAINTENANCE=true          # beim Freischalten auf false
MAINTENANCE_PASSWORD=…    # eigenes Wort für die Vorschau
ADMIN_SETUP_OPEN=false
```

Zum Testen vorher über die Subdomain (z. B. `tv.messermanufaktur-ulbrich.de` auf den `public`-Ordner der neuen Seite zeigen lassen) → dann vorübergehend `APP_URL=https://tv.messermanufaktur-ulbrich.de`.

## 3. Verwaltung → Einstellungen

- **Kursbuchung:** erster buchbarer Kurstag (voreingestellt 01.01.2027).
- **Weihnachtsaktion:** ist aktiv bis 24.12., Codes einlösbar bis 31.12. **Mindestalter** und **teilnahmeberechtigte Länder** eintragen (stehen in den Teilnahmebedingungen); Beginn leer = ab sofort. Ausschalten per Schalter „Aktion aktiv“.
- **E-Mail-Versand:** `smtp.ionos.de`, Port 587, STARTTLS, Benutzer `info@messermanufaktur-ulbrich.de`, **Passwort des Postfachs** (vorher bei mail.ionos.de testen). Speichern → oben **„Test-E-Mail senden“**.
- **Bankverbindung:** Kontoinhaber, IBAN, BIC, Bank.
- **Stripe (optional, später):** Schlüssel eintragen, Webhook bei Stripe anlegen, dann „Online-Zahlung an der Kasse anbieten“ einschalten. Ohne Stripe läuft alles per Überweisung.

## 4. Testlauf (über den Vorschau-Link)

1. Kurs in den Warenkorb → Kasse → bestellen → Zahlungsübersicht öffnet sich, Eingangsbestätigung kommt per Mail.
2. Verwaltung → Vorgang → **Zahlung erhalten** → Mail mit Rechnung (PDF).
3. **Bestätigen** → Kursbestätigung mit Anleitung + Kalendereintrag.
4. **Stornieren** → Stornierungs-Mail (+ Stornorechnung).
5. Gleiches mit einem Messer aus dem Shop.

Die Testvorgänge verbrauchen Rechnungsnummern (mit Stornorechnung sauber dokumentiert).

## 5. Inhalte (Verwaltung)

- **Shop:** echte Messer mit Fotos, Preis, Gewicht, Messerart.
- **Edition 100:** tatsächlich verkaufte Nummern markieren, Stahl/Maße/Griff in `config/ulbrich.php` (oder an Claude geben).
- **Kurse:** Preise prüfen.
- **Versandkosten Ausland**, **Markt-Termin**, **Bewertungslink** (Verwaltung → Bewertungen).
- **Buchungen aus der Übergangszeit** (per E-Mail/Telefon) als Vorgang anlegen, damit die Tage im Kalender belegt sind.

## 6. Freischalten

1. IONOS → Domains → `messermanufaktur-ulbrich.de` und `www` → Zielverzeichnis: `public`-Ordner der **neuen** Website.
2. `.env`: `APP_URL=https://messermanufaktur-ulbrich.de`, `MAINTENANCE=false`.
3. Stichproben: Startseite, Kurs buchen, Shop, Impressum; ein paar alte Adressen (werden weitergeleitet).
4. Google Search Console: Domain bestätigen, `https://messermanufaktur-ulbrich.de/sitemap.xml` einreichen.
5. IONOS: Sicherungen für Webspace und Datenbank einschalten.

## Was nur ihr erledigen könnt

| Was | Wo |
|---|---|
| Postfach-Passwort info@ | IONOS → E-Mail; dann Verwaltung → Einstellungen |
| Bankdaten | Verwaltung → Einstellungen |
| Domain-Ziel umstellen | IONOS → Domains |
| Stripe-Konto + Schlüssel (optional) | stripe.com; dann Verwaltung → Einstellungen |
| Google Search Console, Unternehmensprofil-Link | Google |
| Produkte, Fotos, Preise, Edition-100-Nummern | Verwaltung |
| Rechtliche Prüfung (AGB, Datenschutz, Markt-PDFs) | Anwalt/Steuerberater (empfohlen) |

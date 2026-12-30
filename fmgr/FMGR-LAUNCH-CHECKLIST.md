# FMGR: Checkliste bis zum Start

Reihenfolge einhalten. `npm run golive` prüft die technischen Punkte, `/intern/einstellungen/` zeigt dieselbe Liste mit den rechtlichen Punkten.

## 1. Angaben von FMGR
- [ ] Domain festlegen (`SITE_URL`)
- [ ] Ladungsfähige Anschrift
- [ ] Geschäftliche E-Mail-Adresse, die gelesen wird
- [ ] Telefon, WhatsApp Business und Rückruf: anbieten oder weglassen. Leere Wege erscheinen nicht auf der Website
- [ ] Steuernummer (nur für Rechnungen) oder Umsatzsteuer-ID
- [ ] Hosting-Anbieter mit Anschrift und Frist der Serverprotokolle
- [ ] Optional: Porträtfoto von Jeremy Monka. Bis dahin steht dort kein Ersatzbild

Bereits eingetragen: FMGR Consulting, Inhaber Jeremy Monka, Einzelunternehmen, Kleinunternehmerregelung nach § 19 UStG.

## 2. Prüfen lassen
- [ ] Steuerberatung: Kleinunternehmerregelung, Rechnungsangaben
- [ ] Rechtsprüfung: Impressum, Datenschutzhinweise, AGB. In den AGB fehlen Regeln zu Zahlung, Abnahme, Haftung und Nutzungsrechten
- [ ] Verträge zur Auftragsverarbeitung mit Hosting- und Mailanbieter
- [ ] Preise und Leistungsumfang endgültig bestätigen
- [ ] Bildlizenzen und Namen der Fotografen (`assets/entwurfsbilder.json`)
- [ ] 45 Wissensbeiträge gegenlesen (`npm run redaktion -- freigeben …`)
- [ ] Aussagen auf `/ueber-uns/` und `/arbeitsweise/` bestätigen
- [ ] Danach `APPROVED_PRICES`, `APPROVED_IMPRINT`, `APPROVED_PRIVACY`, `APPROVED_TERMS` auf `true`

## 3. Server
- [ ] VPS bereitstellen, siehe [FMGR-DEPLOYMENT.md](FMGR-DEPLOYMENT.md)
- [ ] `.env` ausfüllen, neue Geheimnisse erzeugen
- [ ] Staging mit Passwortschutz starten
- [ ] Domain, Zertifikat, Firewall
- [ ] SMTP mit SPF, DKIM und DMARC
- [ ] Administrator anlegen, zweiten Faktor einrichten, Wiederherstellungscodes sicher ablegen
- [ ] Tägliche Sicherung und tägliches Aufräumen, Wiederherstellung einmal proben

## 4. Probelauf auf Staging
- [ ] Projektanfrage, Kontaktnachricht und Supportanfrage: Kommt die Nachricht bei FMGR und beim Absender an?
- [ ] Website-Check mit der eigenen Domain, PDF öffnen, QR-Code scannen
- [ ] Angebot anlegen, senden, annehmen, Kundenzugang einrichten, Datei hochladen
- [ ] Passwort zurücksetzen
- [ ] iPhone mit Safari, Android mit Chrome, Firefox am Desktop
- [ ] Einmal mit VoiceOver oder TalkBack durch Startseite, Check und Anfrage

## 5. Start
- [ ] `npm run golive` meldet nur noch „SITE_MODE steht nicht auf live“
- [ ] `SITE_MODE=live`, neu bauen, starten. Damit verschwinden die Vorschauhinweise, weil Versand und Freigaben eingerichtet sind
- [ ] `/robots.txt` erlaubt den Abruf, `/sitemap.xml` nennt die echte Domain, keine Kopfzeile `x-robots-tag` auf der Startseite
- [ ] Erste echte Testanfrage

## 6. Erste vier Wochen
- [ ] Search Console und Bing Webmaster Tools einrichten, Sitemap einreichen
- [ ] Google Unternehmensprofil, falls passend
- [ ] Täglich Anfragen und Postausgang ansehen, Fehlerprotokoll prüfen
- [ ] Nach 28 Tagen erste Auswertung nach `docs/seo/AUSWERTUNG.md`

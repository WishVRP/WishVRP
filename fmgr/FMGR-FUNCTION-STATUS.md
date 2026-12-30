# FMGR: Stand aller Funktionen

Stand: 30.12.2026. „Getestet“ heißt: am gebauten Stand mit eigener Datenbank in Chromium durchgeklickt oder mit Unit-Tests geprüft. Die letzte Spalte nennt, was für den echten Betrieb zusätzlich nötig ist.

**Statuswerte:** Vollständig implementiert und getestet · Implementiert, aber noch nicht getestet · Externe Konfiguration erforderlich · Unternehmensangaben erforderlich · Rechtliche Prüfung erforderlich · Noch nicht implementiert

## Kundenwege
| Nr. | Weg | Status | Test |
|---|---|---|---|
| 1 | Startseite bis Website-Anfrage | Vollständig implementiert und getestet | `wege.spec.ts` |
| 2 | Startseite bis SEO-Anfrage | Vollständig implementiert und getestet | `wege.spec.ts` |
| 3 | Website-Check bis PDF-Bericht und Anfrage | Vollständig implementiert und getestet | `check.spec.ts` |
| 4 | Designbeispiel bis Projektkonfiguration | Vollständig implementiert und getestet | `angebot.spec.ts` |
| 5 | Paketwahl bis Projektzusammenfassung | Vollständig implementiert und getestet | `wege.spec.ts` |
| 6 | Supportauswahl bis Anfrage | Vollständig implementiert und getestet | `angebot.spec.ts` |
| 7 | Kundenlogin bis Projektübersicht | Vollständig implementiert und getestet | `auftrag.spec.ts` |
| 8 | Adminbereich bis Angebotsentwurf | Vollständig implementiert und getestet | `auftrag.spec.ts` |

## Öffentliche Website
| Funktion | Status | Für den Betrieb nötig |
|---|---|---|
| Startseite, Lupe, Preisbegründung, Kostenvergleich | Vollständig implementiert und getestet | |
| Website-Check mit fünf Bereichen | Vollständig implementiert und getestet | Gegen eigene Testseiten geprüft, noch nicht gegen fremde Websites im Internet |
| PDF-Bericht mit QR-Code | Vollständig implementiert und getestet | QR-Code einmal mit dem Smartphone scannen |
| Bericht per E-Mail | Externe Konfiguration erforderlich | SMTP. Ablauf bis zum Testpostfach geprüft |
| Übergabe vom Check zum Angebot | Vollständig implementiert und getestet | |
| Geschwindigkeitsmessung über Google PageSpeed | Externe Konfiguration erforderlich | API-Schlüssel. Ohne ihn ausgeblendet |
| Galerie: 20 Konzepte, Vollbild, Vergleich, Favoriten | Vollständig implementiert und getestet | |
| Konfigurator mit Preis, Berechnung auf dem Server | Vollständig implementiert und getestet | |
| Supportrechner und Supportanfrage | Vollständig implementiert und getestet | |
| Projektanfrage, Kurzanfrage, Kontaktformular | Vollständig implementiert und getestet | SMTP für die Benachrichtigung |
| Telefon, WhatsApp, Rückruf | Unternehmensangaben erforderlich | Erscheinen nachweislich erst mit eingetragener Nummer |
| Fallstudie Messermanufaktur Ulbrich | Vollständig implementiert und getestet | |
| Impressum | Unternehmensangaben erforderlich | Anschrift, E-Mail, danach Rechtsprüfung |
| Datenschutzhinweise | Rechtliche Prüfung erforderlich | Hosting-Anbieter eintragen |
| AGB | Rechtliche Prüfung erforderlich | Zahlung, Abnahme, Haftung, Nutzungsrechte ergänzen lassen |
| Anonyme Zählung ohne Cookies | Vollständig implementiert und getestet | Ab Werk aus (`MEASURE_FUNNEL`) |

## Kundenbereich
| Funktion | Status | Für den Betrieb nötig |
|---|---|---|
| Zugang einrichten, per Einladung oder selbst | Vollständig implementiert und getestet | SMTP |
| Anmelden, Abmelden | Vollständig implementiert und getestet | |
| Passwort zurücksetzen | Vollständig implementiert und getestet | SMTP |
| Projekt, Freigabe, Änderungswünsche, Support, Mängel | Vollständig implementiert und getestet | |
| Dateien hochladen, Trennung der Kunden | Vollständig implementiert und getestet | |

## Verwaltung
| Funktion | Status | Für den Betrieb nötig |
|---|---|---|
| Anmeldung mit zweitem Faktor | Vollständig implementiert und getestet | |
| Anfragen, Angebote, Angebot als PDF, Kundenverwaltung | Vollständig implementiert und getestet | |
| Supportbuchungen, Zeitkonto, Auswertung | Vollständig implementiert und getestet | |
| Inhalte: Preise, FAQ, Designs, Referenzen, Artikel, Firma, SEO | Vollständig implementiert und getestet | Speichern geprüft für Preise, FAQ und Firma, die übrigen Bereiche auf Aufruf und Bedienbarkeit |
| Seitenübersicht und Rechtscheckliste | Vollständig implementiert und getestet | |
| Rechnungsentwurf | Unternehmensangaben erforderlich | Anschrift und Steuernummer, Freigabe durch die Steuerberatung |
| Automatische Erinnerungen und Löschfristen | Externe Konfiguration erforderlich | Täglicher Cronjob. Regeln per Unit-Test geprüft |

## Betrieb
| Punkt | Status | Hinweis |
|---|---|---|
| Datenbank, Tabellen, Sicherung, Wiederherstellung | Vollständig implementiert und getestet | Verschlüsselte Ablage außerhalb des Servers einrichten |
| Docker-Bau | Implementiert, aber noch nicht getestet | Kein Docker in der Arbeitsumgebung |
| E-Mail-Versand über SMTP | Externe Konfiguration erforderlich | Zugangsdaten und DNS-Einträge |
| Domain und SSL | Externe Konfiguration erforderlich | [FMGR-DEPLOYMENT.md](FMGR-DEPLOYMENT.md) |
| Firefox, Safari, echte Smartphones | Implementiert, aber noch nicht getestet | Hier nur Chromium vorhanden |
| Online-Bezahlung | Noch nicht implementiert | Bewusst: Zahlungseingänge werden von Hand erfasst |
| Sellbird-Anbindung | Noch nicht implementiert | Bewusst: laut Auftrag erst später |

## Vorschau und echtes Projekt
Die Vorschau unter claude.ai besteht aus fertigen Bildern der Seiten als Dateien. Dort gibt es keinen Server: Der Check, Formulare, Anmeldung und Verwaltung antworten nicht und sagen das auch. Im echten Projekt laufen sie. Der Hinweis auf das Testpostfach verschwindet, sobald der SMTP-Versand eingerichtet ist.

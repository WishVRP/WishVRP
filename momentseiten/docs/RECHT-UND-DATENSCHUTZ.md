# Offene Rechts- und Datenschutzpunkte

Das ist eine Arbeitsliste, keine Rechtsberatung. Die Texte auf den Rechtsseiten sind Entwürfe. Solange die Freigaben fehlen, sperrt `App\Support\LaunchGate` den Verkauf.

## Was gebaut ist

| Thema | Umsetzung |
|---|---|
| Widerruf | öffentliche, zweistufige Funktion unter `/widerruf/`, ohne Konto, Bestätigung mit Inhalt, Datum und Uhrzeit per E-Mail. Zusätzlich im Kundenkonto. Anlass: Pflicht seit 19.06.2026 nach § 356a BGB, siehe [IHK Osnabrück](https://www.ihk.de/osnabrueck/recht-und-fair-play/recht/internetrecht/widerrufsbutton-ab-juni-2026-6975440) |
| Sofortiger Leistungsbeginn | getrennte, nicht vorausgewählte Zustimmung in der Kasse |
| Preise | Endpreise in Euro, Laufzeit und Grenzen vor dem Kauf, kein Abo |
| Auskunft | `/konto/auskunft` liefert die eigenen Daten als Datei |
| Löschung | Konto und Projekte selbst löschbar, Bestelldaten bleiben getrennt vom Namen, Sicherungen laufen nach 30 Tagen aus, Löschjournal nach Rücksicherung |
| Fristen | Entwürfe ohne Konto 14 Tage, abgelaufene Projekte 90 Tage, Unverträglichkeiten 30 Tage nach der Feier, abgelehnte Gastbilder 30 Tage, eigene Messereignisse 14 Monate |
| Gastbilder | Teilnahme und Zustimmung zur Anzeige sind getrennt, Voreinstellung „nur Gastgebende“, Moderation vor Galerie und Leinwand, Melde- und Löschanfrage |
| Messung | eigene Ereignisse ohne Cookies von Dritten, ohne Namen, Freitexte, Bild- oder QR-Kennungen. Nichts davon auf Gast- und Gedenkseiten |
| Musik | ohne nachgewiesene Berechtigung bleibt ein Film stumm |

## Vor dem Livestart zu klären

- [ ] Impressum: Name, Anschrift, Kontakt, Steuerstatus, gegebenenfalls USt-ID
- [ ] AGB je Fall: digitale Leistung, Gestaltungsleistung, später Ware nach Kundenvorgabe
- [ ] Amtliche Muster-Widerrufsbelehrung je Fall und Hinweis auf die Widerrufsfunktion. Laut IHK gelten ab 27.09.2026 weitere Informationspflichten
- [ ] § 356a BGB im Wortlaut: Beschriftung, Platz und nötige Angaben der Widerrufsfunktion
- [ ] Vertragsbestätigung auf dauerhaftem Datenträger: Inhalt der Bestell-E-Mail prüfen
- [ ] Rechnungen: PDF mit fortlaufender Nummer und Korrekturen ist gebaut. Pflichtangaben, Gutscheinbehandlung, Leistungsdatum und Pflicht zur elektronischen Rechnung bei Firmenkunden prüfen lassen
- [ ] Datenschutzerklärung mit echten Dienstleistern, Verarbeitungsverzeichnis, Löschkonzept
- [ ] AV-Verträge: Hoster, E-Mail-Versand, Sicherungsspeicher. Rolle von Stripe klären
- [ ] Wer ist für Gästebilder verantwortlich: Gastgebende, Plattform oder beide? AV-Vertrag mit Kundinnen und Kunden nötig?
- [ ] Bilder von Kindern: Zustimmung der Sorgeberechtigten, Formulierung im Upload
- [ ] Unverträglichkeiten können Gesundheitsdaten sein: Rechtsgrundlage und Einwilligungstext
- [ ] Religion und Weltanschauung auf Gedenkseiten, Angaben über lebende Angehörige
- [ ] Nachlasskontakt und Übergabe: Nachweis der Berechtigung
- [ ] Meldeverfahren für rechtswidrige Inhalte nach dem Digital Services Act
- [ ] Barrierefreiheitsstärkungsgesetz: Ausnahme für Kleinstunternehmen prüfen, Erklärung anpassen
- [ ] Kennzeichnung der Partnerempfehlungen als Werbung, Partnervertrag, umsatzsteuerliche Behandlung der Provision
- [ ] Markenrecherche „Momentseiten“, „EventVault“ und „EverMemory“, auch als Zusatzbezeichnung
- [ ] Zusage bei Betriebsende: Frist und Erstattung

## Sicherheit

CSP mit Einmalkennung ohne fremde Skripte, Sitzungen verschlüsselt, Anmeldeschutz und Mengenbegrenzung, private signierte Medienadressen, Dateitypprüfung am Inhalt, Quarantäne mit Virenscan, Entfernen von Standortdaten in ausgelieferten Bildern, Verwaltung nur mit zweitem Faktor, Protokoll sensibler Aktionen ohne Inhalte. Ein externer Sicherheitstest hat noch nicht stattgefunden.

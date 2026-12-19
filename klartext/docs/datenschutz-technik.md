# Datenschutz & Sicherheit – technische Umsetzung

> Grundlage für die rechtliche Ausarbeitung. **Keine** Aussage über DSGVO-Konformität: Die Rechtstexte sind Platzhalter
> und müssen fachkundig erstellt und geprüft werden (Seiten zeigen `[FEHLT: …]`).

## Datenminimierung und Verschlüsselung

- Eingaben, Vorschau und Bericht liegen **AES-256-GCM-verschlüsselt** in der Datenbank (`ENCRYPTION_KEY`).
- Zugangstoken werden nur als SHA-256-Hash gespeichert (plus eine verschlüsselte Kopie für den Bestätigungslink).
- Fotos werden im Browser verkleinert, als JPEG neu kodiert (dabei fallen EXIF- und GPS-Daten weg), serverseitig per Magic Bytes geprüft und
  verschlüsselt mit den Eingaben gespeichert. Sie werden zusammen mit den Eingaben gelöscht.
- Nachfragen (Frage und Antwort) und Geschenkangaben werden ebenfalls verschlüsselt gespeichert. Für die Antwort auf eine Nachfrage
  nutzt die KI nur den fertigen Bericht, nicht die ursprünglichen Eingaben, die zu diesem Zeitpunkt schon gelöscht sind.
- Schlägt eine Vorschau fehl, wird die Analyse sofort gelöscht.
- KI-Protokoll, Logs und Admin-Ansichten enthalten **keine** Nutzerinhalte. E-Mail-Adressen erscheinen im Admin nur maskiert.

## Löschfristen (`src/lib/retention.ts`, ausgeführt von `runCleanup`)

| Daten | Frist |
|---|---|
| Nicht gekaufte Analysen (Eingaben, Foto, Vorschau) | 72 Stunden |
| Eingaben und Foto gekaufter Analysen | sofort nach Erstellung des Berichts, spätestens nach 72 Stunden |
| Berichte von Gästen | 90 Tage |
| Berichte mit Konto | bis zur Löschung durch den Nutzer, höchstens 365 Tage |
| E-Mail-Adresse, Paket-Code und Geschenkangaben (Name, Absender, Nachricht) in Bestellungen | 90 Tage (Belegdaten selbst: gesetzliche Aufbewahrung) |
| Nachfragen zum Bericht | zusammen mit dem Bericht; nicht bezahlte Entwürfe nach 24 Stunden |
| KI-Protokoll (ohne Inhalte) | 180 Tage |
| Seitenaufrufe (ohne Personenbezug) | ca. 13 Monate |
| Sitzungen, Reset-Tokens, Rate-Limit-Einträge | nach Ablauf bzw. 24 Stunden |

Nutzer können jederzeit einzelne Analysen löschen (Ergebnisseite), alle Analysen löschen oder das ganze Konto löschen
(Bestellungen bleiben dann ohne Personenbezug erhalten).

## Sicherheit

- Passwörter mit scrypt (N=16384) und Salt; Login mit konstanter Laufzeit; Rate-Limits für Login, Registrierung und Reset.
- Sitzungs-Cookie: `HttpOnly`, `SameSite=Lax`, `Secure` unter HTTPS; in der DB steht nur der Token-Hash.
- Passwort-Reset: einmalig nutzbar, 1 Stunde gültig, beendet alle Sitzungen.
- Rollenprüfung serverseitig in jeder Admin-Seite und Server-Action (`requireAdmin`).
- CSRF: Server-Actions prüfen den Origin (Next.js); JSON-Endpunkte prüfen ihn über `isSameOrigin`.
- CSP mit Nonce, `frame-ancestors 'none'`, HSTS, `nosniff`, Referrer-Policy, Permissions-Policy.
- Stripe-Webhooks: Signaturprüfung, Idempotenz über `processed_events`, Preise ausschließlich aus der DB.
- Schutz vor Bots: Honeypot-Felder und datenbankbasierte Rate-Limits (IP nur als Hash, max. 24 h).
- Row Level Security auf allen Tabellen (Supabase-REST-API gesperrt).
- Stripe-Live-Schlüssel werden außerhalb der Produktion abgelehnt.

## Einwilligungen und Hinweise

- Vor jeder Analyse: Checkbox zu den KI-Hinweisen und zur Datenschutzerklärung (serverseitig geprüft).
- Vor jedem Kauf: ausdrückliche Zustimmung zum sofortigen Beginn bzw. zum Erlöschen des Widerrufsrechts. Der Zeitpunkt wird je Bestellung gespeichert (`orders.waiver_accepted_at`).
- Cookie-Banner: nicht eingebaut, weil nur ein technisch notwendiges Sitzungs-Cookie gesetzt wird und die Reichweitenmessung ohne Cookies oder Browserspeicher auskommt. **Rechtlich prüfen lassen.**

## Offene Punkte (vom Betreiber / rechtlich zu klären)

- Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung samt Muster-Widerrufsformular
- AV-Verträge und Drittlandübermittlung (Anthropic, Stripe, Hosting, Datenbank, E-Mail)
- Rechtsgrundlage für besondere Kategorien personenbezogener Daten (z. B. Gesundheit, Sexualleben in Beziehungsfragen)
- Prüfen, ob die Button-Beschriftung „Vollständige Analyse freischalten – 2,99 €“ den Vorgaben der Button-Lösung (§ 312j BGB) genügt. Der zahlungspflichtige Abschluss erfolgt im Stripe-Checkout („Bezahlen“).
- Ob und wie Umsatzsteuer ausgewiesen wird (Kleinunternehmerregelung?). Die Seiten sagen derzeit nur „Endpreis“.
- Altersgrenze (derzeit als Hinweis „ab 18“)

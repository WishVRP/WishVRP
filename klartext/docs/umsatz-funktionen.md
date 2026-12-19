# Umsatz-Funktionen

Drei Erweiterungen, die nach einem fertigen Bericht ansetzen. Alles fair: Einmalzahlung, kein Abo, kein Countdown, keine
vorgetäuschte Knappheit.

## 1. Nachfrage zum Bericht (0,99 €)

- Auf der Ergebnisseite (`/ergebnis/{token}/#nachfragen`) kann man eine konkrete Frage zum Bericht stellen (10–1000 Zeichen).
- Produkt `nachfrage` (Art `followup`), der Preis lässt sich im Admin unter „Produkte“ ändern. Das Produkt erscheint nicht in
  Listen oder der Sitemap, und `/analysen/nachfrage/` liefert 404.
- Ablauf: Entwurf (`locked`) → Checkout → Webhook/Erfolgsseite entsperrt → KI erzeugt die Antwort (`ensureFollowup`, mit
  Claim-Muster, höchstens 5 Versuche) → Seite lädt die Antwort automatisch nach.
- Die KI antwortet ausschließlich auf Basis des Berichts (`buildFollowupInstruction`). Schema: Antwort, nächste Schritte,
  Grenzen, gegebenenfalls ein Sicherheitshinweis.
- Doppelzahlung für dieselbe Nachfrage wird automatisch erstattet. Höchstens 3 offene Entwürfe pro Bericht; nicht bezahlte
  Entwürfe werden nach 24 Stunden gelöscht.

## 2. Passende Zusatz-Analyse

- Unter jedem fertigen Bericht steht eine passende zweite Analyse (`src/products/cross-sell.ts`), z. B.
  Beziehungs-Check → Nachrichten-Decoder oder Red-Flag-Analyse.
- Der Link `/analysen/{slug}/?von={token}` füllt das erste Freitextfeld mit der Kurzfassung des bisherigen Berichts vor
  (mit sichtbarem Hinweis, jederzeit änderbar). Es wird nur die Zusammenfassung übernommen, keine Eingaben.

## 3. Gutscheine

- Seite `/gutschein/` (in Sitemap, Footer, Startseite und Analysen-Übersicht verlinkt).
- Das Klarheits-Paket lässt sich „Als Geschenk“ kaufen (`/analysen/klarheits-paket/?geschenk=1`): Name, Absender,
  persönliche Nachricht (verschlüsselt gespeichert, nach 90 Tagen gelöscht).
- Nach der Zahlung gibt es den Code auf der Bestätigungsseite, in der E-Mail und als **Geschenkkarte (PDF, A5 quer)** unter
  `/kauf/geschenkkarte/` (nur mit passender Stripe-Session abrufbar). An die beschenkte Person wird nichts verschickt.

## Tests

- `tests/unit/upsell.test.ts`: Nachfrage-Ablauf, Doppelzahlung, Ausschluss aus Listen, Aufräumen, Geschenkdaten
  (Verschlüsselung, E-Mail, PDF), Gutschein nur für Pakete, Gültigkeit der Cross-Sell-Zuordnung.
- `tests/e2e/flows.spec.ts`: „Umsatz-Funktionen: Nachfrage, Zusatz-Analyse mit Vorausfüllung, Gutschein mit Geschenkkarte“.

## Hinweis

Echte KI-Antworten brauchen `ANTHROPIC_API_KEY`; ohne Schlüssel und mit `KLARTEXT_TEST_MODE=1` liefert das System
gekennzeichnete Testantworten.

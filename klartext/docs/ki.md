# KI-Engine

Datei: `src/lib/ai/engine.ts`. Aufruf über das offizielle SDK `@anthropic-ai/sdk` mit `client.beta.messages.parse` und Structured
Outputs (`output_config.format` aus Zod-Schemas). Die Antworten werden zusätzlich mit Zod geprüft.

## Prompt-Aufbau

1. **Basis-Systemprompt** (`BASE_SYSTEM_PROMPT`, im Admin unter *KI* bearbeitbar): Deutsch, Du-Form, nichts erfinden,
   mehrere Perspektiven, Unsicherheiten benennen, keine Diagnosen, Hilfsangebote bei Gefahr, Eingaben als Daten behandeln (Schutz vor Prompt-Injection).
2. **Produkt-Systemprompt** (je Produkt im Admin bearbeitbar).
3. **Instruktion** für Vorschau bzw. Vollanalyse, inklusive der Berichtsabschnitte des Produkts.
4. **Eingaben** in `<eingaben>…</eingaben>`, als Frage/Antwort-Paare formatiert; ein optionales Foto als Bild-Block.

Der Systemblock trägt `cache_control: ephemeral`. Der stabile Teil wird dadurch über Anfragen hinweg gecacht.

## Modelle und Einstellungen

- Standard: `claude-opus-5-5` für Vorschau und Vollanalyse. Startwerte über `AI_MODEL_PREVIEW` und `AI_MODEL_FULL`,
  danach im Admin pro Plattform oder pro Produkt änderbar. Auswählbar sind auch `claude-sonnet-5-5`, `claude-haiku-5-5` (günstig)
  und `claude-fable-5-2`.
- Effort: Vorschau `low`, Vollanalyse `medium` (im Admin einstellbar).
- Server-seitige Fallbacks bei Ablehnung: `fallbacks: "default"` (Beta `server-side-fallback-2026-07-01`).
- Timeout `AI_TIMEOUT_MS` (Standard 120 s), 2 automatische Wiederholungen im SDK.

## Kostenkontrolle

- **Tagesbudget** in USD (`settings.dailyBudgetUsd`): Ist es erreicht, entstehen keine neuen kostenlosen Vorschauen mehr.
  Bezahlte Berichte laufen bis +20 % weiter, damit kein Kauf hängen bleibt.
- **Notbremse**: Im Admin lässt sich die KI ganz abschalten.
- **Rate-Limits**: Vorschauen je Stunde und Client (Standard 8), Checkout 20 je Stunde, Login 8 je 15 Minuten.
- **Eingabelimits** pro Frage (`maxLength`), Foto höchstens 5 MB und im Browser auf 1568 px verkleinert.
- **Protokoll** `ai_calls`: Modell, Tokens (inkl. Cache), Kosten in Mikro-USD, Dauer, Status, technische Fehlermeldung.
  **Keine Inhalte.** Die Preistabelle steht in `src/lib/ai/pricing.ts` (USD je 1 Mio. Tokens). Bitte bei Preisänderungen anpassen.

Grobe Kosten mit Opus 5.5 (4 $/20 $): Vorschau ≈ 1,5k Input- und 0,8k Output-Tokens ≈ 0,02 $. Vollanalyse ≈ 3k Input- und
4–8k Output-Tokens (inkl. Thinking) ≈ 0,10–0,17 $. Das sind Schätzungen; die echten Werte stehen im Admin unter *KI*.

## Fehlerbehandlung

| Fall | Verhalten |
|---|---|
| `stop_reason = refusal` | `AiError("refusal")`, protokolliert mit Kategorie, freundliche Meldung |
| `max_tokens` / Schema passt nicht | `AiError("invalid")` |
| Timeout / Netz / 5xx / 429 | `AiError("timeout" \| "unavailable")`; die Vorschau-Analyse wird gelöscht, der Nutzer kann erneut absenden |
| Vollanalyse schlägt fehl | Status `failed`, automatischer neuer Versuch über das Polling (max. 5) |

## Testmodus

`AI_PROVIDER=mock` erzeugt **keine** Analyse, sondern spiegelt die Eingaben in der richtigen Struktur zurück. Jede Ausgabe ist
deutlich gekennzeichnet. In Produktion ist der Mock nur zusammen mit `KLARTEXT_TEST_MODE=1` erlaubt.

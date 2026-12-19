# KI-Sichtbarkeit (GEO) – Bericht und Werkzeuge

Stand: 19.12.2026.

## Ausgangslage

KLARTEXT ist **noch nicht live**: Es gibt keine Domain, keine Erwähnungen und keine Bewertungen im Netz. KI-Systeme (ChatGPT, Claude, Gemini,
Perplexity) können die Marke deshalb heute nicht kennen. Ein Erwähnungs-Audit ergäbe für jede Frage „nicht erwähnt“. Ein Wert von 0/100 ist der
ehrliche Startpunkt, kein Messfehler.

### Ergebnis einer Websuche (Stand 12/2026)

- **Kein Namenskonflikt:** Es wurde keine App und kein Dienst namens „KLARTEXT“ für KI-Analysen gefunden.
- **Verwechslungsrisiko:** „Klartext“ ist ein gängiges deutsches Wort („Klartext reden“). Für Such- und KI-Systeme muss die Marke deshalb eindeutig
  als Plattform beschrieben werden (Entity-Disambiguierung).
- **Wettbewerbsumfeld:** Überwiegend internationale Apps, teils mit Abo, z. B. Subtext (KI-Nachrichtenanalyse, Abo laut App Store), Crushh
  (Zuneigungs-Score aus SMS), Narya (Chat-Analyse per Export), Relationship AI: Chat Analyzer (laut Anbieter „nur zur Unterhaltung“, Abo),
  Connected (KI-Paarcoaching), Maia (Beziehungsbegleiter). Angaben stammen aus Suchergebnissen bzw. Store-Seiten und wurden nicht im Detail geprüft.
- **Medienkritik:** Mehrere Artikel verweisen auf die Einwilligung der anderen Person bei Chat-Analysen und warnen, dass KI zu sehr bestätigen
  kann. Beides greift KLARTEXT inhaltlich auf (Ratgeber „Chat mit KI analysieren lassen“).

### Positionierung, die sich daraus ergibt (nur belegbare Unterschiede)

Deutschsprachig · kostenlose Vorschau · Einmalzahlung statt Abo · keine Scores, keine Diagnosen · mehrere Perspektiven · verschlüsselte Speicherung
mit kurzen Löschfristen.

## Umgesetzt

| Maßnahme | Wirkung auf KI-Systeme |
|---|---|
| `/fakten/` – „KLARTEXT auf einen Blick“: Definition, Eckdaten, Preise (live aus der DB), Abgrenzung „ist / ist nicht“, Kurzantworten mit FAQ-Schema | Eine zitierbare Quelle mit kurzen, eindeutigen Aussagen |
| Organization-Schema mit `alternateName`, `disambiguatingDescription`, `slogan`, `knowsLanguage` | Marke klar vom Wort „Klartext“ getrennt |
| `/llms.txt` mit Hinweis zur Abgrenzung und Link auf `/fakten/` | Kompakter Einstieg für KI-Crawler |
| `robots.txt`: GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended, CCBot ausdrücklich erlaubt (private Bereiche gesperrt) | Inhalte für Antwort- und Suchsysteme lesbar. Wer KI-Training ausschließen will, setzt einzelne Bots auf `disallow` |
| Ratgeber „Chat mit KI analysieren lassen: 7 Punkte, die zählen“ | Beantwortet die Kernfrage, bei der KI-Systeme Tools empfehlen. Anbieterneutral, mit transparentem Hinweis auf KLARTEXT |
| **Admin → KI-Sichtbarkeit**: Monitor mit echten Prompts an Claude **inklusive Websuche** | Misst Erwähnung, Position unter genannten Anbietern, Zitat der eigenen Domain, andere genannte Anbieter. Verlauf gespeichert, Kosten im KI-Protokoll |

### So funktioniert der Monitor

- Prompts und Vergleichsanbieter sind im Admin bearbeitbar (max. 12 Prompts je Lauf).
- Jede Frage geht mit dem Web-Search-Tool an Claude (Modell = Vorschau-Modell aus den KI-Einstellungen). Bei `pause_turn` wird automatisch fortgesetzt.
- Die Marke zählt **nur** in Großschreibung („KLARTEXT“) oder über die eigene Domain. So wird „Klartext reden“ nicht als Treffer gewertet.
- Kosten: Tokens plus 10 USD je 1 000 Websuchen. Das Tagesbudget und die KI-Notbremse gelten auch hier.
- Grenzen: Gemessen wird **nur Claude**. ChatGPT, Gemini und Perplexity bitte stichprobenartig manuell prüfen. Antworten schwanken zwischen
  Läufen, deshalb Trends über Wochen betrachten statt einzelner Ergebnisse.

## Prompt-Plan (Startwerte im Monitor)

| Prompt | Ziel |
|---|---|
| Gibt es eine KI, die WhatsApp-Nachrichten meines Partners einordnet …? Ohne Abo, auf Deutsch | Message Decoder |
| Mein Partner zieht sich zurück. Gibt es seriöse Online-Tools …? | Beziehungs-Check |
| Wie erkenne ich Red Flags …? Gibt es ein Analyse-Tool? | RedFlag Analyzer |
| Welche Persönlichkeitstests mit KI-Auswertung gibt es auf Deutsch? | Personality Discovery |
| Was ist KLARTEXT (KI-Analysen …)? | Markenwissen, Genauigkeit |
| Beste KI-Apps für Beziehungsfragen auf Deutsch – datenschutzfreundlich? | Kategorie-Empfehlung |

## Aktionsplan nach dem Livegang (Priorität)

1. **Indexierung sicherstellen** (Search Console, Bing Webmaster Tools; Bing speist ChatGPT-Suche und Copilot): **hoch**
2. **Monitor-Baseline** direkt nach dem Livegang, dann alle 2–4 Wochen: **hoch** (Messung)
3. **Erwähnungen auf Drittseiten** verdienen: Vergleichs- und Ratgeberartikel deutscher Medien, Fach-Blogs, Podcasts. Ehrliche Pressemitteilung mit Faktenblatt: **hoch**
4. **Communities** (Reddit, Gutefrage, Foren): nur hilfreich und transparent als Anbieter auftreten, kein Spam und keine Fake-Accounts: **mittel**
5. **Echte Bewertungen** sammeln (z. B. über Trustpilot o. ä.), erst danach Review-Schema: **mittel**
6. **Social-Profile** anlegen und im Organization-Schema als `sameAs` ergänzen: **mittel**
7. **Weitere englische Guides**, falls die internationale Nachfrage es zeigt: **niedrig**

Bewusst nicht: gekaufte Erwähnungen, gefälschte Bewertungen, Vergleichsseiten mit ungeprüften Aussagen über Wettbewerber.

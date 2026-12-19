# Marketing, SEO und Conversion

## Grundsätze

- Themen orientieren sich an realen, öffentlich diskutierten Fragen. Es gibt keine erfundenen Statistiken, keine Fake-Countdowns,
  keine vorgetäuschte Knappheit und keine Heilversprechen.
- Keine privaten Konten auswerten und kein Scraping gegen Plattformregeln. Quellen sind öffentliche Suchergebnisse, Ratgeberseiten,
  öffentlich sichtbare Trends sowie die eigenen, anonymen Statistiken im Admin.

## Themenrecherche (Stand Dezember 2026)

Eine kurze Websuche ohne Zugriff auf Suchvolumen-Tools ergab diese wiederkehrenden Themen in deutschsprachigen Ratgebern und Medien:

- Rückzug des Partners, emotionale Distanz, „Warum hat er aufgehört, mit mir zu reden?“
  ([marriage.com/de](https://www.marriage.com/de/advice/dating-advice/why-did-he-stop-talking-to-me/),
  [wunderweib.de](https://www.wunderweib.de/emotionaler-rueckzug-bei-maennern-und-frauen-ursachen-anzeichen-loesungen-128320.html),
  [familie.de](https://www.familie.de/familienleben/psychologie-6-anzeichen-fuer-emotionalen-rueckzug--01K5GHJ1C335QJNZGQRBPJB5Z7))
- Kurze, kühle Nachrichten, Ghosting, „Keine Antwort ist auch eine Antwort“
  ([desired.de](https://www.desired.de/liebe/liebt-er-dich-noch-diese-6-saetze-koennen-auf-emotionale-distanz-hindeuten--01KB034HRGTRJ2YYYXFQDNQHNN),
  [marriage.com/de](https://www.marriage.com/de/advice/relationship/what-is-ghosting/))
- Situationships, Love Bombing, Red Flags
  ([web.de](https://web.de/magazine/liebe-partnerschaft/experte-erklaert-situationships-veraenderungen-dating-markt-39137842))
- Bewusstes Dating und Reflexion eigener Muster als Trend für 2026 („Re:loving“)
  ([desired.de](https://www.desired.de/liebe/der-wichtigste-dating-trend-fuer-2026-heisst-re-loving--01KB5B23M10K132VE60YC8GT32))

**Einschränkung:** Das sind redaktionelle Quellen, keine Daten zu Suchvolumen. Vor größeren Investitionen sollten die Keywords mit
Google Search Console (nach dem Livegang), Google Trends und einem Keyword-Tool geprüft werden.

## Landingpages (`src/content/landings.ts`)

| URL | Analyse |
|---|---|
| `/beziehung/partner-verhaelt-sich-anders/` | Relationship Check |
| `/beziehung/partner-zieht-sich-zurueck/` | Relationship Check |
| `/beziehung/nachrichten-analysieren/` | Message Decoder |
| `/beziehung/red-flags-erkennen/` | RedFlag Analyzer |
| `/dating/nachricht-verstehen/` | Message Decoder |
| `/dating/situationship-klarheit/` | Relationship Check |
| `/persoenlichkeit/persoenlichkeitstest/` | Personality Discovery |
| `/persoenlichkeit/immer-wieder-dieselben-muster/` | Personality Discovery |
| `/glowup/persoenlicher-stil/` | GlowUp Analyzer |
| `/leben/ziele-finden/` | Life Direction |

Jede Seite hat eine eigene Überschrift, eine Einleitung, eine Erklärung des Problems und der Analyse, FAQ mit `FAQPage`-Schema,
Breadcrumbs, Canonical mit Slash am Ende, eine Meta-Description mit 140–160 Zeichen und einen CTA mit Kampagnen-Zuordnung
(`?lp=`). Neue Seiten legst du als weiteren Eintrag in `LANDINGS` an; Sitemap, Footer-Links und Admin-Statistik übernehmen ihn automatisch.

## Messung

- **Besuche/Quellen/UTM**: cookielos über `/api/track/` (Admin → Marketing).
- **Landingpage-Performance**: Aufrufe → gestartete Analysen (aus dem KI-Protokoll, das die Löschung der Analysen überdauert) → Käufe → Umsatz.
- **Conversion**: Vorschau → Kauf, Besuch → Vorschau (Dashboard und Marketing).
- Kampagnenlinks: `?utm_source=tiktok&utm_medium=social&utm_campaign=<name>`.

## Content-Planer (Admin → Content)

Ideen, Hooks, Skripte, Captions und Hashtags für TikTok und Instagram mit Status (Idee → geplant → produziert → veröffentlicht),
Datum und Produktbezug. Hooks, Captions und Skripte lassen sich mit einem Klick kopieren. Fünf Startideen sind angelegt.

## Wiederkehrender Ablauf (Vorschlag)

1. Monatlich: Search Console, Google Trends und öffentliche Plattform-Trends sichten und neue Fragen im Content-Planer notieren.
2. Jede Woche 2–3 Kurzvideos aus dem Planer produzieren, jeweils mit UTM-Link auf die passende Landingpage.
3. Landingpages mit guter Besuchs-, aber schwacher Conversion überarbeiten (Admin → Marketing).
4. Saisonale Themen (z. B. Valentinstag, Neujahrsvorsätze für den Life-Check) früh einplanen.

## Ratgeber (`/ratgeber/`)

Artikel als Markdown in `content/ratgeber/*.md` (Frontmatter: `title`, `h1`, `description`, `keywords`, `date`, `product`).
Die App rendert sie automatisch mit Inhaltsverzeichnis, FAQ (aus dem Abschnitt `## FAQ`), Article-, FAQPage- und Breadcrumb-Schema,
Produkt-CTA (Kampagnen-Zuordnung `?lp=ratgeber/<slug>`), „Weiterlesen“-Links und Sitemap-Eintrag. Ein Unit-Test prüft für jeden Artikel
Title-Länge, Description 140–160 Zeichen, mindestens drei FAQ und tote interne Links.

| Artikel | Analyse |
|---|---|
| `partner-zieht-sich-zurueck-was-tun` | Relationship Check |
| `immer-gleicher-streit-beziehung` | Relationship Check |
| `situationship-klaeren` | Relationship Check |
| `kurze-nachrichten-was-bedeuten-sie` | Message Decoder |
| `ghosting-was-tun` | Message Decoder |
| `red-flags-beziehung-erkennen` | RedFlag Analyzer |
| `love-bombing-erkennen` | RedFlag Analyzer |
| `eigene-muster-erkennen` | Personality Discovery |
| `glow-up-ohne-druck` | GlowUp Analyzer |
| `welche-farben-stehen-mir` | GlowUp Analyzer |
| `ziele-finden-die-zu-dir-passen` | Life Direction |
| `neustart-30-tage-plan` | Life Direction |
| `kommunikation-in-der-beziehung` (Pillar) | Relationship Check |
| `ich-botschaften-beispiele` | Relationship Check |
| `naehe-und-distanz-beziehung` | Relationship Check |
| `mythen-streit-beziehung` | Relationship Check |
| `schwieriges-gespraech-partner-vorlage` | Relationship Check |
| `paarberatung-coaching-oder-ki` | Relationship Check |
| `beziehungs-check-online` | Relationship Check |
| `er-meldet-sich-nach-wochen-wieder` | Message Decoder |
| `eifersucht-beziehung` | RedFlag Analyzer |
| `bindungsangst-anzeichen` | Personality Discovery |
| `chat-analyse-ki-worauf-achten` | Message Decoder |

Themenplan und Verlinkung des Clusters „Kommunikation“: [themenplan-kommunikation.md](themenplan-kommunikation.md).

Neuer Artikel: Markdown-Datei anlegen, `npm test` ausführen (prüft SEO-Regeln und Links), fertig.
Vor dem Veröffentlichen: Inhalte fachlich gegenlesen lassen, besonders die Artikel zu Red Flags und Love Bombing.

# SEO-, GEO- & Qualitäts-Audit KLARTEXT

Stand: 19.12.2026 · Grundlage: Skill „Ultimate SEO, GEO & Website Growth Engine“ · Messung am lokalen Produktions-Build (`next build && next start`).

## Gemessene Werte (Lighthouse 12, Mobil-Simulation, ohne Testmodus)

| Seite | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 91 | 100 | 100 | 100 | 3,0 s | 0,001 | 180 ms |
| `/analysen/relationship-check/` | 98 | 100 | 100 | 100 | 2,3 s | 0 | 80 ms |
| `/ratgeber/kommunikation-in-der-beziehung/` | 99 | 100 | 100 | 100 | 2,0 s | 0 | 80 ms |
| `/beziehung/red-flags-erkennen/` | 95 | 100 | 100 | 100 | 2,7 s | 0 | 120 ms |
| `/en/guides/how-to-improve-communication-in-a-relationship/` | 94 | 100 | 100 | 100 | 2,8 s | 0 | 150 ms |

Einschränkungen: Die Messung lief lokal, ohne CDN und ohne HTTP/2. Die Testumgebung hat keine GPU, deshalb wurde die WebGL-Kugel durch die CSS-Ersatzkugel ersetzt (siehe unten). Einzelne Läufe schwanken um ±0,5 s beim LCP. **Keine Felddaten** (CrUX/Search Console): Die echten Core Web Vitals erst nach dem Livegang beurteilen.

Vor den Korrekturen lag die Startseite bei Performance 74 und TBT 890 ms. Die Unterseiten lagen bei 94–95 mit einem LCP von 2,8–3,0 s.

## Umgesetzt in diesem Audit

| Prio | Befund | Maßnahme |
|---|---|---|
| A | Textfarbe `subtle` mit 3,97:1 unter WCAG AA. Weiße Schrift auf dem Pink des Primär-Buttons nur 2,84:1 | `subtle` → `#8d8aa6` (≥ 5,6:1). Button- und Nummern-Verläufe `#7246e8 → #b63f9c` (≥ 5:1). Unit-Test prüft alle Farbpaare aus `globals.css` |
| A | Hohe Main-Thread-Last durch die WebGL-Kugel (TBT 890 ms) | Start erst nach `load` im Leerlauf. Software-Rendering (SwiftShader/llvmpipe) wird erkannt → CSS-Kugel. 30 fps auf schwachen Geräten. QA-Schalter `?globe=webgl` |
| A | Render-blockierendes CSS (geschätzt 580 ms Einsparung) | `experimental.inlineCss`: CSS steht direkt im HTML |
| A | Einblend-Animation auf H1 und Einleitungen verzögert den LCP | Animation von LCP-Kandidaten entfernt, auf dekorativen Elementen behalten |
| A | `motion` (≈ 30 KB ungenutztes JS) nur für einen Schrittwechsel | Durch eine CSS-Animation ersetzt, Paket entfernt |
| A | Legacy-JavaScript (13 KB) | `browserslist` auf moderne Browser |
| A | Produktseiten verlinken kaum weiter; 5 Landingpages mit nur 1 eingehenden Inhaltslink | Abschnitt „Mehr zum Thema“ auf jeder Produktseite (Themenseiten + Ratgeber) |
| B | Breadcrumb-Schema ohne sichtbare Breadcrumbs (Landing, FAQ, Übersichten) | `Breadcrumbs`-Komponente: sichtbar + Schema aus derselben Quelle |
| B | Rechtsseiten indexiert | `noindex` für Impressum, Datenschutz, AGB, Widerruf; nicht mehr in der Sitemap (Links bleiben folgbar) |
| B | Favicon-Set und Manifest fehlten | `favicon.ico` (16/32/48), PNG 16/32, `apple-touch-icon` 180, Icons 192/512, `manifest.webmanifest` |
| B | Kein WebPage-Schema | `WebPage`/`AboutPage` für Startseite, Landingpages, So funktioniert es, Über uns, KI-Hinweise |
| B | 404-Seite mit nur einem Ausweg | Links zu Startseite, Analysen, Ratgeber, FAQ |
| B | GEO: keine kompakte Übersicht für KI-Antwortsysteme | `/llms.txt` aus Produkten, Themenseiten und Ratgebern; nur Angaben, die auch auf der Website stehen |

Alle Punkte sind durch Tests abgesichert (`npm test`: 121, `npm run test:e2e`: 12), unter anderem SEO-Check aller Sitemap-Seiten, Kontraste, noindex, Favicons, llms.txt, sichtbare Breadcrumbs und interne Links.

## Bereits vorher erfüllt (geprüft)

Canonical mit Slash auf allen Seiten · `robots.txt` (Konto, Admin, Ergebnis, Kauf, API gesperrt) · XML-Sitemap mit hreflang · eindeutige Titles (≤ 60) und Descriptions (140–160) · genau eine H1, keine übersprungenen Ebenen · OG- und Twitter-Cards mit Bildern · JSON-LD (Organization, WebSite, Product/Offer ohne erfundene Bewertungen, Article, FAQPage, BreadcrumbList, ItemList) · keine kaputten internen Links · Mobile ohne horizontales Scrollen · CSP mit Nonce, HSTS, sichere Header · Schriften selbst gehostet (`font-display: swap`) · keine Drittanbieter-Skripte · cookielose Messung.

## Bewusst nicht umgesetzt

- **Local SEO / LocalBusiness-Schema:** KLARTEXT ist ein reines Onlineangebot ohne Standort. Eine Adresse gibt es erst mit dem Impressum. Ohne echte Daten wird nichts ausgegeben.
- **Bewertungen, Kundenzahlen, Siegel:** Es gibt keine. Keine erfundenen Vertrauenssignale.
- **Person-Schema für Autoren:** Erst mit echten, namentlich genannten Fachautorinnen oder -autoren.
- **SearchAction:** Die Website hat keine Suchfunktion.

## Offene Punkte

| Prio | Punkt | Wer |
|---|---|---|
| A | Echte Unternehmensdaten: Impressum, Datenschutz, AGB, Widerruf (rechtlich geprüft), Über-uns-Angaben | Betreiber |
| A | Nach dem Livegang: Search Console einrichten, Sitemap einreichen, Core Web Vitals aus Felddaten beobachten | Betreiber |
| B | LCP mobil stabil unter 2,5 s: Schriftschnitte reduzieren bzw. die wichtigste Schrift (Space Grotesk für H1) vorladen; unter echten Bedingungen messen (CDN, HTTP/2) | Entwicklung |
| B | Fachliche Prüfung der sensiblen Ratgeber (Red Flags, Love Bombing, Eifersucht, Bindungsangst) → danach optional Person-Autorenschema (E-E-A-T) | Betreiber / Fachperson |
| B | Social-Profile anlegen → `Organization.sameAs` ergänzen | Betreiber |
| C | Offpage: seriöse Erwähnungen (Fachportale, Podcasts, Kooperationen mit Beratungsstellen) statt gekaufter Links | Marketing |

## Benötigte echte Daten

Firmenname, Rechtsform, Anschrift, Kontakt (E-Mail), ggf. USt-IdNr. · Angaben zum Team (Über uns) · Social-Media-Profile · Hosting- und E-Mail-Anbieter (für die Datenschutzerklärung) · ggf. fachliche Beraterin oder fachlicher Berater für die Ratgeber

## Link-Prüfung (19.12.2026)

Crawl ab der Startseite über den Produktions-Build: **54 Seiten, 1.276 Link-Vorkommen, 0 × 404, 265 Sprungmarken, 0 kaputt.**

| Befund | Behoben |
|---|---|
| `/konto/` und `/admin/` leiteten auf `/konto/anmelden?weiter=…` (ohne Slash) weiter → zweiter Hop 308 auf die Slash-Variante | Weiterleitungen in `src/lib/auth/index.ts` zeigen direkt auf `/konto/anmelden/?…` und `/konto/?hinweis=…` |
| Stripe-Rückleitung (`/kauf/erfolg`, `/kauf/abgebrochen`), Testzahlung und Links in E-Mails (Passwort-Reset, Zahlungsbestätigung: `/ergebnis/…`, `/konto`, `/analysen`) ohne Slash → je ein zusätzlicher Redirect | Alle in `src/lib/payments/orders.ts` und `src/lib/auth/index.ts` auf Slash-URLs umgestellt |

Externe Links (3 Ziele): `hilfetelefon.de`, `maennerhilfetelefon.de`, `telefonseelsorge.de`. Der HTTP-Status war in der Entwicklungsumgebung **nicht prüfbar** (Netzwerk gesperrt). Die Nummern 116 016, 0800 1239900 und 0800 111 0 111 / 0800 111 0 222 sind durch Quellen des Bundesfamilienministeriums und des Familienportals bestätigt; `hilfetelefon.de` wird dort ebenfalls genannt. **Vor dem Livegang:** alle drei Links einmal im Browser öffnen, besonders `maennerhilfetelefon.de`.

Dauerhafte Absicherung: Der E2E-Test „Links: Crawl ab Startseite“ schlägt fehl bei jedem 404, jeder Weiterleitung außerhalb geschützter Bereiche, jedem Redirect-Ziel ohne Slash und jeder fehlenden Sprungmarke. Unit-Tests prüfen die Slash-URLs in den E-Mails.

# Strukturierte Daten (JSON-LD)

Alle Schemas werden zentral in `src/lib/schema.ts` erzeugt und über `<JsonLd>` (`src/components/json-ld.tsx`, mit CSP-Nonce,
`<` maskiert) ausgegeben. Grundsatz: **nur belegte Angaben** – keine erfundenen Bewertungen, Autoren, Social-Profile oder Adressen.

## Übersicht je Seitentyp

| Seite | Schemas |
|---|---|
| Alle Seiten (Layout) | `Organization` (`#organization`, Logo `/logo.png` 512×512) · `WebSite` (`#website`, publisher → Organization) |
| `/analysen/` | `ItemList` aller Produkte · `BreadcrumbList` |
| `/analysen/{slug}/` | `Product` mit `Offer` (Preis aus DB, EUR, Verfügbarkeit, seller → Organization) · `BreadcrumbList` |
| `/ratgeber/` | `ItemList` aller Artikel · `BreadcrumbList` |
| `/ratgeber/{slug}/` | `Article` (headline, image, Datum, wordCount, keywords, author/publisher → Organization) · `FAQPage` (aus `## FAQ`) · `BreadcrumbList` |
| `/{kategorie}/{thema}/` | `FAQPage` · `BreadcrumbList` |
| `/faq/` | `FAQPage` · `BreadcrumbList` |

## Bilder

- `/og/default.png`: Standard-Open-Graph-Bild 1200×630 (auch `Product.image`)
- `/og/ratgeber/{slug}.png`: eigenes Bild je Artikel (OG, Twitter, `Article.image`)
- `/logo.png`: Rasterlogo für `Organization.logo`

Die Bilder werden mit `next/og` serverseitig gerendert und 1 Tag (Browser) bzw. 7 Tage (CDN) gecacht.

## Rich-Result-Eignung (Stand der Google-Richtlinien, bitte aktuell prüfen)

| Schema | Erwartung |
|---|---|
| BreadcrumbList | Breadcrumb-Pfad in den Suchergebnissen – gut erreichbar |
| Article | Bessere Darstellung (Titel, Bild, Datum) in Google, Discover und News-Flächen; kein eigenes „Rich Snippet“ |
| Organization / WebSite | Logo und Websitename in Suchergebnissen und Knowledge-Panel-Signalen |
| FAQPage | Google zeigt FAQ-Rich-Results seit 2023 nur noch für ausgewählte, autoritative Websites (z. B. Behörden, Gesundheit). Das Markup schadet nicht und hilft KI-Suchsystemen beim Verständnis, ein Rich Result ist aber nicht zu erwarten. |
| Product + Offer | Product-Snippets mit Sternen setzen echte Bewertungen voraus. Diese sind bewusst **nicht** enthalten. Erst ergänzen, wenn es überprüfbare Kundenbewertungen gibt. |
| ItemList | Hilft beim Verständnis der Übersichtsseiten; Karussells erhalten nur bestimmte Inhaltstypen |

HowTo-Markup wird nicht verwendet, weil Google die HowTo-Rich-Results eingestellt hat.

## Später ergänzen (sobald vorhanden)

- `Organization.sameAs`: Links zu echten Social-Profilen (TikTok, Instagram)
- `Organization.address` / `contactPoint`: aus dem fertigen Impressum
- `Article.author` als `Person`: nur mit echter, namentlich genannter Fachautorin oder Fachautor (stärkt E-E-A-T bei sensiblen Themen)
- `Article.dateModified`: bei inhaltlichen Überarbeitungen das Frontmatter um `updated` erweitern
- `Product.aggregateRating`: nur mit echten Bewertungen

## Prüfen

- Automatisch: `npm test` (`tests/unit/schema.test.ts`) und `npm run test:e2e` (parst das JSON-LD aller Seitentypen und prüft die Bilder)
- Manuell nach dem Deployment: <https://search.google.com/test/rich-results> und <https://validator.schema.org/>

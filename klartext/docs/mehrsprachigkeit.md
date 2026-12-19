# Mehrsprachigkeit (Englisch)

Stand: 19.12.2026. Die Analysen selbst gibt es nur auf Deutsch. Englisch gibt es zunächst nur für **Ratgeber-Inhalte** unter `/en/guides/`.
Damit lässt sich internationale Nachfrage testen, ohne Produkt, KI-Prompts, Checkout und Rechtstexte zu übersetzen.

## Übersetzung 1: Pillar „Kommunikation in der Beziehung“

| | Deutsch (Original) | Englisch |
|---|---|---|
| URL | `/ratgeber/kommunikation-in-der-beziehung/` | `/en/guides/how-to-improve-communication-in-a-relationship/` |
| Title | Kommunikation in der Beziehung verbessern: Der Guide | How to Improve Communication in a Relationship |
| Primär-Keyword | Kommunikation in der Beziehung | how to improve communication in a relationship |

### Keyword-Mapping

| Deutsch | Englisch (Zielbegriff) | Hinweis |
|---|---|---|
| Kommunikation in der Beziehung | how to improve communication in a relationship | Im Englischen sind „how to“-Fragen als Suchmuster üblich; die wörtliche Übersetzung „communication in the relationship“ klingt unidiomatisch |
| Kommunikation verbessern Beziehung | communication in relationships | Plural ist im Englischen die gängige Form |
| aneinander vorbeireden | talking past each other | Feststehende Redewendung |
| Paarkommunikation | couple communication | Seltener gesucht, als Nebenbegriff |
| Ich-Botschaften | I-statements | Etablierter Fachbegriff |
| Forderung-Rückzug-Muster | demand–withdraw pattern | Fachbegriff aus der Paarforschung |

Suchvolumen wurden nicht gemessen (Keyword-Tool nicht verfügbar). Vor einer Ausweitung mit Search Console oder einem Keyword-Tool für die Zielmärkte prüfen.

### Lokalisierung (nicht wörtlich übersetzt)

- **Hilfsangebote:** Statt der deutschen Nummern stehen die passenden Angebote für die USA (911, 988, National Domestic Violence Hotline 1-800-799-7233) und für UK/Irland (999/112, Samaritans 116 123, National Domestic Abuse Helpline 0808 2000 247). Die Nummern vor dem Livegang noch einmal prüfen.
- **Interne Links:** Deutsche Unterartikel werden im englischen Text nicht verlinkt, sondern inhaltlich kurz erklärt (z. B. Eifersucht, Etiketten, Streit-Mythen).
- **Produkt-CTA:** Klar gekennzeichnet als „available in German only“. Keine falschen Erwartungen.
- **Formate:** Datum `Dec 19, 2026`, Preis `€2.99`, Lesezeit „5 min read“.
- **Ton:** Du-Form → neutrales „you“; deutsche Gedankenstriche bleiben als Gedankenstriche.

## Technik

| Thema | Umsetzung |
|---|---|
| Inhalte | `content/en/guides/*.md`, Frontmatter `translationOf: <deutscher Slug>` |
| Routen | `/en/guides/`, `/en/guides/{slug}/` (gemeinsame Ansicht `src/components/article-view.tsx`) |
| `<html lang>` | Das Root-Layout liest den Pfad (Header `x-pathname` aus `src/proxy.ts`) → `lang="en"` auf `/en/…` |
| Navigation | Eigene englische Kopf- und Fußzeile (`src/components/layout/en.tsx`), keine gemischten Sprachen |
| hreflang | `<link rel="alternate">` in beide Richtungen + `x-default` → Deutsch; auch in der Sitemap (`xhtml:link`) |
| Sprachwechsel | Links zwischen den Sprachen sind normale `<a>`-Links mit vollständigem Seitenaufbau, damit `lang` und Navigation wechseln |
| Strukturierte Daten | `Article.inLanguage = "en"`, englische Breadcrumbs („Home“ › „Guides“), OG-Bild `/og/en/guides/{slug}.png`, `og:locale = en_US` |
| Tests | `tests/unit/i18n.test.ts` (Metadaten, Original vorhanden, hreflang symmetrisch, lokalisierte Nummern, Preisformat) und ein E2E-Test (lang, hreflang, Navigation, Sitemap) |

## Weitere Artikel übersetzen

1. Markdown-Datei in `content/en/guides/` anlegen, englischen Slug wählen und `translationOf` setzen.
2. Keywords für den Zielmarkt recherchieren, nicht wörtlich übersetzen.
3. Hilfsangebote, Beispiele und Formate lokalisieren.
4. `npm test` ausführen: Das prüft Metadaten, hreflang und Links.

## hreflang-Beispiel

```html
<link rel="alternate" hreflang="de" href="https://<domain>/ratgeber/kommunikation-in-der-beziehung/" />
<link rel="alternate" hreflang="en" href="https://<domain>/en/guides/how-to-improve-communication-in-a-relationship/" />
<link rel="alternate" hreflang="x-default" href="https://<domain>/ratgeber/kommunikation-in-der-beziehung/" />
```

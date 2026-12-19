# Interne Verlinkung

Stand: 19.12.2026. Gemessen am Produktions-Build. Gezählt werden nur Links im Inhaltsbereich `<main>`, weil Navigation und Footer auf jeder Seite gleich sind.

| Kennzahl | Vorher | Nachher |
|---|---|---|
| Inhaltslinks (eindeutig je Seite) | 324 | 369 |
| Ø Inhaltslinks pro Seite | 6,5 | 7,4 |
| Maximale Klicktiefe ab Startseite | 4 | 2 |
| Seiten mit < 3 eingehenden Inhaltslinks | 10 | 2 (englischer Bereich mit erst einem Artikel) |
| Sackgassen (< 3 ausgehende Inhaltslinks) | 5 | 1 (englische Übersicht) |
| Verwaiste Seiten | 0 | 0 |
| Schwache Linktexte („hier“, „mehr“ …) | 0 | 0 |
| Einbahnstraßen Pillar ↔ Spoke | 4 | 0 |
| Einbahnstraßen Themenseite ↔ Ratgeber | 4 | 0 |

## Struktur (Hub & Spoke)

```
Startseite
├── /analysen/ (Hub Analysen) ─ alle 7 Produkte + alle 10 Themenseiten („Typische Situationen“)
│     └── /analysen/{produkt}/ ─ „Mehr zum Thema“: Themenseiten + Ratgeber des Produkts
├── /ratgeber/ (Hub Ratgeber) ─ Einstieg = Pillar, danach 6 Themen-Cluster mit Link zur jeweiligen Analyse
│     ├── Pillar /ratgeber/kommunikation-in-der-beziehung/ ⇄ alle Kommunikations-Spokes
│     └── jeder Artikel ⇄ Themenseiten, die ihn als Hintergrund verlinken („Direkt zur passenden Analyse“)
├── /{kategorie}/{thema}/ (Themenseiten) ⇄ Ratgeber, → Analyse, → verwandte Themenseiten
├── Info-Cluster: /so-funktioniert-es/ ⇄ /faq/ ⇄ /ki-hinweise/ ⇄ /fakten/ ⇄ /ueber-uns/
└── /en/guides/ (über Footer und Ratgeber-Hub erreichbar)
```

## Regeln für neue Inhalte

- Jeder neue Ratgeber verlinkt mindestens zwei andere Artikel desselben Clusters und, falls er zum Kommunikations-Cluster gehört, den Pillar. Der Pillar verlinkt zurück.
- Eine neue Themenseite (`LANDINGS`) bekommt ein `guide`. Der Ratgeber zeigt die Themenseite dann automatisch unter „Direkt zur passenden Analyse“, und `/analysen/` listet sie automatisch.
- Linktexte beschreiben das Ziel („Red-Flag-Test: Situation fair einordnen lassen“), nie „hier klicken“.
- Wechsel zwischen den Sprachen sind immer `<a>`-Links (vollständiger Seitenwechsel).

## Automatische Prüfung

Der E2E-Test „Interne Verlinkung“ schlägt fehl, wenn eine Seite (außer `/en/`) weniger als 2 eingehende oder weniger als 3 ausgehende Inhaltslinks hat, die Klicktiefe 3 übersteigt oder Pillar ↔ Spoke bzw. Themenseite ↔ Ratgeber nicht in beide Richtungen verlinkt sind. Der Test „Links: Crawl ab Startseite“ prüft zusätzlich auf 404, Redirect-Ketten und fehlende Sprungmarken.

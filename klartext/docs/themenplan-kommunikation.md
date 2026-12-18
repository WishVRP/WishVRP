# Themenplan: Kommunikation in der Beziehung (Cluster 2)

Stand: 19.12.2026 · Zielgruppe: Erwachsene im DACH-Raum mit Fragen zu Partnerschaft oder Dating.
Schwierigkeit = eigene Schätzung ohne Keyword-Tool-Daten. Vor der Priorisierung mit Search Console oder einem Keyword-Tool prüfen.
**Status: alle 10 Artikel geschrieben** (`content/ratgeber/`).

| # | Titel | Keyword | Intent | Funnel | Typ | Schwierigkeit | Slug |
|---|---|---|---|---|---|---|---|
| 1 | Kommunikation in der Beziehung verbessern: Der Guide | Kommunikation in der Beziehung | Info | TOFU | Pillar | hoch | `kommunikation-in-der-beziehung` |
| 2 | Ich-Botschaften: 30 Beispiele für schwierige Gespräche | Ich-Botschaften Beispiele | Info | TOFU | Vorlage/Liste | niedrig | `ich-botschaften-beispiele` |
| 3 | Er meldet sich nach Wochen wieder – was antworten? | er meldet sich nach Wochen wieder | Info | TOFU | How-to | niedrig | `er-meldet-sich-nach-wochen-wieder` |
| 4 | Nähe und Distanz in der Beziehung ausbalancieren | Nähe und Distanz Beziehung | Info | TOFU | Guide | mittel | `naehe-und-distanz-beziehung` |
| 5 | Eifersucht in der Beziehung: Ursachen und Umgang | Eifersucht Beziehung | Info | TOFU | Guide | hoch | `eifersucht-beziehung` |
| 6 | Bindungsangst: Anzeichen erkennen ohne Schubladen | Bindungsangst Anzeichen | Info | TOFU | Erklärung | hoch (sensibles Thema) | `bindungsangst-anzeichen` |
| 7 | 7 Mythen über Streit in der Beziehung | ist Streit in der Beziehung normal | Info | TOFU | Mythen | mittel | `mythen-streit-beziehung` |
| 8 | Schwieriges Gespräch mit dem Partner: Vorlage | schwieriges Gespräch Partner | Info | MOFU | Vorlage | niedrig | `schwieriges-gespraech-partner-vorlage` |
| 9 | Paarberatung, Coaching oder KI-Analyse? Ein Vergleich | Paarberatung oder Coaching | Kommerziell | MOFU | Vergleich | mittel | `paarberatung-coaching-oder-ki` |
| 10 | Beziehungs-Check online: Was er kann – und was nicht | Beziehungstest online | Kommerziell | BOFU | Guide | mittel | `beziehungs-check-online` |

## Cluster

```
Kommunikation in der Beziehung (Pillar)
├── Ich-Botschaften: 30 Beispiele        ← zuerst veröffentlichen
├── Schwieriges Gespräch: Vorlage
├── 7 Mythen über Streit                 ── Immer der gleiche Streit
├── Nähe und Distanz                     ── Partner zieht sich zurück
├── Eifersucht                           ── Red Flags, Love Bombing
├── Bindungsangst                        ── Situationship, Eigene Muster
├── Er meldet sich nach Wochen wieder    ── Ghosting, Kurze Nachrichten
├── Paarberatung, Coaching oder KI?
└── Beziehungs-Check online              → /analysen/relationship-check/
```

## Veröffentlichungsreihenfolge (falls gestaffelt)

1. Ich-Botschaften · 2. Er meldet sich nach Wochen · 3. Gesprächsvorlage · 4. Pillar · 5. Mythen · 6. Nähe und Distanz ·
7. Vergleich · 8. Beziehungs-Check online · 9. Eifersucht · 10. Bindungsangst (vorher fachlich prüfen lassen)

Gestaffeltes Veröffentlichen: Das Datum im Frontmatter steuert nur die Anzeige. Wenn ein Artikel noch nicht erscheinen soll,
die Datei erst später in `content/ratgeber/` legen.

## Interne Verlinkung (umgesetzt)

Der Pillar verlinkt alle Cluster-Artikel. Jeder Cluster-Artikel verlinkt zurück zum Pillar oder zu benachbarten Artikeln und zum passenden Produkt.
Die bestehenden Artikel „Partner zieht sich zurück“, „Immer der gleiche Streit“ und „Kurze Nachrichten“ verlinken auf den Pillar,
„Ghosting“ auf „Er meldet sich nach Wochen wieder“. Tote Links prüft `npm test` automatisch.

## Vor dem Livegang fachlich gegenlesen

Eifersucht, Bindungsangst, Paarberatung/Therapie (sensible Themen rund um psychische Gesundheit).

# Bildregister

Quelle der Wahrheit ist `assets/credits.json`, öffentlich sichtbar unter `/bildnachweise/`. Stand 28.12.2026.

Alle Marketing- und Demobilder sind eigene Kompositionen, erzeugt mit `werkzeug/motive.mjs`. Es sind **keine Stockfotos** und keine echten Personen enthalten. Freie Bilddatenbanken waren aus dieser Umgebung nicht nutzbar.

| Motiv | Titel | Art | Urheber | Lizenz | Geprüft | Personen |
|---|---|---|---|---|---|---|
| `fest` | Tafel im Abendlicht | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `garten` | Gartenfest mit Lichterkette | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `huegel` | Hügellandschaft | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `tafel` | Gedeckte Tafel | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `tanz` | Tanzfläche | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `horizont` | Horizont über dem Wasser | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `fenster` | Fensterplatz | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `blueten` | Zweige und Blüten | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `album` | Fotoalbum | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `logo` | Momentseiten-Logo | logo | vom Auftraggeber geliefert | Nutzung durch Auftraggeber | 2026-12-28 | keine erkennbaren |

## Schriften

| Schrift | Lizenz |
|---|---|
| Newsreader | SIL Open Font License 1.1, selbst gehostet |
| Figtree | SIL Open Font License 1.1, selbst gehostet |
| Cormorant Garamond | SIL Open Font License 1.1, selbst gehostet |
| Marcellus | SIL Open Font License 1.1, selbst gehostet |
| Jost | SIL Open Font License 1.1, selbst gehostet |
| Bricolage Grotesque | SIL Open Font License 1.1, selbst gehostet |
| EB Garamond | SIL Open Font License 1.1, selbst gehostet |
| Playfair Display | SIL Open Font License 1.1, selbst gehostet |

## Echte Fotos einsetzen

```bash
php artisan bilder:import fest foto.jpg --original-url=… --urheber=… --lizenz=… --lizenz-url=… --geprueft=2027-01-15 --alt='…'
```

Ohne vollständigen Nachweis bricht der Befehl ab. Im Gedenkbereich sind erkennbare Stockpersonen ausgeschlossen. Kundenbilder nur mit schriftlicher Freigabe.

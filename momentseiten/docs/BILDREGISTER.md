# Bildregister

Quelle der Wahrheit ist `assets/credits.json`, öffentlich sichtbar unter `/bildnachweise/`. Stand 28.12.2026.

`paar` und `kerze` stammen aus dem Startseiten-Entwurf des Auftraggebers: Schrift entfernt, hochgerechnet, `kerze` links mit Unschärfe verlängert. Herkunft und Nutzungsrecht sind vor dem Livegang zu bestätigen. Alle übrigen Bilder sind eigene Kompositionen aus `werkzeug/motive.mjs`, **keine Stockfotos**. Freie Bilddatenbanken waren aus dieser Umgebung nicht nutzbar.

| Motiv | Titel | Art | Urheber | Lizenz | Geprüft | Personen |
|---|---|---|---|---|---|---|
| `fest` | Tafel im Abendlicht | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `garten` | Gartenfest mit Lichterkette | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `huegel` | Hügellandschaft | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `tafel` | Gedeckte Tafel | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `tanz` | Tanzfläche | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `horizont` | Horizont über dem Wasser | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `fenster` | Fensterplatz | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `hobelbank` | Hobelbank mit altem Holzhobel | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `rezeptbuch` | Altes Rezeptbuch mit Kochlöffel | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `blueten` | Zweige und Blüten | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `album` | Fotoalbum | illustration | Momentseiten, erzeugt mit werkzeug/motive.mjs | eigene Arbeit, uneingeschränkt nutzbar | 2026-12-28 | keine erkennbaren |
| `paar` | Brautpaar im Garten | foto | vom Auftraggeber geliefert | **zu bestätigen** | offen | **ja** |
| `kerze` | Kerze und Rosen am Grabstein | foto | vom Auftraggeber geliefert | **zu bestätigen** | offen | keine erkennbaren |
| `strauss`, `lichter`, `abendsonne`, `blumen` | Ausschnitte aus `paar` | foto | vom Auftraggeber geliefert | **zu bestätigen** | offen | keine erkennbaren |
| `rosen`, `flamme` | Ausschnitte aus `kerze` | foto | vom Auftraggeber geliefert | **zu bestätigen** | offen | keine erkennbaren |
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
| Caveat | SIL Open Font License 1.1, nur zum Zeichnen des Rezeptbuchs |

## Echte Fotos einsetzen

```bash
php artisan bilder:import fest foto.jpg --original-url=… --urheber=… --lizenz=… --lizenz-url=… --geprueft=2027-01-15 --alt='…'
```

Ohne vollständigen Nachweis bricht der Befehl ab. Im Gedenkbereich sind erkennbare Stockpersonen ausgeschlossen. Kundenbilder nur mit schriftlicher Freigabe.

## Einblicke (`public/bilder/einblick`)

Bildschirmfotos der eigenen Anwendung mit erfundenen Personen, erzeugt von `werkzeug/einblicke.mjs`, Beschreibung in `config/einblicke.php`. Alle QR-Codes darin enthalten nur den Text „Das ist ein Beispielcode“. Zusammengesetzt sind allein `szene-tischkarte`, `szene-scannen` und `szene-grab`. Neu erzeugen: Demos anlegen, `node werkzeug/einblicke.mjs`, danach Demos erneut anlegen.

## Gästebilder, Mosaikteile und Töne

- `database/seeders/gaestebilder` (58 Bilder) und `public/motive/mosaik-teile.webp`: Ausschnitte der eigenen Motive und von `paar`, erzeugt mit `werkzeug/gaestebilder.py`. Für `paar` gilt der Vorbehalt oben.
- `public/ton/*.m4a`: Hobel, Regen und Spieluhr, vollständig am Computer erzeugt mit `werkzeug/toene.py`. Die Melodie der Spieluhr ist das Wiegenlied von Brahms (1868), gemeinfrei. Überall als Beispielton gekennzeichnet, keine nachgemachten Stimmen.

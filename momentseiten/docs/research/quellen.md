# Quellen und Suchdaten

Stand 28. Dezember 2026. Es liegen **keine eigenen Suchdaten und keine Suchvolumina** vor. Alle Begriffe in `keyword-map.csv` sind redaktionelle Hypothesen, bis Importe sie bestätigen.

## Datenquellen

| Quelle | Status am 28.12.2026 | Grenze | So geht es weiter |
|---|---|---|---|
| Google Search Console | nicht verfügbar, die Domain ist noch nicht online oder nicht verifiziert | zeigt nur eigene Seiten, lässt seltene Anfragen aus | Property per DNS bestätigen, Leistung > Export > CSV, dann importieren |
| Bing Webmaster Tools | nicht verfügbar, wie oben | nur eigene Seiten | Import aus der Search Console möglich, danach CSV-Export |
| Google Ads Keyword Planner | kein Konto verbunden | ohne laufende Anzeigen meist nur Spannen. CPC ist kein Umsatz, Anzeigenwettbewerb keine organische Schwierigkeit | eigenes Ads-Konto ohne Kampagne, „Suchvolumen und Prognosen“, CSV |
| Google Trends | nicht abgefragt, Host in dieser Umgebung nicht freigegeben | nur relative Werte | im Browser Deutschland, 12 Monate und 5 Jahre, CSV je Begriffsgruppe |
| Ahrefs, Similarweb, Supermetrics | Konnektoren eingerichtet, Verbindung vom Netzwerk abgelehnt (403) | Schätzwerte | Hosts in den Umgebungseinstellungen freigeben und Konto prüfen, Kosten vorher klären |
| Semrush, SISTRIX, Ubersuggest | kein Zugang vorhanden | Schätzwerte | bei Bedarf Testzugang, CSV importieren |
| Autocomplete, ähnliche Fragen, AnswerThePublic, AlsoAsked | nicht abgefragt | kein freigegebener Zugang, keine Umgehung | von Hand im Browser notieren, als `vorschlag` importieren |
| Pinterest Trends, TikTok Creative Center, YouTube | nicht abgefragt | eigenes Konto nötig | saisonale Motive und Titel von Hand sammeln |
| Eigene Hilfesuche, Supportthemen | noch keine Nutzung | nur ohne Kundeninhalte auswerten | nach dem Start monatlich |
| Websuche | genutzt am 28.12.2026 | liefert Trefferauszüge aus US-Sicht, keine deutsche Rangfolge | wichtige Suchergebnisse vor dem Start in Deutschland von Hand prüfen |

### Einlesen und aktualisieren

```bash
php artisan suchdaten:import export.csv --quelle=gsc --zeitraum=2027-01 --vorschau   # erst ansehen
php artisan suchdaten:import export.csv --quelle=gsc --zeitraum=2027-01              # speichern
php artisan suchdaten:import planner.csv --quelle=keyword-planner --art=schaetzung --map=raw=Keyword
php artisan suchdaten:karte                                                          # keyword-map.csv neu erzeugen
```

Dasselbe geht in der Verwaltung unter „Suchbegriffe“, mit Feldzuordnung, Vorschau und Vergleich zum Vorzeitraum. Rohdateien gehören nach `storage/app/private/suchdaten/`, nie nach `public/` und nicht ins Repository. Beispieldateien: `beispiel-search-console.csv`, `beispiel-keyword-planner.csv`. Ihre Zeilen beginnen mit BEISPIEL und sind keine Messwerte.

Datenarten bleiben getrennt: `beobachtet`, `schaetzung`, `vorschlag`, `redaktion`. Leere Felder heißen „unbekannt“, nicht „null“.

## Wettbewerb, aus Suchauszügen

Gesehen am 28.12.2026 über die Websuche. Preise und Kontingente vor jeder Verwendung auf der Originalseite prüfen.

| Thema | Gesehene Angebote | Was wir anders machen |
|---|---|---|
| Hochzeitswebsite | Canva, Strato, Joy, Bridebook, Weddybird, EHEMOMENTE, dazu Vergleiche auf [trusted.de](https://trusted.de/hochzeitshomepage) | Gästebeteiligung am Abend statt nur Informationsseite, dazu Gestaltung mit Korrekturrunde |
| Gästefotos | [Viallo](https://www.viallo.app/de/hochzeit-foto-app) und [weddies](https://www.weddies.de/hochzeitsalbum/preise) mit Gratiskontingent, [Lense](https://lense.app/de), Wedbox, FridaySnap | Aufgaben, Missionen, Teams und Moderation. Beim reinen Fotosammeln sind Gratisangebote günstiger, das sagen unsere Texte offen |
| Fotoaufgaben | PDF von [Weddybird](https://weddybird.com/magazin/assets/import/2024/07/fotoaufgaben.pdf), Listen bei [Für Sie](https://www.fuersie.de/hochzeit/aufgaben-fuer-hochzeitsgaeste-12378.html) und Händlern | spielbar mit Punkten, dazu ein Generator ohne Anmeldung |
| Gedenkseite | gedenkseiten.de, gedenkseite.at, [Strato](https://www.strato.de/homepage-baukasten/gedenkseite/), [Rosengarten](https://www.rosengarten-tierbestattung.de/magazin/detail/gedenkseiten-fuer-verstorbene-tiere) | privat als Voreinstellung, werbefrei, feste Laufzeit, lesbares Archiv |
| QR-Code am Grab | Ratgeber von [ERGO](https://www.ergo.de/de/Ratgeber/todesfall/bestattungskultur) und [Allianz](https://www.allianz.de/vorsorge/sterbegeldversicherung/todesfall/bestattungskosten/grabstein-kosten/), Fachbeiträge zu Friedhofssatzungen | eigene Lesbarkeitsmessung, ehrliche Aussage zum Betriebsende |

## Fachquellen der Artikel

Diese Seiten ließen sich hier nicht im Original öffnen. Grundlage waren Suchauszüge. **Vor der redaktionellen Freigabe im Original gegenlesen.**

- [Deutscher Städtetag: Grabmale mit QR-Codes, Handlungsempfehlung 2013](https://www.staedtetag.de/files/dst/docs/Publikationen/Weitere-Publikationen/Archiv/grabmale-qr-codes-handlungsempfehlung-2013.pdf)
- [WEKA: QR-Codes auf Grabsteinen](https://www.weka.de/hauptamt-kaemmerei/qr-codes-auf-grabsteinen-auch-im-tod-online/)
- [Stadt Köln: Friedhofssatzung 2022](https://www.stadt-koeln.de/mediaasset/content/satzungen/friedhofssatzung_2022.pdf)
- [Datenschutzaufsicht Baden-Württemberg: FAQ Fotografieren](https://www.baden-wuerttemberg.datenschutz.de/wp-content/uploads/2018/09/FAQ-Fotografieren-und-DS.pdf)
- [IHK Osnabrück: Personenfotos](https://www.ihk.de/osnabrueck/recht-und-fair-play/recht/datenschutzrecht/personenfotos-1843668)
- [ISO/IEC 18004, Vorschau](https://webstore.ansi.org/preview-pages/ISO/preview_ISO+IEC+18004-2024.pdf)

## Vorgaben von Google und OpenAI

Auch hier waren die Originalseiten nicht abrufbar, Stand sind Suchauszüge vom 28.12.2026.

| Vorgabe | Stand | Folge im Code |
|---|---|---|
| FAQ-Rich-Results bei Google | laut [Search Engine Journal](https://www.searchenginejournal.com/google-drops-faq-rich-results/574429/) und [Search Engine Land](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957) im Mai 2026 beendet | kein FAQ-Markup eingebaut, Fragen stehen sichtbar im Text |
| OAI-SearchBot und GPTBot | laut [OpenAI-Dokumentation](https://developers.openai.com/api/docs/bots) getrennt steuerbar, robots-Änderungen wirken nach etwa 24 Stunden | Suche erlaubt, Training gesperrt, umschaltbar über `KI_TRAINING_ERLAUBEN` |
| ChatGPT-User | kann robots.txt bei Nutzeranfragen ignorieren | private Seiten sind serverseitig geschützt, nicht über robots.txt |
| Google AI Optimization Guide, Spam Policies, Structured Data | Original nicht erreichbar | vor dem Start im Browser lesen und Datum hier eintragen: ____ |

## Eigene Messung

`werkzeug/qr-messung.php` rendert echte Codes, macht sie unscharf oder deckt sie teilweise ab und liest sie mit zbar. Ergebnis am 28.12.2026: lesbar ab 2 Bildpunkten je Modul bei Unschärfe, nicht mehr bei 1,5. Bis 15 % verdeckte Mitte lesbar, bei 20 % nicht mehr. Das ist eine Labormessung am Bildschirmbild, kein Test an Stein oder Metall.

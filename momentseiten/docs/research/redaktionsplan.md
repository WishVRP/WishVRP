# Redaktionsplan

78 Themen, davon 56 veröffentlichungsreif umgesetzt und 22 geplant. Quelle ist `startthemen.csv`. Reihenfolge der offenen Themen nach Kaufnähe und Aufwand. Sobald echte Suchdaten vorliegen, `php artisan suchdaten:karte` ausführen und neu sortieren.

## Regeln für jede neue Seite

- Nur schreiben, wenn sie eine andere Frage beantwortet als eine vorhandene Seite. Sonst dort ergänzen.
- Antwort in den ersten zwei Sätzen, dann eigenes Beispiel, Kosten, Grenzen, eine Handlung.
- Datei in `content/`, bis zur Prüfung `status: draft`. Entwürfe stehen weder in Sitemap noch Index.
- Danach `php artisan inhalte:sync` und `node werkzeug/crawl.mjs`. Ab 45 % Textüberschneidung schlägt die Prüfung an.
- Kundenbeispiele nur mit schriftlicher Freigabe.

## Offen

| Nr. | Seite | Suchbegriffe (Hypothese) | Offene Frage | Angebot | Aufwand | Hinweis |
|---:|---|---|---|---|---|---|
| 1 | `/hochzeit/website-beispiele/` | hochzeitswebsite beispiele, hochzeitshomepage muster | Wie sieht ein fertiges Beispiel aus? | ev-premium | mittel | Braucht echte, freigegebene Kundenbeispiele |
| 2 | `/gedenkseite/beispiele/` | gedenkseite beispiel, gedenkseite muster | Wie persönlich darf es sein? | em-plus | mittel | Braucht freigegebene Beispiele |
| 3 | `/gedenkseite/erinnerungsfilm/` | erinnerungsfilm verstorbener, trauerfeier film erstellen | Welche Musik? | em-film | mittel | Erst mit gezeigtem Beispielfilm |
| 4 | `/hochzeit/fotos/video-gaestebuch/` | video gästebuch hochzeit | Stativ, Ton, Licht? | ev-premium | klein | Abgrenzung zum Audio-Gästebuch nötig |
| 5 | `/hochzeit/fotos/fotobox-alternative/` | fotobox alternative, fotobox hochzeit günstig | Was kann die Fotobox besser? | partyspiel | klein | Ehrlicher Vergleich, Preise vorher prüfen |
| 6 | `/hochzeit/spiele/tischduell/` | tischspiele hochzeit, tisch gegen tisch hochzeit | Wie bleibt es fair? | partyspiel | klein | Eigene Regeln und Musterablauf |
| 7 | `/events/goldene-hochzeit/` | goldene hochzeit ideen kinder, goldene hochzeit spiele | Wie kommen alte Fotos dazu? | partyspiel | klein | Familien organisieren für andere |
| 8 | `/partner/djs/` | dj zusatzleistung hochzeit, musikwünsche app dj | Wie sieht die DJ-Ansicht aus? | partner | klein | Bisher Teil der Seite für Locations |
| 9 | `/partner/tierbestatter/` | gedenkseite für tierbestatter | Welche Vorlagen gibt es? | partner | klein | Eigene Ansprache nötig |
| 10 | `/hochzeit/mehrsprachig/` | zweisprachige hochzeitseinladung, hochzeitswebsite zwei sprachen | Eine Seite oder zwei? | ev-service | mittel | Erst nach Ausbau der Zweisprachigkeit veröffentlichen |
| 11 | `/hochzeit/fotos/highlightfilm/` | hochzeitsfilm aus handyvideos, film aus gästevideos | Welche Musik ist erlaubt? | ev-deluxe | mittel | Erst mit gezeigtem Beispielfilm |
| 12 | `/hochzeit/spiele/kleine-feier/` | spiele kleine hochzeit, hochzeit mit 20 gästen ideen | Lohnt sich das bei 15 Gästen? | partyspiel | klein | Andere Regeln als bei großen Feiern |
| 13 | `/hochzeit/spiele/kinder/` | kinder hochzeit beschäftigen, aufgaben für kinder hochzeit | Ab welchem Alter? | partyspiel | klein | Passt zu kindgerechten Aufgaben |
| 14 | `/events/geburtstag/` | geburtstag einladung online, spiele geburtstag erwachsene | Was geht ohne Vorbereitung? | partyspiel | klein | Abgrenzung zum runden Geburtstag prüfen |
| 15 | `/events/familientreffen/` | familientreffen spiele, familienfest fotos sammeln | Wie lernen sich Zweige kennen? | partyspiel | klein | Generationenaufgaben |
| 16 | `/qr-code-grabstein/erinnerungsbuch/` | qr code erinnerungsbuch, fotobuch mit qr code trauer | Wie bleibt der Code lesbar? | em-plus | klein | Druck ohne Friedhof |
| 17 | `/gedenkseite/familienarchiv/` | familienarchiv digital, alte fotos familie sammeln | Wer pflegt das? | em-premium | mittel | Bedarf auch ohne Todesfall |
| 18 | `/hochzeit/geschenkewuensche/` | geldgeschenk hochzeit formulieren, hochzeit wunschliste text | Darf man Geld wünschen? | ev-basic | klein | Textbeispiele als eigener Wert |
| 19 | `/hochzeit/fotos/album-exportieren/` | hochzeitsfotos von gästen herunterladen, gemeinsames album hochzeit | Behalten Bilder ihre Qualität? | ev-premium | klein | Beantwortet Einwand zur Abhängigkeit |
| 20 | `/gedenkseite/exportieren/` | gedenkseite sichern, gedenkseite herunterladen | Lesbar ohne uns? | em-basic | klein | Beantwortet Einwand |
| 21 | `/events/abschlussfeier/` | abschlussfeier spiele, abifeier fotos sammeln | Was gilt für Minderjährige? | partyspiel | mittel | Erst nach rechtlicher Prüfung zu Minderjährigen |
| 22 | `/gedenkseite/virtuelle-kerzen/` | virtuelle kerze anzünden, online kerze | Was bedeutet das? | em-plus | klein | Geringe Kaufnähe, viele Gratisseiten |

## Umgesetzt

Die redaktionelle Schlussabnahme durch einen Menschen steht bei allen Seiten noch aus. Danach im Kopf der Datei `geprueft: JJJJ-MM-TT` setzen.

| Seite | Suchbegriffe (Hypothese) | Angebot |
|---|---|---|
| `/hochzeit/` | hochzeit online organisieren, digitale hochzeitsplanung gäste | ev-premium |
| `/hochzeit/website-erstellen/` | hochzeitswebsite erstellen, hochzeitshomepage erstellen, hochzeitsseite erstellen, hochzeitswebsite vorlage | ev-premium |
| `/eventvault/gestaltungsservice/` | hochzeitswebsite erstellen lassen, hochzeitshomepage design service | ev-service |
| `/evermemory/gestaltungsservice/` | gedenkseite erstellen lassen, gedenkseite gestalten lassen | em-service |
| `/hochzeit/save-the-date/` | save the date text, save the date wann verschicken, digitale save the date karte | ev-basic |
| `/hochzeit/qr-code-einladung/` | qr code hochzeitseinladung, hochzeitseinladung mit qr code | ev-basic |
| `/hochzeit/rueckmeldung-online/` | hochzeit rückmeldung online, rsvp hochzeit deutsch, antwortfrist hochzeit | ev-basic |
| `/hochzeit/sitzplan/` | sitzplan hochzeit, tischordnung hochzeit, sitzplan hochzeit erstellen | ev-basic |
| `/hochzeit/tagesablauf/` | tagesablauf hochzeit, ablaufplan hochzeit, ablauf freie trauung | ev-basic |
| `/hochzeit/faq-gaeste/` | hochzeit faq gäste, fragen der hochzeitsgäste | ev-basic |
| `/hochzeit/musikwuensche/` | musikwünsche hochzeit, musikwunsch karten hochzeit | ev-deluxe |
| `/hochzeit/dankeskarten/` | dankeskarten hochzeit text, danksagung hochzeit wann | x-verlaengerung-ev |
| `/hochzeit/fotos/` | hochzeitsfotos von gästen, gästefotos hochzeit sammeln | ev-premium |
| `/hochzeit/fotos/ohne-app-sammeln/` | hochzeitsfotos sammeln ohne app, fotos von gästen sammeln hochzeit qr code, hochzeit fotos hochladen qr code | partyspiel |
| `/hochzeit/fotos/live-diashow/` | live diashow hochzeit, fotowand hochzeit digital, hochzeit bilder live auf beamer | ev-deluxe |
| `/hochzeit/fotos/qr-code-drucken/` | qr code hochzeit drucken, qr code tischaufsteller hochzeit | partyspiel |
| `/hochzeit/fotos/bildrechte/` | hochzeitsfotos gäste datenschutz, fotos von gästen veröffentlichen erlaubt | ev-premium |
| `/hochzeit/fotos/audio-gaestebuch/` | audio gästebuch hochzeit, gästebuch telefon alternative | ev-premium |
| `/hochzeit/spiele/` | hochzeitsspiele, spiele für hochzeitsgäste | partyspiel |
| `/hochzeit/spiele/fotoaufgaben-ideen/` | fotoaufgaben hochzeit, foto challenge hochzeit, 50 fotoaufgaben hochzeitsgäste | partyspiel |
| `/hochzeit/spiele/geheime-missionen/` | geheime missionen hochzeit, geheime aufgaben hochzeitsgäste | partyspiel |
| `/hochzeit/spiele/hochzeitsbingo/` | hochzeitsbingo, hochzeitsbingo zum ausdrucken, hochzeitsbingo vorlage | x-bingo |
| `/hochzeit/spiele/brautpaar-quiz/` | brautpaar quiz fragen, hochzeitsquiz über das brautpaar | x-quiz |
| `/hochzeit/spiele/ohne-moderation/` | hochzeitsspiele ohne moderator, spiele hochzeit nebenbei | partyspiel |
| `/hochzeit/spiele/ueberraschung-trauzeugen/` | überraschung hochzeit trauzeugen, hochzeitsspiel trauzeuge organisieren | partyspiel |
| `/hochzeit/spiele/zeitkapsel/` | zeitkapsel hochzeit, nachrichten zum hochzeitstag | x-zeitkapsel |
| `/events/` | feier planen online, fotospiel feier | partyspiel |
| `/events/runder-geburtstag/` | spiele runder geburtstag, geburtstag fotos sammeln gäste, überraschung 50. geburtstag | partyspiel |
| `/events/jga/` | jga aufgaben, jga spiele nicht peinlich | partyspiel |
| `/events/taufe/` | taufe planen checkliste, einladung taufe online | ev-basic |
| `/events/firmenfeier/` | teamspiel weihnachtsfeier, foto challenge firmenfeier | partyspiel |
| `/gedenkseite/` | gedenkseite, gedenkseite erstellen, online gedenkseite | em-plus |
| `/gedenkseite/kosten-laufzeit/` | gedenkseite kosten, gedenkseite kostenlos | em-plus |
| `/gedenkseite/private-gedenkseite/` | private gedenkseite, gedenkseite mit passwort | em-plus |
| `/gedenkseite/lebensgeschichte-schreiben/` | lebensgeschichte schreiben verstorbene, biografie verstorbener schreiben | em-service |
| `/gedenkseite/nachruf-verfassen/` | nachruf schreiben, nachruf beispiel familie | em-basic |
| `/gedenkseite/zeitleiste/` | lebenslauf verstorbener zeitleiste, lebensdaten trauerfeier | em-basic |
| `/gedenkseite/kondolenzbuch-online/` | online kondolenzbuch, digitales kondolenzbuch | em-plus |
| `/gedenkseite/stimme-bewahren/` | stimme verstorbener bewahren, mailbox nachricht verstorbener sichern | em-plus |
| `/gedenkseite/haustier/` | gedenkseite hund, gedenkseite katze, gedenkseite haustier | em-basic |
| `/gedenkseite/verwaltung-uebergeben/` | digitaler nachlass gedenkseite, gedenkseite übertragen | em-premium |
| `/qr-code-grabstein/` | qr code grabstein, qr code grab | em-plus |
| `/qr-code-grabstein/genehmigung/` | qr code grabstein erlaubt, qr code grab genehmigung friedhof | em-plus |
| `/qr-code-grabstein/plakette-oder-gravur/` | qr code plakette grab, qr code gravur grabstein kosten | em-service |
| `/qr-code-grabstein/lesbarkeit-testen/` | qr code gravur lesbar, qr code grabstein größe | em-plus |
| `/qr-code-grabstein/link-langfristig/` | qr code dauerhaft gültig, qr code läuft ab grab | em-premium |
| `/qr-code-grabstein/trauerkarte/` | qr code trauerkarte, trauerkarte mit link | em-basic |
| `/partner/` | kooperation hochzeitsdienstleister, provision hochzeitsfotograf | partner |
| `/partner/fotografen/` | zusatzangebot hochzeitsfotograf, gästefotos fotograf anbieten | partner |
| `/partner/locations/` | zusatzleistung hochzeitslocation, qr code tisch location | partner |
| `/partner/steinmetze/` | qr code grabstein steinmetz angebot | partner |
| `/partner/bestatter/` | gedenkseite für bestatter, digitales kondolenzbuch bestatter | partner |
| `/tools/fotoaufgaben-generator/` | fotoaufgaben generator, fotoaufgaben hochzeit pdf | partyspiel |
| `/tools/bingo-generator/` | hochzeitsbingo generator, bingo karten erstellen kostenlos | x-bingo |
| `/tools/qr-tischkarten/` | qr code tischkarten erstellen, tischaufsteller qr code vorlage | partyspiel |
| `/tools/lebensgeschichte-vorlage/` | lebensgeschichte vorlage, fragen lebensgeschichte eltern | em-basic |

## Nachpflege

- Preise, Laufzeiten und Grenzen kommen aus `config/preise.php` und ändern sich in den Texten von selbst.
- Rechtliche Seiten (Bildrechte, Genehmigung am Grab) alle sechs Monate prüfen.
- Wettbewerbsangaben vor jeder Nennung neu prüfen.

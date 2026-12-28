<?php

/* Echte Bildschirmfotos aus der laufenden Anwendung (werkzeug/einblicke.mjs). Schlüssel = Dateiname in public/bilder/einblick.
   Rahmen: handy (600 × 1231), laptop (1280 × 800), wand (1280 × 720), szene (1200 × 900). */
return [
    'masse' => ['handy' => [600, 1231], 'laptop' => [1280, 800], 'wand' => [1280, 720], 'szene' => [1200, 900]],
    'bilder' => [
        // Gast
        'szene-tischkarte' => ['szene', 'Die Karte auf dem Tisch', 'Tischkarte mit QR-Code vor einem Blumenstrauß'],
        'szene-scannen' => ['handy', 'Kamera auf den Code halten', 'Die Handy-Kamera erkennt den QR-Code auf der Tischkarte und bietet an, die Seite zu öffnen'],
        'gast-name' => ['handy', 'Namen eingeben, fertig', 'Handy mit dem Feld für den Spitznamen und der Auswahl des Teams'],
        'gast-bereit' => ['handy', 'Eine Aufgabe ziehen', 'Handy mit der Begrüßung und dem Knopf Aufgabe ziehen'],
        'gast-aufgabe' => ['handy', 'Die Fotoaufgabe ist offen', 'Handy mit einer Fotoaufgabe, 20 Punkten und dem Feld zum Fotografieren'],
        'gast-foto' => ['handy', 'Foto machen und ansehen', 'Handy mit dem aufgenommenen Foto und der Frage, wer es sehen darf'],
        'gast-fertig' => ['handy', 'Abgeschickt', 'Handy mit der eingereichten Aufgabe, die gerade geprüft wird'],
        'gast-rangliste' => ['handy', 'Rangliste der Tische', 'Handy mit der Rangliste: Team Birke liegt vorn'],
        'gast-galerie' => ['handy', 'Das gemeinsame Album', 'Handy mit den freigegebenen Bildern der Gäste'],
        'gast-bingo' => ['handy', 'Hochzeitsbingo', 'Handy mit einer Bingokarte voller typischer Hochzeitsmomente'],
        'gast-quiz' => ['handy', 'Quiz über das Paar', 'Handy mit einer Quizfrage und vier Antworten'],
        'gast-musik' => ['handy', 'Musik wünschen', 'Handy mit der Liste der Musikwünsche und Stimmen'],
        'gast-zusage' => ['handy', 'Zusagen in einer Minute', 'Handy mit der Rückmeldung einer Familie, getrennt nach Trauung und Abendessen'],
        'wand' => ['wand', 'Die Fotowand auf dem Beamer', 'Leinwand mit einem Gästefoto, dem Namen und einem QR-Code zum Mitmachen'],
        'mosaik-wand' => ['wand', 'Das Mosaik auf der Leinwand', 'Leinwand mit einem Mosaik aus vielen Gästefotos, in dem das Brautpaar zu erkennen ist'],
        'mosaik-handy' => ['handy', 'Das eigene Foto finden', 'Handy mit dem Mosaik, die Bilder von Miriam sind hervorgehoben'],
        'licht-handy' => ['handy', 'Mitleuchten', 'Handy mit der Lichtseite: Tisch wählen und auf „Ich leuchte mit“ tippen'],
        'licht-pult' => ['laptop', 'Das Lichtpult', 'Lichtpult am Laptop: oben die Vorschau des Saals, darunter vier Lichtspiele'],
        'zeitreise-laptop' => ['laptop', 'Ein Augenblick aus sieben Handys', 'Zeitreise am Laptop: sieben Fotos vom selben Augenblick mit Uhrzeit und Zeitregler'],
        'zeitreise-handy' => ['handy', 'Auch auf dem Handy', 'Handy mit der Zeitreise: große Uhrzeit, darunter die Fotos der Gäste'],
        'ding-handy' => ['handy', 'Opas Hobelbank erzählt', 'Handy mit dem Bild einer Hobelbank, einem großen Knopf zum Anhören und der Geschichte'],
        'ding-verwaltung' => ['laptop', 'Gegenstände anlegen', 'Verwaltung am Laptop mit zwei Gegenständen und ihren Codes'],
        // Gastgeber
        'host-editor' => ['laptop', 'Gestalten wie im Baukasten', 'Editor am Laptop: links die Texte und Bilder, rechts die fertige Hochzeitsseite'],
        'host-farben' => ['laptop', 'Vorlage und Farben wechseln', 'Editor am Laptop mit sechs Vorlagen und der Farbauswahl'],
        'host-projekt' => ['laptop', 'Alles auf einen Blick', 'Übersicht der eigenen Seite mit Hinweis auf zwei Beiträge, die auf Freigabe warten'],
        'host-gaeste' => ['laptop', 'Wer kommt, wer isst was?', 'Gästeliste am Laptop mit Zusagen und Essenswahl je Familie'],
        'host-tische' => ['laptop', 'Tischplan', 'Tischplan am Laptop mit drei Tischen und den zugeordneten Gästen'],
        'host-moderation' => ['laptop', 'Bilder prüfen und freigeben', 'Prüfansicht am Laptop mit einem eingereichten Foto und dem Knopf Freigeben'],
        'host-qr' => ['laptop', 'QR-Codes für jeden Tisch', 'Liste der QR-Codes am Laptop mit Knöpfen für PNG, SVG und PDF'],
        'host-spiel' => ['laptop', 'Spielregeln einstellen', 'Einstellungen des Fotospiels am Laptop mit Teams, Jokern und Zeiten'],
        'host-freigabe' => ['laptop', 'Entscheiden, wer die Seite sieht', 'Freigabe am Laptop mit einer Vorschau aus Sicht der Gäste'],
        'host-konto' => ['laptop', 'Mehrere Feiern in einem Konto', 'Kontoseite am Laptop mit fünf Feiern'],
        // Gedenkseite
        'szene-grab' => ['szene', 'Ein kleines Schild am Stein', 'Montage: Schild mit QR-Code an einem Grabstein, davor eine Kerze und weiße Rosen'],
        'gedenk-anfang' => ['handy', 'Die Seite öffnet sich', 'Handy mit dem Anfang der Gedenkseite für Margarete Sommer'],
        'gedenk-zeitleiste' => ['handy', 'Ein Leben in Stationen', 'Handy mit der Zeitleiste eines Lebens von 1936 an'],
        'gedenk-buch' => ['handy', 'Erinnerungen lesen und schreiben', 'Handy mit zwei Einträgen im Kondolenzbuch'],
        'gedenk-kerze' => ['handy', 'Eine Kerze anzünden', 'Handy mit drei brennenden Kerzen und einem Feld für den eigenen Namen'],
        'gedenk-familie' => ['handy', 'Die Familie', 'Handy mit einem Stammbaum über vier Generationen'],
        'gedenk-editor' => ['laptop', 'In Ruhe gestalten', 'Editor am Laptop: links die Angaben, rechts die Gedenkseite'],
        'gedenk-freigabe' => ['laptop', 'Entscheiden, wer die Seite sieht', 'Freigabe am Laptop mit einer Vorschau aus Sicht der Besucher'],
        'gedenk-team' => ['laptop', 'Die Familie einladen', 'Zugänge am Laptop mit Rollen und Nachlasskontakt'],
        'gedenk-qr' => ['laptop', 'Code für Karte und Grab', 'QR-Code am Laptop mit Druckdateien und Trauerkarte'],
    ],

    // Fertige Beispielseiten: Demo => [Anlass für den Planer, Vorlage, Überschrift, Text, was darauf zu sehen ist]
    'beispiele' => [
        'eventvault' => [
            'hochzeit' => ['hochzeit', 'toskana', 'Lena & Jonas', 'Hochzeit auf dem Gutshof', 'Die große Hochzeitsseite mit allem: Gäste sagen online zu, finden den Weg, wünschen sich Lieder und fotografieren am Abend um die Wette.', ['Kennenlerngeschichte und Countdown', 'Zusage mit Essenswahl für jede Person', 'Fotospiel, Bingo, Quiz und Musikwünsche', 'Gästebuch und gemeinsames Album']],
            'gartenhochzeit' => ['hochzeit', 'klassik', 'Mira & Ole', 'Hochzeit im Garten', 'Eine kleinere Feier an einer alten Mühle. Das Titelbild füllt den ganzen Bildschirm, darunter steht nur, was die Gäste wirklich wissen müssen.', ['Großes Foto als Einstieg', 'Tagesablauf mit Uhrzeiten', 'Wünsche statt Geschenketisch', 'Antworten für den Fall, dass es regnet']],
            'kindergeburtstag' => ['kindergeburtstag', 'gartenfest', 'Emil wird 8', 'Kindergeburtstag mit Schatzsuche', 'Die Einladung für die Kinder und die Infos für die Eltern stehen auf derselben Seite. Kein Zettel geht mehr im Ranzen verloren.', ['Einladung als kleine Geschichte', 'Countdown bis zum großen Tag', 'Wann bringen, wann abholen', 'Fragen der Eltern: Essen, Kleidung, Fotos']],
            'firmenfest' => ['firmenfest', 'minimal', 'Sommerfest 2027', 'Firmenfest', 'Sachlich und in den Farben der Firma. Beim Fotospiel treten ausgeloste Teams an, damit sich auch Abteilungen begegnen, die sonst nur mailen.', ['Eigene Farben passend zum Logo', 'Programm mit Ort und Uhrzeit', 'Fotospiel für gemischte Teams', 'Klare Antwort: Wer sieht die Fotos?']],
            'partyspiel' => ['geburtstag', 'disco', 'Tilda wird 40', 'Geburtstagsparty mit Fotospiel', 'Hier geht es nur ums Spielen. Name wählen, Aufgabe ziehen, Foto machen. Das Partyspiel gibt es auch ganz ohne eigene Einladungsseite.', ['Fotoaufgaben ohne App', 'Rangliste für den Beamer', 'Aufgaben auch ohne Kamera', 'In wenigen Minuten eingerichtet']],
        ],
        'evermemory' => [
            'gedenkseite' => ['mensch', 'leinen', 'Margarete Sommer', 'Für die Großmutter', 'Ein Leben am Fensterplatz, erzählt von der ganzen Familie. Die Seite sammelt Bilder, Stationen und die Erinnerungen der Nachbarn.', ['Lebensgeschichte mit Bildern', 'Zeitleiste und Stammbaum', 'Kondolenzbuch und Kerzen', 'Erinnerungen der Enkel']],
            'lebensweg' => ['mensch', 'zeitstrahl', 'Heinrich Muster', 'Für den Großvater', 'Hier steht der Lebensweg im Mittelpunkt. Jede Station hat ein Jahr, einen Satz und, wenn vorhanden, ein Bild.', ['Lebensweg in sechs Stationen', 'Ein Satz, den alle von ihm kennen', 'Kondolenzbuch mit einer Frage', 'Eine Kerze anzünden']],
            'haustier' => ['tier', 'horizont', 'Balu', 'Für einen Hund', 'Auch ein Tier gehört zur Familie. Diese Seite ist kurz, hell und bringt beim Lesen zum Lächeln.', ['Kleine Geschichte statt langer Biografie', 'Lieblingsorte als Bilder', 'Worte der Kinder', 'Eine Kerze anzünden']],
        ],
    ],

    // Rundgang in der Reihenfolge des Erlebens: [Bild, Überschrift, Text]
    'rundgang' => [
        'eventvault' => [
            ['szene-scannen', 'Code scannen', 'Auf jedem Tisch steht eine Karte. Handy-Kamera draufhalten, auf den gelben Hinweis tippen, fertig. Es muss nichts installiert werden.'],
            ['gast-name', 'Namen eintippen', 'Ein Vorname oder Spitzname genügt. Kein Konto, kein Passwort, keine E-Mail-Adresse.'],
            ['gast-bereit', 'Aufgabe ziehen', 'Ein Tipp auf den Knopf, und eine zufällige Aufgabe erscheint. Wer nicht fotografieren mag, zieht eine ohne Kamera.'],
            ['gast-aufgabe', 'Die Fotoaufgabe lesen', 'Oben steht, was zu tun ist und wie viele Punkte es gibt. Gefällt sie nicht, hilft ein Joker.'],
            ['gast-foto', 'Foto machen', 'Das Handy öffnet die Kamera. Der Gast sieht sein Bild und entscheidet, wer es sehen darf.'],
            ['gast-rangliste', 'Punkte sammeln', 'Sobald ihr das Bild freigebt, zählen die Punkte. Welcher Tisch gewinnt, sehen alle auf der Rangliste.'],
            ['wand', 'Auf die Leinwand', 'Freigegebene Bilder laufen während der Feier über Beamer oder Fernseher. Der Code daneben lädt zum Mitmachen ein.'],
            ['gast-galerie', 'Album behalten', 'Am nächsten Morgen ist das Album schon da. Alle Bilder ladet ihr in Originalgröße herunter.'],
        ],
        'evermemory' => [
            ['szene-grab', 'Den Code finden', 'Der Code steht auf der Trauerkarte, im Sterbebild oder auf einem kleinen Schild am Grab. Ob und wo, entscheiden allein Sie.'],
            ['gedenk-anfang', 'Die Seite öffnet sich', 'Die Handy-Kamera genügt. Besucher brauchen weder App noch Konto und sehen keine Werbung.'],
            ['gedenk-zeitleiste', 'Ein Leben nachlesen', 'Stationen, Bilder und Geschichten. So viel oder so wenig, wie Sie erzählen möchten.'],
            ['gedenk-familie', 'Die Familie sehen', 'Ein Stammbaum zeigt den Enkeln, wer zu wem gehört. Auch er ist freiwillig.'],
            ['gedenk-buch', 'Eine Erinnerung schreiben', 'Freunde und Nachbarn schreiben ins Kondolenzbuch. Sie lesen jeden Eintrag, bevor er erscheint.'],
            ['gedenk-kerze', 'Eine Kerze anzünden', 'Wer keine Worte findet, zündet eine Kerze an. Der Name darunter genügt.'],
        ],
    ],
    'hinterkulissen' => ['eventvault' => ['host-editor', 'host-farben', 'host-gaeste', 'host-tische', 'host-moderation', 'host-qr'], 'evermemory' => ['gedenk-editor', 'gedenk-freigabe', 'gedenk-team', 'gedenk-qr']],
    'gruppen' => ['vorher' => 'gast-zusage', 'waehrend' => 'gast-aufgabe', 'nachher' => 'gast-galerie', 'erzaehlen' => 'gedenk-zeitleiste', 'teilen' => 'gedenk-buch', 'bewahren' => 'gedenk-familie'],

    // Bilder in Ratgebern: der längste passende Pfadanfang gewinnt
    'ratgeber' => [
        '/hochzeit/' => ['hochzeit-laptop', 'hochzeit-handy'], '/hochzeit/website-erstellen/' => ['host-editor', 'hochzeit-handy'], '/hochzeit/rueckmeldung-online/' => ['host-gaeste', 'gast-zusage'], '/hochzeit/sitzplan/' => ['host-tische'],
        '/hochzeit/musikwuensche/' => ['gast-musik', 'gast-quiz'], '/hochzeit/qr-code-einladung/' => ['szene-tischkarte', 'szene-scannen'], '/hochzeit/dankeskarten/' => ['gast-galerie', 'gast-fertig'], '/hochzeit/save-the-date/' => ['gartenhochzeit-laptop', 'gartenhochzeit-handy'], '/hochzeit/faq-gaeste/' => ['gast-name', 'gast-aufgabe', 'gast-foto'],
        '/hochzeit/fotos/' => ['wand', 'gast-foto'], '/hochzeit/fotos/ohne-app-sammeln/' => ['szene-scannen', 'gast-name', 'gast-foto'], '/hochzeit/fotos/qr-code-drucken/' => ['host-qr', 'szene-scannen'], '/hochzeit/fotos/bildrechte/' => ['host-moderation', 'gast-foto'],
        '/hochzeit/spiele/' => ['gast-bereit', 'gast-aufgabe', 'gast-rangliste'], '/hochzeit/spiele/hochzeitsbingo/' => ['gast-bingo', 'gast-rangliste'], '/hochzeit/spiele/brautpaar-quiz/' => ['gast-quiz', 'gast-rangliste'], '/hochzeit/spiele/ohne-moderation/' => ['host-spiel', 'gast-bereit'],
        '/events/' => ['partyspiel-laptop', 'partyspiel-handy'], '/events/firmenfeier/' => ['firmenfest-laptop', 'firmenfest-handy'], '/events/taufe/' => ['host-editor', 'kindergeburtstag-handy'],
        '/gedenkseite/' => ['gedenkseite-laptop', 'gedenkseite-handy'], '/gedenkseite/haustier/' => ['haustier-laptop', 'haustier-handy'], '/gedenkseite/zeitleiste/' => ['lebensweg-laptop', 'gedenk-zeitleiste'], '/gedenkseite/kondolenzbuch-online/' => ['gedenk-buch', 'gedenk-kerze'], '/gedenkseite/private-gedenkseite/' => ['gedenk-freigabe'], '/gedenkseite/verwaltung-uebergeben/' => ['gedenk-team'], '/gedenkseite/lebensgeschichte-schreiben/' => ['gedenk-editor', 'lebensweg-handy'],
        '/qr-code-grabstein/' => ['szene-grab', 'gedenk-anfang'], '/partner/' => ['host-projekt', 'gast-aufgabe'], '/partner/bestatter/' => ['gedenk-qr', 'gedenk-anfang'], '/partner/steinmetze/' => ['szene-grab', 'gedenk-anfang'],
    ],
];

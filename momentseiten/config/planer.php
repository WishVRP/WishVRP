<?php

/*
 * Geführter Planer und ausführliche Funktionserklärungen. Symbole: Heroicons (MIT), Name ohne Präfix.
 * funktionen: Schlüssel wie in preise.php => [Symbol, Name, einfach erklärt, Beispiel, Gruppe]
 */
return [
    'eventvault' => [
        'anlaesse' => [
            'hochzeit' => ['heart', 'Hochzeit', 'Standesamt, Kirche oder freie Trauung'], 'geburtstag' => ['cake', 'Geburtstag', 'Vom 18. bis zum 90.'], 'jubilaeum' => ['trophy', 'Jubiläum', 'Goldene Hochzeit, Firma, Verein'],
            'taufe' => ['sun', 'Taufe', 'Auch Kommunion und Konfirmation'], 'kindergeburtstag' => ['puzzle-piece', 'Kinder­geburtstag', 'Schatzsuche und Spiele'], 'verlobung' => ['sparkles', 'Verlobung', 'Die Feier vor der Feier'],
            'jga' => ['musical-note', 'Junggesellen­abschied', 'JGA für Braut oder Bräutigam'], 'abschluss' => ['academic-cap', 'Abschlussfeier', 'Schule, Ausbildung, Studium'], 'firmenfest' => ['building-office-2', 'Firmenfest', 'Sommerfest oder Teamtag'],
            'weihnachtsfeier' => ['gift', 'Weihnachtsfeier', 'Familie, Verein oder Betrieb'], 'andere' => ['ellipsis-horizontal-circle', 'Etwas anderes', 'Einzug, Ruhestand, Klassentreffen …'],
        ],
        // Vorauswahl je Anlass, alles lässt sich abwählen
        'vorschlag' => [
            'hochzeit' => ['einladung', 'ablauf', 'rsvp', 'tischplan', 'qr', 'gastuploads', 'galerie', 'gaestebuch', 'fotoaufgaben', 'fotowand', 'mosaik', 'lichtermeer', 'zeitreise', 'musikwuensche'],
            'geburtstag' => ['einladung', 'rsvp', 'qr', 'gastuploads', 'galerie', 'gaestebuch'], 'jubilaeum' => ['einladung', 'ablauf', 'rsvp', 'qr', 'gastuploads', 'galerie', 'gaestebuch'],
            'taufe' => ['einladung', 'ablauf', 'rsvp', 'qr'], 'kindergeburtstag' => ['einladung', 'rsvp', 'qr'], 'verlobung' => ['einladung', 'rsvp', 'qr', 'gastuploads', 'galerie'],
            'jga' => ['ablauf', 'qr', 'gastuploads', 'galerie', 'fotoaufgaben', 'missionen'], 'abschluss' => ['einladung', 'ablauf', 'qr', 'gastuploads', 'galerie', 'abstimmung'],
            'firmenfest' => ['einladung', 'ablauf', 'rsvp', 'qr', 'gastuploads', 'galerie', 'fotoaufgaben', 'rangliste', 'fotowand'], 'weihnachtsfeier' => ['einladung', 'ablauf', 'rsvp', 'qr', 'gastuploads', 'galerie'], 'andere' => ['einladung', 'rsvp', 'qr'],
        ],
        'gruppen' => ['vorher' => ['Vor der Feier', 'Einladen, zählen, planen'], 'waehrend' => ['Während der Feier', 'Fotos, Spiele, Musik'], 'nachher' => ['Nach der Feier', 'Sammeln, sichern, erinnern']],
        'funktionen' => [
            'einladung' => ['envelope-open', 'Einladungsseite', 'Eine eigene kleine Internetseite nur für euer Fest. Dort steht alles, was Gäste wissen müssen: wann, wo, was anziehen, wo übernachten.', 'Tante Helga fragt nach der Adresse der Scheune. Statt anzurufen, tippt sie auf den Link in der Einladung und sieht Adresse, Parkplatz und Uhrzeit.', 'vorher'],
            'ablauf' => ['clock', 'Tagesablauf', 'Eine Liste mit Uhrzeiten, damit alle wissen, was wann passiert. Verschiebt sich etwas, ändert ihr eine Zeile und alle sehen den neuen Stand.', '14:00 Trauung, 15:00 Kuchen, 18:30 Abendessen, 21:00 Eröffnungstanz.', 'vorher'],
            'rsvp' => ['check-circle', 'Zu- und Absagen', 'Gäste geben im Internet Bescheid, ob sie kommen. Ihr seht sofort, wie viele es sind, wer vegetarisch isst und wer etwas nicht verträgt.', 'Familie Berger öffnet die Seite, gibt den Code von ihrer Karte ein und hakt an: drei Personen kommen, einmal ohne Nüsse.', 'vorher'],
            'tischplan' => ['table-cells', 'Gästeliste und Sitzplan', 'Alle Gäste in einer Liste und auf Tische verteilt. Ihr zieht Namen mit der Maus an einen Tisch oder wählt ihn aus einer Liste.', 'Opa Karl soll nah an der Tür sitzen, aber nicht neben der Musik. Ein Handgriff, und er sitzt an Tisch 2.', 'vorher'],
            'qr' => ['qr-code', 'QR-Codes zum Ausdrucken', 'Ein QR-Code ist das schwarz-weiße Kästchen, das man mit der Handykamera anschaut. Dann öffnet sich eure Seite von allein, niemand tippt eine Adresse ab.', 'Auf jedem Tisch steht eine Karte mit Code. Kamera draufhalten, antippen, fertig.', 'vorher'],
            'gastuploads' => ['camera', 'Fotos der Gäste einsammeln', 'Gäste laden ihre Handyfotos und Videos direkt auf eurer Seite hoch. Ohne App und ohne Anmeldung, ein Vorname genügt.', 'Statt nach dem Fest zwanzig Leuten hinterherzuschreiben, habt ihr die Bilder schon am selben Abend.', 'waehrend'],
            'gaestebuch' => ['book-open', 'Digitales Gästebuch', 'Glückwünsche als Text, mit Bild oder als gesprochener Gruß. Ihr lest zuerst und entscheidet, was erscheint.', 'Die Großmutter spricht ihren Gruß einfach ins Telefon, statt zu schreiben.', 'waehrend'],
            'fotoaufgaben' => ['puzzle-piece', 'Fotospiel mit Aufgaben', 'Jeder Gast zieht auf dem Handy eine kleine Aufgabe und macht ein Foto dazu. Dafür gibt es Punkte. Das bringt auch Leute zusammen, die sich nicht kennen.', '„Fotografiert zwei Gäste, die sich heute zum ersten Mal begegnen.“', 'waehrend'],
            'missionen' => ['eye-slash', 'Geheime Missionen', 'Eine Aufgabe, die nur ein einziger Gast sieht. Wer nicht mag, lehnt sie ohne Nachteil ab.', '„Bringt jemanden dazu, von seinem ersten Auto zu erzählen.“', 'waehrend'],
            'bingo' => ['squares-2x2', 'Feier-Bingo', 'Jeder Gast bekommt eine eigene Bingokarte auf dem Handy. Wer etwas entdeckt, tippt das Feld an.', 'Felder wie „Jemand weint vor Freude“ oder „Der DJ spielt ABBA“.', 'waehrend'],
            'quiz' => ['question-mark-circle', 'Quiz über euch', 'Ihr stellt Fragen, alle raten gleichzeitig auf dem Handy. Ihr bestimmt, wann die Lösung kommt.', '„Wo haben sich die beiden kennengelernt?“ mit drei Antworten zur Auswahl.', 'waehrend'],
            'abstimmung' => ['hand-raised', 'Umfragen', 'Eine Frage an alle, jede Person hat eine Stimme.', '„Welches Lied spielen wir um Mitternacht?“', 'waehrend'],
            'rangliste' => ['chart-bar', 'Rangliste und Teams', 'Zeigt, wer beim Fotospiel vorne liegt. Gespielt wird einzeln oder Tisch gegen Tisch.', 'Tisch 4 holt kurz vor dem Dessert noch Tisch 7 ein.', 'waehrend'],
            'fotowand' => ['tv', 'Fotowand auf der Leinwand', 'Freigegebene Bilder laufen groß auf Beamer oder Fernseher. Neue Fotos kommen von allein dazu.', 'Beim Abendessen sehen alle die Bilder vom Sektempfang.', 'waehrend'],
            'mosaik' => ['squares-2x2', 'Lebendes Mosaik', 'Auf der Leinwand entsteht aus vielen kleinen Gästefotos ein riesiges Bild von euch. Jedes freigegebene Foto fliegt an seinen Platz.', 'Um Mitternacht setzt sich der letzte Stein ein, und alle sehen, was sie zusammen gebaut haben.', 'waehrend'],
            'lichtermeer' => ['light-bulb', 'Lichtermeer', 'Zum Eröffnungstanz tippt der DJ auf einen Knopf, und alle Handys leuchten in euren Farben. Das Licht läuft als Welle von Tisch zu Tisch.', 'Der Saal wird dunkel, die Musik beginnt, und um euch herum gehen hundert Lichter an.', 'waehrend'],
            'zeitreise' => ['clock', 'Der Abend aus allen Augen', 'Ihr schiebt einen Regler durch den Abend und seht jeden Augenblick aus allen Handys, die gerade fotografiert haben.', '21:43 Uhr: der erste Tanz, gesehen von sieben Tischen.', 'nachher'],
            'musikwuensche' => ['musical-note', 'Musikwünsche', 'Gäste wünschen sich Lieder und stimmen über die Wünsche anderer ab. Der DJ bekommt eine eigene Liste.', 'Ein Lied mit zwölf Stimmen steht oben auf der Liste.', 'waehrend'],
            'galerie' => ['photo', 'Gemeinsames Fotoalbum', 'Alle freigegebenen Bilder an einem Ort. Ihr entscheidet bei jedem Bild, ob andere es sehen.', 'Die Cousine in Kanada konnte nicht kommen und schaut sich am nächsten Tag das Album an.', 'nachher'],
            'awards' => ['star', 'Lieblingsbild wählen', 'Die Gäste stimmen ab, welches Foto das schönste, lustigste oder rührendste ist.', '„Schönster Schnappschuss“ geht an Onkel Peter.', 'nachher'],
            'zeitkapsel' => ['archive-box', 'Zeitkapsel', 'Nachrichten, die bis zu einem Datum verschlossen bleiben, das ihr festlegt.', 'Am ersten Hochzeitstag öffnen sich die Briefe eurer Freunde.', 'nachher'],
            'film' => ['film', 'Film aus euren Bildern', 'Ihr wählt Bilder aus, wir setzen sie zu einem stillen Film als Videodatei zusammen. Musik könnt ihr selbst ergänzen.', 'Zwanzig Fotos werden zu einem Film für den Familienabend.', 'nachher'],
            'export' => ['arrow-down-tray', 'Alles herunterladen', 'Alle Bilder in voller Größe als eine Datei, dazu ein Album, das auch ohne Internet funktioniert.', 'Auf einen USB-Stick kopieren und den Eltern schenken.', 'nachher'],
        ],
        'farben' => [
            'Terrakotta' => ['#F8EFE2', '#9C4A26', '#43291C'], 'Salbei' => ['#F1F3E9', '#4E6B4A', '#28352B'], 'Altrosa' => ['#FBF1EF', '#9B4A56', '#3B2528'], 'Nachtblau' => ['#F5F2EA', '#2B4468', '#1C2736'],
            'Bordeaux' => ['#FAF3EE', '#7A2333', '#321A1E'], 'Schwarz und Gold' => ['#191817', '#D6B36A', '#F6EFE0'], 'Lavendel' => ['#F6F2F8', '#6B4E86', '#2D2536'], 'Party' => ['#1B1420', '#FF8A70', '#FBEFE4'],
        ],
    ],
    'evermemory' => [
        'anlaesse' => ['mensch' => ['heart', 'Für einen Menschen', 'Familie, Partner, Freunde'], 'tier' => ['home', 'Für ein Tier', 'Hund, Katze und andere Gefährten']],
        'vorschlag' => ['mensch' => ['lebensgeschichte', 'galerie_eigene', 'zeitleiste', 'kondolenzbuch', 'kerzen', 'qr'], 'tier' => ['lebensgeschichte', 'galerie_eigene', 'qr']],
        'gruppen' => ['erzaehlen' => ['Erzählen', 'Worte, Bilder und Stimme'], 'teilen' => ['Gemeinsam erinnern', 'Familie und Freunde einbeziehen'], 'bewahren' => ['Bewahren', 'Weitergeben und sichern']],
        'funktionen' => [
            'lebensgeschichte' => ['book-open', 'Lebensgeschichte', 'Ein Text über das Leben, so kurz oder lang Sie möchten. Wenn die Worte fehlen, helfen einfache Fragen beim Anfang.', '„Worüber hat sie am liebsten gelacht?“ Aus drei Antworten entsteht ein erster Absatz.', 'erzaehlen'],
            'zeitleiste' => ['clock', 'Stationen des Lebens', 'Wichtige Jahre untereinander, jeweils mit einem Satz und auf Wunsch einem Bild. Ungefähre Angaben genügen.', '1938 geboren in der Mühlgasse, um 1960 die erste eigene Werkstatt.', 'erzaehlen'],
            'galerie_eigene' => ['photo', 'Bilder', 'Ihre Fotos in der Reihenfolge, die Sie wählen. Auch abfotografierte Papierbilder sind gut geeignet.', 'Das Hochzeitsbild von damals neben dem letzten Sommer im Garten.', 'erzaehlen'],
            'dinge' => ['qr-code', 'Dinge, die erzählen', 'Ein kleiner Code klebt an einem Gegenstand. Wer ihn scannt, sieht das Bild, liest die Geschichte und hört die Stimme dazu.', 'An Opas Hobelbank hören die Enkel, wie er erklärt, warum die Kerbe an der Ecke ist.', 'erzaehlen'],
            'audio' => ['microphone', 'Stimme und Ton', 'Tonaufnahmen, zum Beispiel eine alte Sprachnachricht. Sie werden nie von allein abgespielt.', 'Ein Geburtstagsgruß vom Anrufbeantworter, den man wieder hören kann.', 'erzaehlen'],
            'video' => ['video-camera', 'Videos', 'Eigene Aufnahmen direkt auf der Seite, ohne fremde Werbung.', 'Ein kurzer Film vom achtzigsten Geburtstag.', 'erzaehlen'],
            'stammbaum' => ['share', 'Stammbaum', 'Angehörige nach Generationen geordnet. Sie entscheiden, welche Namen erscheinen.', 'Großeltern, Eltern, Geschwister und Kinder auf einen Blick.', 'erzaehlen'],
            'kondolenzbuch' => ['pencil-square', 'Kondolenzbuch', 'Freunde und Bekannte schreiben ein paar Worte. Sie lesen alles, bevor es erscheint.', 'Eine frühere Kollegin erzählt eine Geschichte, die in der Familie niemand kannte.', 'teilen'],
            'kerzen' => ['fire', 'Virtuelle Kerze', 'Besucher zünden eine Kerze an und hinterlassen ihren Namen. Kostenlos und ohne Bezahlfunktion.', 'Am Todestag brennen sechs Kerzen von Menschen aus vier Städten.', 'teilen'],
            'familienbeitraege' => ['user-group', 'Beiträge der Familie', 'Sie laden Angehörige ein, eigene Bilder und Erinnerungen zu ergänzen.', 'Der Enkel lädt die Fotos hoch, die Tochter schreibt den Text.', 'teilen'],
            'qr' => ['qr-code', 'QR-Code für Karte und Grab', 'Ein QR-Code ist ein kleines Kästchen, das man mit der Handykamera anschaut. Dann öffnet sich die Seite. Sie erhalten geprüfte Dateien für Druck und Gravur.', 'Auf der Trauerkarte, im Danksagungsschreiben oder als Vorlage für den Steinmetzbetrieb.', 'bewahren'],
            'film' => ['film', 'Erinnerungsfilm', 'Ausgewählte Bilder werden zu einem stillen Film, den Sie herunterladen können.', 'Für die Trauerfeier oder das erste Familientreffen danach.', 'bewahren'],
            'export' => ['arrow-down-tray', 'Alles sichern', 'Alle Bilder und Texte als Datei, dazu ein Archiv, das sich ohne Internet öffnen lässt.', 'Auf einem Stick für jedes der Geschwister.', 'bewahren'],
            'weitere_verwalter' => ['key', 'Gemeinsam verwalten', 'Bis zu zehn Personen kümmern sich um die Seite. Die Verwaltung lässt sich später vollständig übergeben.', 'Zwei Geschwister teilen sich die Aufgabe.', 'bewahren'],
        ],
        'farben' => [
            'Leinen' => ['#F6F2EA', '#75614A', '#33302B'], 'Waldgrün' => ['#F0F2EC', '#4F6A53', '#2A352C'], 'Himmelblau' => ['#EEF1F3', '#40617A', '#25323C'], 'Abendlicht' => ['#23292F', '#D9B777', '#F1EADC'],
            'Rosenholz' => ['#F7F0EE', '#85505A', '#352A2B'], 'Schwarzweiß' => ['#F7F7F5', '#555555', '#1A1A1A'],
        ],
    ],
];

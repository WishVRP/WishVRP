<?php

/* Vorlagen unterscheiden sich in Bildkomposition (cover), Seitenaufbau (layout), Schriftpaar und Farbwelt. */
return [
    'schriften' => [
        'newsreader' => ['name' => 'Newsreader & Figtree', 'kopf' => "'Newsreader Variable', Georgia, serif", 'text' => "'Figtree Variable', system-ui, sans-serif"],
        'cormorant' => ['name' => 'Cormorant & Jost', 'kopf' => "'Cormorant Garamond', Georgia, serif", 'text' => "'Jost', system-ui, sans-serif"],
        'playfair' => ['name' => 'Playfair & Figtree', 'kopf' => "'Playfair Display Variable', Georgia, serif", 'text' => "'Figtree Variable', system-ui, sans-serif"],
        'garamond' => ['name' => 'EB Garamond', 'kopf' => "'EB Garamond Variable', Georgia, serif", 'text' => "'EB Garamond Variable', Georgia, serif"],
        'marcellus' => ['name' => 'Marcellus & Jost', 'kopf' => "'Marcellus', Georgia, serif", 'text' => "'Jost', system-ui, sans-serif"],
        'jost' => ['name' => 'Jost', 'kopf' => "'Jost', system-ui, sans-serif", 'text' => "'Jost', system-ui, sans-serif"],
        'bricolage' => ['name' => 'Bricolage & Figtree', 'kopf' => "'Bricolage Grotesque Variable', system-ui, sans-serif", 'text' => "'Figtree Variable', system-ui, sans-serif"],
    ],
    'cover' => ['voll' => 'Randloses Titelbild', 'geteilt' => 'Bild und Text nebeneinander', 'rahmen' => 'Karte auf Bild', 'typo' => 'Schrift im Vordergrund', 'bogen' => 'Bild im Rundbogen', 'streifen' => 'Schmales Panorama'],
    'abstand' => ['eng' => 'Kompakt', 'normal' => 'Ausgewogen', 'weit' => 'Großzügig'],
    'vorlagen' => [
        'editorial' => ['bereich' => 'eventvault', 'name' => 'Editorial', 'stil' => ['modern', 'magazin'], 'text' => 'Wie eine Magazinstrecke: große Namen, viel Weiß, Überschriften in der Randspalte.', 'schrift' => 'newsreader', 'cover' => 'geteilt', 'layout' => 'randspalte', 'papier' => '#FBF9F5', 'tinte' => '#23201D', 'akzent' => '#A8452F', 'bild' => 'fest'],
        'toskana' => ['bereich' => 'eventvault', 'name' => 'Toskana', 'stil' => ['warm', 'romantisch'], 'text' => 'Warme Erdtöne, Bild im Rundbogen, ruhige Mitte.', 'schrift' => 'cormorant', 'cover' => 'bogen', 'layout' => 'mitte', 'papier' => '#F8EFE2', 'tinte' => '#43291C', 'akzent' => '#9C4A26', 'bild' => 'huegel'],
        'gartenfest' => ['bereich' => 'eventvault', 'name' => 'Gartenfest', 'stil' => ['natur', 'locker'], 'text' => 'Salbei und Creme, Inhalte als Karten wie auf einem Picknicktisch.', 'schrift' => 'marcellus', 'cover' => 'rahmen', 'layout' => 'karten', 'papier' => '#F1F3E9', 'tinte' => '#28352B', 'akzent' => '#4E6B4A', 'bild' => 'garten'],
        'minimal' => ['bereich' => 'eventvault', 'name' => 'Modern Minimal', 'stil' => ['modern', 'schlicht'], 'text' => 'Nur Schrift, Linie, Raum. Ein schmales Bildband genügt.', 'schrift' => 'jost', 'cover' => 'streifen', 'layout' => 'linien', 'papier' => '#FFFFFF', 'tinte' => '#171717', 'akzent' => '#4A4A4A', 'bild' => 'tafel'],
        'disco' => ['bereich' => 'eventvault', 'name' => 'Disco', 'stil' => ['laut', 'party'], 'text' => 'Dunkle Tanzfläche, riesige Buchstaben, Koralle.', 'schrift' => 'bricolage', 'cover' => 'typo', 'layout' => 'bloecke', 'papier' => '#1B1420', 'tinte' => '#FBEFE4', 'akzent' => '#FF8A70', 'bild' => 'tanz'],
        'klassik' => ['bereich' => 'eventvault', 'name' => 'Klassik', 'stil' => ['klassisch', 'festlich'], 'text' => 'Randloses Bild, Playfair, symmetrisch wie eine gedruckte Einladung.', 'schrift' => 'playfair', 'cover' => 'voll', 'layout' => 'mitte', 'papier' => '#FAF7F0', 'tinte' => '#1F2A37', 'akzent' => '#80602A', 'bild' => 'fest'],
        'leinen' => ['bereich' => 'evermemory', 'name' => 'Leinen', 'stil' => ['hell', 'schlicht'], 'text' => 'Helles Papier, Porträt im Rahmen, leise Schrift.', 'schrift' => 'newsreader', 'cover' => 'rahmen', 'layout' => 'mitte', 'papier' => '#F6F2EA', 'tinte' => '#33302B', 'akzent' => '#75614A', 'bild' => 'fenster'],
        'abendlicht' => ['bereich' => 'evermemory', 'name' => 'Abendlicht', 'stil' => ['dunkel', 'warm'], 'text' => 'Schieferton und Goldlicht, ein großes Bild trägt die Seite.', 'schrift' => 'cormorant', 'cover' => 'voll', 'layout' => 'randspalte', 'papier' => '#23292F', 'tinte' => '#F1EADC', 'akzent' => '#D9B777', 'bild' => 'horizont'],
        'botanisch' => ['bereich' => 'evermemory', 'name' => 'Botanisch', 'stil' => ['natur', 'hell'], 'text' => 'Zweige und Grün, Bild im Bogen, Texte als Blätter.', 'schrift' => 'marcellus', 'cover' => 'bogen', 'layout' => 'karten', 'papier' => '#F0F2EC', 'tinte' => '#2A352C', 'akzent' => '#4F6A53', 'bild' => 'blueten'],
        'schwarzweiss' => ['bereich' => 'evermemory', 'name' => 'Schwarzweiß', 'stil' => ['klassisch', 'schlicht'], 'text' => 'Für alte Aufnahmen: Bilder in Graustufen, klare Linien.', 'schrift' => 'garamond', 'cover' => 'geteilt', 'layout' => 'linien', 'papier' => '#F7F7F5', 'tinte' => '#1A1A1A', 'akzent' => '#555555', 'bild' => 'fenster', 'grau' => true],
        'horizont' => ['bereich' => 'evermemory', 'name' => 'Horizont', 'stil' => ['weit', 'natur'], 'text' => 'Panorama am Kopf, weiter Himmel, breite Bildreihen.', 'schrift' => 'jost', 'cover' => 'streifen', 'layout' => 'bloecke', 'papier' => '#EEF1F3', 'tinte' => '#25323C', 'akzent' => '#40617A', 'bild' => 'horizont'],
        'zeitstrahl' => ['bereich' => 'evermemory', 'name' => 'Zeitstrahl', 'stil' => ['erzählend', 'warm'], 'text' => 'Die Lebensgeschichte führt: Stationen an einer durchlaufenden Linie.', 'schrift' => 'playfair', 'cover' => 'typo', 'layout' => 'zeitachse', 'papier' => '#F5F0E8', 'tinte' => '#372E2A', 'akzent' => '#8A5A3B', 'bild' => 'album'],
    ],
    'anlaesse' => [
        'hochzeit' => ['eventvault', 'Hochzeit'], 'geburtstag' => ['eventvault', 'Geburtstag'], 'taufe' => ['eventvault', 'Taufe'], 'jubilaeum' => ['eventvault', 'Jubiläum'],
        'jga' => ['eventvault', 'JGA'], 'abschluss' => ['eventvault', 'Abschlussfeier'], 'firmenfest' => ['eventvault', 'Firmenfest'], 'weihnachtsfeier' => ['eventvault', 'Weihnachtsfeier'],
        'kindergeburtstag' => ['eventvault', 'Kindergeburtstag'], 'verlobung' => ['eventvault', 'Verlobung'], 'andere' => ['eventvault', 'Andere Feier'],
        'mensch' => ['evermemory', 'Gedenkseite für einen Menschen'], 'tier' => ['evermemory', 'Gedenkseite für ein Haustier'],
    ],
];

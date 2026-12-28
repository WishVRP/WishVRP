<?php

/*
 * Versionierte Preisliste (Brutto, Cent). Testwerte laut Auftrag – vor dem Livestart validieren.
 * Änderungen: neue Version anlegen (oder in der Verwaltung). Bestellungen frieren Preis und Leistung ein.
 * limits: gaeste, speicher_mb, medien, verwalter, video_min · laufzeit in Monaten bzw. Tagen
 */
$basisE = ['einladung', 'qr', 'rsvp', 'ablauf', 'galerie_eigene', 'tischplan'];
$premium = [...$basisE, 'galerie', 'gastuploads', 'gaestebuch', 'export'];
$spiele = ['fotoaufgaben', 'missionen', 'bingo', 'quiz', 'rangliste', 'abstimmung'];
$deluxe = [...$premium, ...$spiele, 'fotowand', 'musikwuensche', 'awards', 'zeitkapsel', 'film', 'mosaik', 'lichtermeer', 'zeitreise'];
$memBasic = ['lebensgeschichte', 'zeitleiste', 'galerie_eigene', 'galerie', 'qr', 'export'];
$memPlus = [...$memBasic, 'familienbeitraege', 'audio', 'kondolenzbuch', 'kerzen', 'gastuploads', 'gaestebuch', 'dinge'];
$memPremium = [...$memPlus, 'video', 'stammbaum', 'weitere_verwalter', 'film'];

return [
    'version' => '2026-12-test-2',
    'waehrung' => 'EUR',
    'ust_satz' => 19,
    'produkte' => [
        'ev-basic' => ['bereich' => 'eventvault', 'typ' => 'paket', 'rang' => 1, 'name' => 'EventVault Basic', 'preis' => 3999, 'monate' => 12,
            'kurz' => 'Einladung, Ablauf, QR-Code und Rückmeldungen', 'features' => $basisE,
            'limits' => ['gaeste' => 150, 'speicher_mb' => 500, 'medien' => 60, 'verwalter' => 2]],
        'ev-premium' => ['bereich' => 'eventvault', 'typ' => 'paket', 'rang' => 2, 'name' => 'EventVault Premium', 'preis' => 7999, 'monate' => 12,
            'kurz' => 'Dazu Galerie, Gästeuploads und Gästebuch', 'features' => $premium,
            'limits' => ['gaeste' => 250, 'speicher_mb' => 10240, 'medien' => 2000, 'verwalter' => 3]],
        'ev-deluxe' => ['bereich' => 'eventvault', 'typ' => 'paket', 'rang' => 3, 'name' => 'EventVault Deluxe', 'preis' => 12999, 'monate' => 12,
            'kurz' => 'Dazu alle Spiele, Musikwünsche und Live-Fotowand', 'features' => $deluxe,
            'limits' => ['gaeste' => 400, 'speicher_mb' => 25600, 'medien' => 5000, 'verwalter' => 5]],
        'ev-service' => ['bereich' => 'eventvault', 'typ' => 'service', 'rang' => 4, 'name' => 'Gestaltungsservice', 'preis' => 24999, 'monate' => 12,
            'kurz' => 'Deluxe, von uns eingerichtet, mit einer Korrekturrunde', 'features' => $deluxe, 'korrekturen' => 1, 'lieferung_werktage' => 7,
            'limits' => ['gaeste' => 400, 'speicher_mb' => 25600, 'medien' => 5000, 'verwalter' => 5]],
        'ev-individuell' => ['bereich' => 'eventvault', 'typ' => 'anfrage', 'rang' => 5, 'name' => 'Individuelles Design', 'preis' => 39999, 'ab' => true, 'monate' => 12,
            'kurz' => 'Angebot nach Briefing und Aufwand', 'features' => $deluxe, 'korrekturen' => 2, 'lieferung_werktage' => 15,
            'limits' => ['gaeste' => 400, 'speicher_mb' => 25600, 'medien' => 5000, 'verwalter' => 5]],
        'partyspiel' => ['bereich' => 'eventvault', 'typ' => 'spiel', 'rang' => 1, 'name' => 'Partyspiel ohne Website-Paket', 'preis' => 4999, 'tage' => 90,
            'kurz' => 'Eigenes QR-Spiel mit Einreichungen und Galerie, auch neben eurer bestehenden Hochzeitshomepage',
            'features' => ['qr', 'fotoaufgaben', 'missionen', 'rangliste', 'galerie', 'gastuploads', 'tischplan', 'export'],
            'limits' => ['gaeste' => 200, 'speicher_mb' => 10240, 'medien' => 1500, 'verwalter' => 3]],

        'em-basic' => ['bereich' => 'evermemory', 'typ' => 'paket', 'rang' => 1, 'name' => 'EverMemory Basic', 'preis' => 3999, 'monate' => 12,
            'kurz' => 'Lebensgeschichte, Galerie und QR-Dateien', 'features' => $memBasic,
            'limits' => ['gaeste' => 200, 'speicher_mb' => 1024, 'medien' => 100, 'verwalter' => 2]],
        'em-plus' => ['bereich' => 'evermemory', 'typ' => 'paket', 'rang' => 2, 'name' => 'EverMemory Plus', 'preis' => 9999, 'monate' => 60,
            'kurz' => 'Dazu Familienbeiträge, Audio und Kondolenzbuch', 'features' => $memPlus,
            'limits' => ['gaeste' => 500, 'speicher_mb' => 5120, 'medien' => 600, 'verwalter' => 4]],
        'em-premium' => ['bereich' => 'evermemory', 'typ' => 'paket', 'rang' => 3, 'name' => 'EverMemory Premium', 'preis' => 14999, 'monate' => 120,
            'kurz' => 'Dazu Videos, Stammbaum und weitere Verwalter', 'features' => $memPremium,
            'limits' => ['gaeste' => 1000, 'speicher_mb' => 10240, 'medien' => 1500, 'verwalter' => 10]],
        'em-service' => ['bereich' => 'evermemory', 'typ' => 'service', 'rang' => 4, 'name' => 'Gedenkseite mit Service', 'preis' => 24999, 'monate' => 60,
            'kurz' => 'Wir gestalten die Seite für Sie, eine Korrekturrunde inklusive', 'features' => $memPlus, 'korrekturen' => 1, 'lieferung_werktage' => 7,
            'hinweis' => 'Die Plakette gehört erst nach geprüftem Lieferanten zum Umfang und ist derzeit nicht enthalten.', 'wartet_auf' => 'plakette',
            'limits' => ['gaeste' => 500, 'speicher_mb' => 5120, 'medien' => 600, 'verwalter' => 4]],
        'em-film' => ['bereich' => 'evermemory', 'typ' => 'service', 'rang' => 5, 'name' => 'Gedenkseite mit Film', 'preis' => 34999, 'monate' => 60,
            'kurz' => 'Dazu ein abgestimmter Erinnerungsfilm', 'features' => [...$memPlus, 'film', 'video'], 'korrekturen' => 1, 'lieferung_werktage' => 14,
            'hinweis' => 'Die Plakette gehört erst nach geprüftem Lieferanten zum Umfang und ist derzeit nicht enthalten.', 'wartet_auf' => 'plakette',
            'limits' => ['gaeste' => 500, 'speicher_mb' => 10240, 'medien' => 800, 'verwalter' => 4]],

        // Einzeln zubuchbar
        'x-fotoaufgaben' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Fotoaufgaben', 'preis' => 1499, 'features' => ['fotoaufgaben', 'gastuploads', 'galerie'], 'limits' => ['speicher_mb' => 2048, 'medien' => 500]],
        'x-missionen' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Geheime Missionen', 'preis' => 999, 'features' => ['missionen'], 'braucht' => 'fotoaufgaben'],
        'x-bingo' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Bingo', 'preis' => 999, 'features' => ['bingo']],
        'x-quiz' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Brautpaar-Quiz', 'preis' => 1499, 'features' => ['quiz', 'abstimmung']],
        'x-rangliste' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Rangliste', 'preis' => 999, 'features' => ['rangliste'], 'braucht' => 'fotoaufgaben'],
        'x-fotowand' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Live-Fotowand', 'preis' => 1999, 'features' => ['fotowand'], 'braucht' => 'gastuploads'],
        'x-zeitkapsel' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Zeitkapsel', 'preis' => 1999, 'features' => ['zeitkapsel']],
        'x-entertainment' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Entertainment komplett', 'preis' => 4999, 'buendel' => true,
            'features' => [...$spiele, 'fotowand', 'zeitkapsel', 'musikwuensche', 'awards', 'gastuploads', 'galerie'], 'limits' => ['speicher_mb' => 5120, 'medien' => 1500]],
        'x-verlaengerung-ev' => ['bereich' => 'eventvault', 'typ' => 'verlaengerung', 'name' => 'Verlängerung um 12 Monate', 'preis' => 1999, 'monate' => 12, 'features' => []],
        'x-verlaengerung-em' => ['bereich' => 'evermemory', 'typ' => 'verlaengerung', 'name' => 'Verlängerung um 12 Monate', 'preis' => 1999, 'monate' => 12, 'features' => []],

        // Erst nach echter Integration kaufbar
        'x-domain' => ['bereich' => 'eventvault', 'typ' => 'extra', 'name' => 'Eigene Domain', 'preis' => null, 'gesperrt' => 'Domainanbindung noch nicht angebunden', 'features' => []],
        'x-plakette' => ['bereich' => 'evermemory', 'typ' => 'plakette', 'name' => 'Wetterfeste Plakette', 'preis' => null, 'gesperrt' => 'Lieferant, Preis und Lieferzeit noch nicht geprüft', 'features' => []],
    ],
    // Kalkulationsannahmen für den Gewinnrechner (keine Ist-Daten)
    'kosten' => [
        'zahlung_prozent' => 1.5, 'zahlung_fix' => 25, 'speicher_cent_gb_monat' => 2, 'provision_prozent' => 20,
        'servicestunden' => ['ev-service' => 3.0, 'ev-individuell' => 7.0, 'em-service' => 3.5, 'em-film' => 6.5],
    ],
];

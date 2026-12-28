<?php

/* Zentrale Markenwerte. Betreiberangaben kommen ausschließlich aus der Umgebung – nichts davon wird erfunden. */
return [
    'name' => 'Momentseiten',
    'claim' => 'Für Momente, die bleiben.',
    'live_domain' => 'momentseiten.de',
    'logo' => 'brand/momentseiten-logo.png',
    'logo_alt' => 'Momentseiten – Für Momente, die bleiben.',
    'farben' => ['elfenbein' => '#FAF7F0', 'anthrazit' => '#222222', 'gold' => '#B18A43'],

    'bereiche' => [
        'eventvault' => [
            'name' => 'EventVault', 'untertitel' => 'Hochzeiten & Feiern', 'absender' => 'EventVault by Momentseiten',
            'pfad' => '/eventvault/', 'satz' => 'Euer Tag aus hundert Blickwinkeln.', 'aktion' => 'Feier gestalten',
            'demo' => '/s/demo-hochzeit', 'nav' => [
                '/eventvault/beispiele/' => 'Beispiele', '/eventvault/funktionen/' => 'Funktionen', '/eventvault/designs/' => 'Designs', '/hochzeit/spiele/' => 'Partyspiel',
                '/eventvault/preise/' => 'Preise', '/eventvault/ablauf/' => 'Ablauf', '/eventvault/hilfe/' => 'Hilfe',
            ],
        ],
        'evermemory' => [
            'name' => 'EverMemory', 'untertitel' => 'Gedenkseiten & Erinnerungen', 'absender' => 'EverMemory by Momentseiten',
            'pfad' => '/evermemory/', 'satz' => 'Ein Ort für bleibende Erinnerungen.', 'aktion' => 'Gedenkseite gestalten',
            'demo' => '/s/demo-gedenkseite', 'nav' => [
                '/evermemory/beispiele/' => 'Beispiele', '/evermemory/funktionen/' => 'Funktionen', '/evermemory/designs/' => 'Designs', '/qr-code-grabstein/' => 'QR-Code am Grab',
                '/evermemory/preise/' => 'Preise', '/evermemory/ablauf/' => 'Ablauf', '/evermemory/hilfe/' => 'Hilfe',
            ],
        ],
    ],

    // Pflichtangaben. Leere Werte sperren den Livebetrieb (siehe App\Support\LaunchGate).
    'betreiber' => [
        'name' => env('BETREIBER_NAME'), 'strasse' => env('BETREIBER_STRASSE'), 'ort' => env('BETREIBER_ORT'),
        'email' => env('BETREIBER_EMAIL'), 'telefon' => env('BETREIBER_TELEFON'), 'ust_id' => env('BETREIBER_UST_ID'),
        'steuerstatus' => env('BETREIBER_STEUERSTATUS'), // regel | kleinunternehmer
    ],
    'recht' => [
        'texte_geprueft_am' => env('RECHTSTEXTE_GEPRUEFT_AM'), 'marke_geprueft_am' => env('MARKE_GEPRUEFT_AM'),
        'hosting_region' => env('HOSTING_REGION'), 'avv_geprueft_am' => env('AVV_GEPRUEFT_AM'),
        'backup_test_am' => env('BACKUP_TEST_AM'), 'domain_geprueft_am' => env('DOMAIN_GEPRUEFT_AM'),
    ],

    'medien' => [
        'clamav' => env('CLAMAV_BINARY', '/usr/bin/clamscan'),
        'clamav_db' => env('CLAMAV_DB') ? base_path(env('CLAMAV_DB')) : null, 'scan_pflicht' => env('MALWARE_SCAN_PFLICHT', true),
        'max_bild_mb' => 40, 'max_video_mb' => 500, 'max_audio_mb' => 60, 'chunk_kb' => 2048,
    ],
    // Trainings-Crawler getrennt steuerbar; Suchzugriff öffentlicher Seiten ist erlaubt.
    'crawler' => ['training_erlauben' => (bool) env('KI_TRAINING_ERLAUBEN', false)],
    'plakette_verkaufbar' => (bool) env('PLAKETTE_LIEFERANT_GEPRUEFT', false),
    'zahlung' => ['gateway' => env('ZAHLUNG_GATEWAY', 'test')],
];

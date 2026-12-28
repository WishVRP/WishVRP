<?php

use App\Http\Controllers as C;
use Illuminate\Support\Facades\Route;

// --- Öffentliche Seiten (indexierbar) -------------------------------------------------
Route::get('/', [C\SiteController::class, 'home'])->name('home');
Route::get('/robots.txt', [C\SeoController::class, 'robots']);
Route::get('/sitemap.xml', [C\SeoController::class, 'index']);
Route::get('/sitemaps/{name}.xml', [C\SeoController::class, 'sitemap']);
foreach (['eventvault', 'evermemory'] as $b) {
    Route::get("/$b", [C\SiteController::class, 'brand'])->defaults('brand', $b);
    Route::get("/$b/{page}", [C\SiteController::class, 'page'])->defaults('brand', $b)->whereIn('page', ['beispiele', 'funktionen', 'designs', 'ablauf', 'preise', 'hilfe', 'gestaltungsservice']);
}
foreach (config('glanzstuecke') as $k => $g) {
    Route::get("/{$g['brand']}/$k", [C\SiteController::class, 'highlight'])->defaults('schluessel', $k);
}
foreach (['eventvault', 'evermemory'] as $b) {
    Route::get("/$b/planen", [C\PlanerController::class, 'show'])->defaults('brand', $b);
    Route::post("/$b/planen", [C\PlanerController::class, 'store'])->defaults('brand', $b)->middleware('throttle:12,10,r40-');
}
Route::post('/anfrage', [C\PlanerController::class, 'contact'])->middleware('throttle:6,10,r41-');
Route::get('/anfrage/{anfrage}', [C\PlanerController::class, 'done']);
Route::post('/anfrage/{anfrage}/bilder', [C\PlanerController::class, 'pictures'])->middleware('throttle:20,10,r42-');
Route::get('/tools', [C\SiteController::class, 'tools']);
Route::get('/tools/{tool}', [C\SiteController::class, 'tool'])->whereIn('tool', ['fotoaufgaben-generator', 'bingo-generator', 'qr-tischkarten', 'lebensgeschichte-vorlage']);
Route::get('/kontakt', [C\SiteController::class, 'contact']);
Route::get('/{legal}', [C\SiteController::class, 'legal'])->whereIn('legal', ['impressum', 'datenschutz', 'agb', 'widerruf', 'barrierefreiheit', 'bildnachweise']);
Route::post('/widerruf/pruefen', [C\WiderrufController::class, 'review'])->middleware('throttle:20,10,r21-');
Route::post('/widerruf', [C\WiderrufController::class, 'store'])->middleware('throttle:5,10,r22-');
Route::post('/kontakt', [C\SiteController::class, 'sendContact'])->middleware('throttle:6,10,r1-');
Route::post('/ereignis', [C\SiteController::class, 'track'])->middleware('throttle:60,1,r2-');
Route::get('/partner/bewerben', [C\PartnerController::class, 'apply']);
Route::post('/partner/bewerben', [C\PartnerController::class, 'store'])->middleware('throttle:5,10,r3-');
Route::get('/p/{code}', [C\PartnerController::class, 'link']);

// --- Anmeldung --------------------------------------------------------------------------
Route::controller(C\AuthController::class)->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('/anmelden', 'login')->name('login');
        Route::post('/anmelden', 'attempt')->middleware('throttle:10,1,r4-');
        Route::get('/registrieren', 'register');
        Route::post('/registrieren', 'store')->middleware('throttle:10,10,r5-');
        Route::get('/passwort-vergessen', 'forgot')->name('password.request');
        Route::post('/passwort-vergessen', 'sendReset')->middleware('throttle:5,10,r6-');
        Route::get('/passwort-neu/{token}', 'reset')->name('password.reset');
        Route::post('/passwort-neu', 'saveReset')->middleware('throttle:5,10,r7-');
    });
    Route::post('/abmelden', 'logout')->middleware('auth');
    Route::get('/email-bestaetigen/{id}/{hash}', 'verify')->middleware(['auth', 'signed'])->name('verification.verify');
    Route::post('/email-bestaetigen', 'resend')->middleware(['auth', 'throttle:3,10,r8-']);
});

// --- Gestalten --------------------------------------------------------------------------
Route::controller(C\EditorController::class)->group(function () {
    Route::get('/gestalten/{brand}', 'start')->whereIn('brand', ['eventvault', 'evermemory']);
    Route::post('/gestalten/{brand}', 'create')->whereIn('brand', ['eventvault', 'evermemory'])->middleware('throttle:20,10,r9-');
    Route::post('/partyspiel', 'createGame')->middleware('throttle:20,10,r10-');
    Route::get('/editor/{project}', 'edit')->name('editor');
    Route::put('/editor/{project}', 'save')->middleware('throttle:240,1,r11-');
    Route::post('/editor/{project}/vorschau', 'fragment')->middleware('throttle:240,1,r12-');
    Route::get('/editor/{project}/vorschau', 'preview');
    Route::post('/editor/{project}/uebernehmen', 'claim')->middleware('auth');
    Route::post('/editor/{project}/veroeffentlichen', 'publish')->middleware('auth');
    Route::post('/editor/{project}/wiederherstellen/{revision}', 'restore')->middleware('auth');
});
Route::controller(C\MediaController::class)->group(function () {
    Route::post('/projekt/{project}/upload', 'begin')->middleware('throttle:upload');
    Route::put('/upload/{upload}', 'chunk')->middleware('throttle:upload')->name('upload.chunk');
    Route::get('/projekt/{project}/medien.json', 'index');
    Route::patch('/projekt/{project}/medien/{media}', 'update');
    Route::delete('/projekt/{project}/medien/{media}', 'destroy');
    Route::get('/m/{media}/{variant}', 'show')->middleware('signed')->name('media.show');
});

// --- Gestaltungsservice --------------------------------------------------------------------
Route::controller(C\ServiceController::class)->group(function () {
    Route::post('/auftrag/{product}', 'start')->middleware('throttle:10,10,r15-');
    Route::get('/auftrag/{service}/briefing', 'briefing');
    Route::post('/auftrag/{service}/briefing', 'save');
    Route::post('/auftrag/{service}/anfragen', 'requestQuote')->middleware('auth');
    Route::get('/auftrag/{service}', 'show')->middleware('auth');
    Route::get('/auftrag/{service}/vorschau', 'preview')->middleware('auth');
    Route::post('/auftrag/{service}/kommentar', 'comment')->middleware('auth');
    Route::post('/auftrag/{service}/aenderungen', 'changes')->middleware('auth');
    Route::post('/auftrag/{service}/freigeben', 'approve')->middleware('auth');
});

// --- Kasse -------------------------------------------------------------------------------
Route::middleware('auth')->controller(C\CheckoutController::class)->group(function () {
    Route::get('/kasse/{project}', 'show')->name('checkout');
    Route::post('/kasse/{project}', 'place')->middleware('throttle:15,1,r16-');
    Route::get('/bezahlen/{order}', 'pay');
    Route::get('/zahlung/ergebnis/{order}', 'result');
    Route::get('/testzahlung/{order}', 'testPage');
    Route::post('/testzahlung/{order}', 'testEvent');
});
Route::post('/webhooks/stripe', C\StripeWebhookController::class);

// --- Kundenbereich --------------------------------------------------------------------------
Route::middleware('auth')->group(function () {
    Route::get('/konto', [C\AccountController::class, 'index'])->name('account');
    Route::get('/konto/bestellung/{order}', [C\AccountController::class, 'order']);
    Route::get('/konto/bestellung/{order}/{number}.pdf', [C\AccountController::class, 'invoice'])->middleware('throttle:30,1,r23-');
    Route::post('/konto/bestellung/{order}/widerruf', [C\AccountController::class, 'withdraw']);
    Route::get('/konto/auskunft', [C\AccountController::class, 'dataExport']);
    Route::post('/konto/loeschen', [C\AccountController::class, 'destroy'])->middleware('throttle:5,10,r17-');
    Route::get('/einladung/{token}', [C\TeamController::class, 'invitation']);
    Route::post('/einladung/{token}', [C\TeamController::class, 'accept']);

    Route::prefix('/projekt/{project}')->group(function () {
        Route::controller(C\ProjectController::class)->group(function () {
            Route::get('/', 'show')->name('project');
            Route::get('/freigabe', 'privacy');
            Route::post('/freigabe', 'savePrivacy');
            Route::post('/adresse-erneuern', 'rotate');
            Route::post('/export', 'export')->middleware('throttle:6,10,r18-');
            Route::get('/export/{export}', 'download');
            Route::get('/film', 'film');
            Route::post('/film', 'makeFilm')->middleware('throttle:6,10,r19-');
            Route::post('/loeschen', 'destroy');
        });
        Route::controller(C\QrController::class)->group(function () {
            Route::get('/qr', 'index');
            Route::post('/qr', 'store');
            Route::post('/qr/{qr}/status', 'toggle');
            Route::get('/qr/tischkarten.pdf', 'tableCards');
            Route::get('/qr/{qr}/{format}', 'download')->whereIn('format', ['png', 'svg', 'pdf', 'trauerkarte']);
            Route::post('/plakette', 'plaque');
        });
        Route::controller(C\GuestListController::class)->group(function () {
            Route::get('/gaeste', 'index');
            Route::post('/gaeste/haushalt', 'household');
            Route::delete('/gaeste/haushalt/{household}', 'removeHousehold');
            Route::post('/gaeste/teil', 'part');
            Route::delete('/gaeste/teil/{part}', 'removePart');
            Route::get('/gaeste.csv', 'csv');
            Route::get('/tische', 'tables');
            Route::post('/tische', 'storeTable');
            Route::delete('/tische/{table}', 'removeTable');
            Route::post('/tische/platz', 'seat');
        });
        Route::controller(C\TeamController::class)->group(function () {
            Route::get('/team', 'index');
            Route::post('/team', 'invite')->middleware('throttle:20,10,r20-');
            Route::post('/team/{invitation}/widerrufen', 'revoke');
            Route::delete('/team/mitglied/{membership}', 'remove');
            Route::post('/team/nachlass', 'legacy');
        });
        Route::controller(C\LiveController::class)->group(function () {
            Route::get('/live', 'index');
            Route::post('/live/mosaik', 'saveMosaic');
            Route::post('/live/mosaik/fertig', 'finishMosaic');
            Route::post('/live/mosaik/poster', 'poster')->middleware('throttle:6,10,r24-');
            Route::post('/live/licht', 'switchLight');
            Route::post('/live/licht/farben', 'saveLight');
            Route::post('/live/licht/code', 'lightCode');
        });
        Route::controller(C\ThingController::class)->group(function () {
            Route::get('/dinge', 'index');
            Route::get('/dinge/etiketten.pdf', 'labels')->middleware('throttle:30,1,r25-');
            Route::post('/dinge/{thing?}', 'save');
            Route::delete('/dinge/{thing}', 'destroy');
        });
        Route::controller(C\GameAdminController::class)->group(function () {
            Route::get('/spiel', 'index');
            Route::post('/spiel', 'settings');
            Route::post('/spiel/bibliothek', 'adopt');
            Route::post('/spiel/aufgabe', 'store');
            Route::post('/spiel/aufgabe/{challenge}', 'update');
            Route::post('/spiel/teams', 'teams');
            Route::post('/spiel/frage', 'question');
            Route::post('/spiel/frage/{question}', 'questionState');
            Route::get('/spiel/urkunden.pdf', 'certificates');
            Route::get('/moderation', 'moderation');
            Route::post('/moderation/einreichung/{submission}', 'moderate');
            Route::post('/moderation/medium/{media}', 'moderateMedia');
            Route::post('/moderation/eintrag/{entry}', 'moderateEntry');
            Route::post('/moderation/gast/{guest}', 'blockGuest');
            Route::post('/musik/{song}', 'song');
        });
    });
    Route::get('/partnerportal', [C\PartnerController::class, 'portal']);
    Route::get('/partnerportal/infoblatt.pdf', [C\PartnerController::class, 'infoblatt']);
    Route::get('/partnerportal/qr.{format}', [C\PartnerController::class, 'qr'])->whereIn('format', ['png', 'svg']);
});

// --- Gäste und Besucher (nie indexiert, kein Tracking) -------------------------------------------
Route::get('/q/{code}', [C\GuestController::class, 'qr'])->middleware('throttle:qr');
Route::prefix('/s/{slug}')->middleware('visitor')->group(function () {
    Route::controller(C\GuestController::class)->group(function () {
        Route::get('/', 'show')->name('site');
        Route::post('/pin', 'pin')->middleware('throttle:pin');
        Route::get('/galerie', 'gallery');
        Route::post('/favorit/{media}', 'favorite');
        Route::post('/eintrag', 'entry')->middleware('throttle:gast');
        Route::get('/rueckmeldung', 'rsvp');
        Route::post('/rueckmeldung', 'saveRsvp')->middleware('throttle:gast');
        Route::post('/zeitkapsel', 'capsule')->middleware('throttle:gast');
        Route::post('/melden', 'report')->middleware('throttle:gast');
        Route::post('/upload', 'upload')->middleware('throttle:upload');
        Route::get('/upload/{upload}', 'uploadStatus');
    });
    Route::controller(C\PlayController::class)->group(function () {
        Route::get('/mitmachen', 'index');
        Route::post('/mitmachen', 'join')->middleware('throttle:gast');
        Route::post('/aufgabe', 'draw')->middleware('throttle:gast');
        Route::post('/aufgabe/{assignment}/ueberspringen', 'skip');
        Route::post('/aufgabe/{assignment}/einreichen', 'submit')->middleware('throttle:gast');
        Route::get('/rangliste', 'board');
        Route::get('/bingo', 'bingo');
        Route::post('/bingo', 'mark');
        Route::get('/quiz', 'quiz');
        Route::post('/quiz/{question}', 'answer');
        Route::get('/musik', 'music');
        Route::post('/musik', 'wish')->middleware('throttle:gast');
        Route::post('/musik/{song}', 'voteSong');
        Route::get('/wand', 'wall');
        Route::get('/wand.json', 'wallData');
        Route::get('/dj', 'dj');
    });
    Route::controller(C\LiveController::class)->group(function () {
        Route::get('/mosaik', 'mosaic');
        Route::get('/mosaik.json', 'mosaicData')->middleware('throttle:licht');
        Route::get('/licht', 'light');
        Route::get('/licht.json', 'lightData')->middleware('throttle:licht');
        Route::get('/zeitreise', 'timeline');
    });
    Route::get('/dinge', [C\ThingController::class, 'all']);
    Route::get('/ding/{thing}', [C\ThingController::class, 'show']);
});

// --- Nur lokal: Vorlagen für erzeugte Vorschaubilder (werkzeug/bilder.mjs) ---------------------------
if (app()->isLocal()) {
    Route::get('/_vorlage/{key}', [C\VorschaubildController::class, 'vorlage']);
    Route::get('/_teilen/{bereich}', [C\VorschaubildController::class, 'teilen']);
}

// --- Redaktionelle Seiten zuletzt ------------------------------------------------------------------
Route::get('/{path}', [C\SiteController::class, 'article'])->where('path', '[a-z0-9\-\/]+');

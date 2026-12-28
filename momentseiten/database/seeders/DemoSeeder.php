<?php

namespace Database\Seeders;

use App\Models\Challenge;
use App\Models\Entitlement;
use App\Models\Project;
use App\Models\User;
use App\Services\Access;
use App\Services\Game;
use App\Services\MediaPipeline;
use App\Services\Publisher;
use App\Services\Qr;
use App\Support\Pricing;
use App\Support\Sections;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** Acht öffentliche Demoseiten. Alle Personen, Firmen und Orte sind erfunden. Bilder: eigene Illustrationen und Ausschnitte aus den Fotos im Bildregister. */
class DemoSeeder extends Seeder
{
    private array $m = [];

    public function run(): void
    {
        config(['queue.default' => 'sync', 'marke.medien.scan_pflicht' => false]); // nur eigene Dateien aus public/motive
        Project::where('is_demo', true)->get()->each(fn ($p) => $p->media->each(fn ($m) => MediaPipeline::delete($m)));
        Project::where('is_demo', true)->delete();
        $this->hochzeit();
        $this->partyspiel();
        $this->gedenkseite();
        $this->gartenhochzeit();
        $this->kindergeburtstag();
        $this->firmenfest();
        $this->grossvater();
        $this->haustier();
    }

    private function project(string $slug, string $brand, string $kind, string $occasion, string $template, string $title, string $product, ?string $owner): Project
    {
        $p = Project::create(['slug' => $slug, 'brand' => $brand, 'kind' => $kind, 'occasion' => $occasion, 'title' => $title, 'content' => Sections::default($brand, $occasion, $template, $title, $kind),
            'visibility' => 'link', 'is_demo' => true, 'owner_id' => $owner ? User::where('email', "$owner@example.test")->value('id') : null]);
        $x = Pricing::product($product);
        Entitlement::create(['project_id' => $p->id, 'product' => $product, 'features' => $x['features'], 'limits' => $x['limits'], 'starts_at' => now()->subMinute(), 'expires_at' => now()->addYears(10)]);
        $p->update(['expires_at' => now()->addYears(10)]);
        $this->m = [];

        return $p->fresh();
    }

    private function bild(Project $p, string $motiv, string $alt, ?int $guest = null, string $caption = ''): string
    {
        $f = public_path("motive/$motiv-1600.jpg");
        $m = MediaPipeline::intake($f, $p, "$motiv.jpg", $guest ? 'guest' : 'site', $guest, true)->refresh();
        $m->update(['is_stock' => true, 'alt' => $alt, 'caption' => $caption ?: null, 'moderation' => 'approved']);

        return $this->m[$motiv] = $m->public_id;
    }

    private function publish(Project $p, array $cover, array $sections): void
    {
        $s = fn ($r) => ['id' => Str::lower(Str::random(8)), 'type' => $r[0], 'title' => $r[1], 'hidden' => false, 'data' => $r[2] ?? []];
        $doc = $p->content;
        $doc['cover'] = $cover + $doc['cover'];
        $doc['sections'] = array_map($s, $sections);
        $p->update(['content' => Sections::clean($doc, $p)]);
        Publisher::publish($p->fresh());
    }

    private function hochzeit(): void
    {
        $p = $this->project('demo-hochzeit', 'eventvault', 'site', 'hochzeit', 'toskana', 'Lena & Jonas', 'ev-deluxe', 'lena');
        $tag = now()->addMonths(7)->startOfMonth()->next('Saturday')->setTime(14, 0);
        $p->update(['event_date' => $tag]);
        $this->bild($p, 'huegel', 'Illustration einer Hügellandschaft mit Zypressen im Abendlicht');
        $this->bild($p, 'paar', 'Lachendes Brautpaar in einem Garten bei Sonnenuntergang');
        $this->bild($p, 'strauss', 'Brautstrauß in Koralle, Pfirsich und Rosé');
        $this->bild($p, 'lichter', 'Lichterkette vor einem alten Haus mit rosa Blüten');
        $this->bild($p, 'blumen', 'Rosa Blüten im Abendlicht');
        $this->bild($p, 'garten', 'Illustration eines Gartens mit Lichterkette und Tischen');
        $this->bild($p, 'tafel', 'Illustration einer langen, gedeckten Tafel');
        $this->bild($p, 'blueten', 'Illustration mit Zweigen und Blüten');
        $this->publish($p, ['unterzeile' => 'Wir heiraten und möchten euch dabeihaben', 'datum' => $tag->translatedFormat('j. F Y'), 'ort' => 'Gut Birkenhof, Musterau', 'bild' => $this->m['paar']], [
            ['text', 'Wie es dazu kam', ['text' => "Angefangen hat es mit einem Regenschirm, der für zwei Leute zu klein war, und einem Bus, der nicht kam. Sieben Jahre, drei Umzüge und einen eigensinnigen Kater später sagen wir Ja.\n\nWir wünschen uns ein Fest mit langen Tischen, gutem Essen und möglichst wenig Programm. Tanzen dürft ihr trotzdem.", 'bild' => $this->m['garten']]],
            ['countdown', 'Bis zum Ja sind es noch', ['datum' => $tag->format('Y-m-d\TH:i')]],
            ['ablauf', 'Der Tag', ['tage' => array_map(fn ($r) => ['tag' => 'Samstag', 'zeit' => $r[0], 'titel' => $r[1], 'ort' => $r[2]], [['13:30', 'Ankommen bei Limonade', 'Hof'], ['14:00', 'Freie Trauung', 'Unter der Linde'], ['15:00', 'Sekt, Kuchen, Umarmungen', 'Garten'], ['18:30', 'Abendessen', 'Scheune'], ['21:00', 'Musik und Tanz', 'Scheune'], ['00:00', 'Mitternachtssuppe', 'Küche']])]],
            ['anreise', 'So findet ihr hin', ['adresse' => "Gut Birkenhof\nAm Musterweg 7\nMusterau", 'karte' => '', 'hinweis' => 'Parkplätze gibt es auf der Wiese hinter der Scheune. Nach dem Fest fährt zu jeder vollen Stunde ein Shuttle zum Gasthof.']],
            ['unterkunft', 'Bleibt über Nacht', ['orte' => [['name' => 'Gasthof zum Muster', 'text' => 'Zehn Minuten zu Fuß. Stichwort „Lena und Jonas“.', 'link' => ''], ['name' => 'Zelten am Obstgarten', 'text' => 'Kostenlos, Duschen im Haupthaus.', 'link' => '']]]],
            ['dresscode', 'Was ziehen wir an?', ['text' => 'Sommerlich und bequem. Der Hof ist gekiest, Pfennigabsätze haben es dort schwer.', 'farben' => [['farbe' => '#C46A3F'], ['farbe' => '#E3B98A'], ['farbe' => '#7C8B62'], ['farbe' => '#F1E2CB']]]],
            ['rueckmeldung', 'Seid ihr dabei?', ['text' => 'Zum Ausprobieren: Mit dem Code DEMO1234 könnt ihr hier für Familie Berger antworten.', 'frist' => $tag->copy()->subWeeks(8)->format('Y-m-d')]],
            ['mitmachen', 'Fotografiert mit', ['text' => 'Zieht eine Aufgabe, nehmt ein Bild auf und sammelt Punkte für euren Tisch.']],
            ['galerie', 'Vorfreude', ['bilder' => [$this->m['strauss'], $this->m['lichter'], $this->m['blumen']], 'gast' => true]],
            ['gaestebuch', 'Gästebuch', ['text' => 'Schreibt uns, was ihr uns wünscht.']],
            ['faq', 'Gut zu wissen', ['fragen' => [['frage' => 'Dürfen Kinder mitkommen?', 'antwort' => 'Unbedingt. Es gibt eine Spielecke, und ab 20 Uhr passt jemand im Haupthaus auf.'], ['frage' => 'Darf während der Trauung fotografiert werden?', 'antwort' => 'Bitte lasst die Handys bis nach dem Kuss in der Tasche. Danach freuen wir uns über jedes Bild.'], ['frage' => 'Wer hilft bei Überraschungen?', 'antwort' => 'Miriam und Tom kennen den Zeitplan und verraten uns nichts.']]]],
        ]);
        $teil = [$p->eventParts()->create(['name' => 'Trauung', 'starts_at' => $tag]), $p->eventParts()->create(['name' => 'Abendessen', 'starts_at' => $tag->copy()->setTime(18, 30), 'asks_meal' => true, 'meals' => ['Fisch', 'Vegetarisch', 'Kindermenü']])];
        foreach ([['Familie Berger', 'DEMO1234', ['Anna Berger', 'Paul Berger', 'Mia Berger']], ['Miriam & Tom', 'DEMO5678', ['Miriam Falk', 'Tom Riedel']], ['Oma Hilde', 'DEMO9012', ['Hildegard Brandt']], ['Familie Yılmaz', 'DEMO3344', ['Ayşe Yılmaz', 'Deniz Yılmaz', 'Can Yılmaz']], ['Ben & Sophie', 'DEMO4455', ['Ben Krüger', 'Sophie Lang']], ['Tante Renate', 'DEMO5566', ['Renate Vogt', 'Klaus Vogt']], ['Die Handballer', 'DEMO6677', ['Nico Brehm', 'Jan Peters', 'Lukas Wolf']], ['Nachbarn', 'DEMO7788', ['Elke Sander', 'Uwe Sander']]] as $i => [$n, $code, $leute]) {
            $h = $p->households()->create(['name' => $n, 'code_hash' => hash('sha256', $code), 'code_enc' => $code, 'max_guests' => count($leute)]);
            foreach ($leute as $l) {
                $a = $h->attendees()->create(['project_id' => $p->id, 'name' => $l]);
                if ($i) {
                    $a->rsvps()->create(['event_part_id' => $teil[0]->id, 'attending' => true]);
                    $a->rsvps()->create(['event_part_id' => $teil[1]->id, 'attending' => true, 'meal' => $a->id % 3 ? 'Vegetarisch' : 'Fisch']);
                    $h->update(['responded_at' => now()->subDays(3)]);
                }
            }
        }
        foreach (['Ahorn', 'Birke', 'Eiche'] as $i => $n) {
            $t = $p->tables()->create(['name' => $n, 'seats' => 8, 'position' => $i]);
            $p->teams()->create(['name' => "Team $n", 'table_id' => $t->id]);
            $p->attendees()->whereNull('table_id')->whereHas('rsvps')->orderBy('id')->take([5, 4, 3][$i])->get()->each->update(['table_id' => $t->id]);
            Qr::create($p, 'play', $t);
        }
        $p->putSettings(['game' => ['mode' => 'teams', 'team_by' => 'eigen', 'jokers' => 3]]);
        $this->spiel($p, [['Miriam', 0], ['Tom', 1], ['Oma Hilde', 1], ['Ben', 2]]);
        $this->abend($p);
        foreach ([['Miriam', 'Auf den kaputten Regenschirm. Ohne ihn stünden wir heute nicht hier.'], ['Oma Hilde', 'Werdet miteinander alt und bleibt dabei albern.']] as [$n, $t]) {
            $p->entries()->create(['kind' => 'guestbook', 'name' => $n, 'text' => $t, 'moderation' => 'approved']);
        }
        $p->entries()->create(['kind' => 'guestbook', 'name' => 'Nico', 'text' => 'Wir üben den Handstand noch. Bis Juli steht er.']);
        $p->entries()->create(['kind' => 'guestbook', 'name' => 'Tante Renate', 'text' => 'Ich bringe den Käsekuchen mit, ob ihr wollt oder nicht.']);
        foreach ([['quiz', 'Wer von beiden hat zuerst „Ich liebe dich“ gesagt?', ['Lena', 'Jonas', 'Beide gleichzeitig', 'Der Kater'], 1], ['poll', 'Welches Lied darf nicht fehlen?', ['Etwas zum Mitsingen', 'Etwas zum Schmusen', 'Etwas aus den Neunzigern'], null], ['award', 'Welches Bild soll einen Rahmen bekommen?', [], null]] as $i => [$k, $q, $o, $r]) {
            $p->questions()->create(['kind' => $k, 'text' => $q, 'options' => $o, 'correct' => $r, 'state' => 'open', 'position' => $i]);
        }
        foreach (['Ein Lied zum Mitsingen', 'Langsamer Walzer', 'Etwas aus dem Jahr, in dem wir uns kennenlernten'] as $s) {
            $p->songs()->create(['title' => $s, 'key' => Str::slug($s)]);
        }
    }

    private function spiel(Project $p, array $gaeste): void
    {
        $lib = Challenge::whereNull('project_id')->orderBy('position')->get()->groupBy('category')->flatMap->take(5);
        Game::adopt($p, $lib->pluck('id'));
        $p->load('entitlements');
        $teams = $p->teams()->orderBy('id')->get();
        $foto = $p->challenges()->where('medium', 'foto')->where('secret', false)->get()->values();
        foreach ($gaeste as $i => [$alias, $t]) {
            $g = Access::createGuest($p, $alias, $teams[$t]->id ?? null);
            foreach ([0, 1] as $n) {
                $c = $foto[$i * 2 + $n];
                $motiv = ($p->occasion === 'hochzeit' ? ['strauss', 'fest', 'lichter', 'garten', 'blumen', 'huegel', 'abendsonne', 'fest'] : ['tanz', 'fest', 'tafel', 'garten', 'blueten', 'huegel', 'tanz', 'fest'])[$i * 2 + $n];
                if ($i > 1 && $n) {
                    continue;
                }
                $this->bild($p, $motiv, 'Beispielbild einer Einsendung', $g->id);
                $a = $g->assignments()->create(['challenge_id' => $c->id]);
                $s = Game::submit($p, $g, $a, "demo-$i-$n", $p->media()->where('public_id', $this->m[$motiv])->first(), null);
                Game::moderate($s, 'approved');
            }
        }
    }

    /** Der Abend aus vielen Handys: 58 Ausschnitte eigener Motive mit Uhrzeit, verteilt auf die Gäste. */
    private function abend(Project $p): void
    {
        $gaeste = $p->guests()->orderBy('id')->get();
        $tische = $p->teams()->orderBy('id')->pluck('id');
        foreach (['Tante Renate', 'Nico', 'Sophie', 'Ayşe', 'Elke', 'Uwe', 'Jan', 'Deniz', 'Mia', 'Paul'] as $i => $n) {
            $gaeste->push(Access::createGuest($p, $n, $tische[$i % $tische->count()]));
        }
        $tag = now()->subDay()->startOfDay();
        $bilder = glob(database_path('seeders/gaestebilder/*.jpg'));
        foreach (app()->runningUnitTests() ? array_slice($bilder, 0, 8) : $bilder as $f) {
            [$zeit, $nr] = explode('_', basename($f, '.jpg'));
            $nr = (int) $nr;
            [$h, $m] = array_map('intval', explode('-', $zeit));
            // Je Augenblick lauter verschiedene Gäste
            $g = $gaeste[($h + $nr * 3) % $gaeste->count()];
            $x = MediaPipeline::intake($f, $p, basename($f), 'guest', $g->id, true)->refresh();
            $x->update(['is_stock' => true, 'alt' => 'Beispielbild eines Gastes', 'moderation' => 'approved', 'captured_at' => $tag->copy()->addDays($h < 6 ? 1 : 0)->setTime($h, $m + intdiv($nr, 3), ($nr * 17) % 60)]);
        }
        // Auch die Bilder aus den Aufgaben gehören in den Abend
        foreach ($p->media()->whereNotNull('guest_id')->whereNull('captured_at')->orderBy('id')->get() as $i => $x) {
            $x->update(['captured_at' => $tag->copy()->setTime([15, 16, 17, 18, 19, 20, 20][$i % 7], [9, 36, 51, 42, 55, 38, 39][$i % 7])]);
        }
        $p->putSettings(['mosaik' => ['raster' => 'klein'], 'licht' => ['farben' => '#FF7A4D,#FFC46B,#FF8FA3']]);
    }

    /** @param list<array{0:string,1:string,2:string,3:?string,4:?string,5:string}> $dinge Titel, Ort, Motiv, Ton, Abschrift, Geschichte */
    private function dinge(Project $p, array $dinge): void
    {
        foreach ($dinge as $i => [$titel, $ort, $motiv, $ton, $abschrift, $text]) {
            $a = null;
            if ($ton) {
                $a = MediaPipeline::intake(public_path("ton/$ton.m4a"), $p, "$ton.m4a", 'thing', null, true)->refresh();
                $a->update(['is_stock' => true]);
            }
            $d = $p->things()->create(['public_id' => Str::lower(Str::random(26)), 'title' => $titel, 'place' => $ort, 'story' => $text, 'transcript' => $abschrift, 'position' => $i, 'audio_id' => $a?->id,
                'media_id' => $p->media()->where('public_id', $this->m[$motiv])->value('id')]);
            Qr::create($p, 'thing', null, $titel, $d);
        }
    }

    private function partyspiel(): void
    {
        $p = $this->project('demo-partyspiel', 'eventvault', 'game', 'geburtstag', 'disco', 'Tilda wird 40', 'partyspiel', 'lena');
        $this->bild($p, 'tanz', 'Illustration einer Tanzfläche mit Lichtern');
        foreach (range(1, 5) as $n) {
            $t = $p->tables()->create(['name' => "Tisch $n", 'seats' => 8, 'position' => $n]);
            $p->teams()->create(['name' => "Tisch $n", 'table_id' => $t->id]);
            Qr::create($p, 'play', $t);
        }
        $p->putSettings(['game' => ['mode' => 'teams', 'team_by' => 'tisch', 'jokers' => 3]]);
        $this->publish($p, ['unterzeile' => 'Fotospiel für einen Abend ohne Aufsicht', 'datum' => 'Heute', 'ort' => 'Alte Druckerei', 'bild' => $this->m['tanz']], [
            ['mitmachen', 'Los geht’s', ['text' => 'Name wählen, Aufgabe ziehen, Bild aufnehmen. Punkte gibt es nach der Freigabe.']],
            ['galerie', 'Was bisher geschah', ['gast' => true]],
        ]);
        $this->spiel($p->fresh(), [['Ayşe', 0], ['Maximilian', 1], ['Jo', 3], ['Frau Dr. Wiegand', 3]]);
    }

    private function gedenkseite(): void
    {
        $p = $this->project('demo-gedenkseite', 'evermemory', 'site', 'mensch', 'leinen', 'Margarete Sommer', 'em-premium', 'familie');
        $this->bild($p, 'fenster', 'Illustration eines Fensterplatzes mit Sessel und Morgenlicht');
        $this->bild($p, 'album', 'Illustration eines aufgeschlagenen Fotoalbums');
        $this->bild($p, 'blueten', 'Illustration mit Zweigen und Blüten');
        $this->bild($p, 'horizont', 'Illustration eines weiten Horizonts über dem Wasser');
        $this->bild($p, 'rezeptbuch', 'Illustration eines alten Rezeptbuchs mit Kochlöffel, Eiern und Zimtstangen');
        $this->publish($p, ['unterzeile' => 'Sie hatte immer ein Bonbon in der Manteltasche', 'datum' => '1938 – 2024', 'ort' => '', 'bild' => $this->m['fenster']], [
            ['leben', 'Ein Leben am Fensterplatz', ['text' => "Margarete wuchs als jüngstes von vier Geschwistern über einer Bäckerei auf. Den Geruch von warmem Brot nannte sie später den einzigen Wecker, den sie je gebraucht habe.\n\nMit neunzehn begann sie in der Stadtbücherei und blieb dort vierzig Jahre. Wer als Kind nicht wusste, was er lesen sollte, bekam von ihr drei Bücher und die Erlaubnis, zwei davon furchtbar zu finden.\n\nIhren Mann Karl lernte sie beim Zurückbringen eines überfälligen Romans kennen. Die Gebühr hat er nie bezahlt, sie erwähnte es bis zuletzt.\n\nIm Alter saß sie am liebsten am Fenster zum Hof. Von dort kannte sie jede Katze, jedes Kind und jeden Umzugswagen.", 'bild' => $this->m['album']]],
            ['zeitleiste', 'Stationen', ['stationen' => [['jahr' => '1938', 'titel' => 'Geboren', 'text' => 'Als jüngstes von vier Geschwistern.', 'bild' => null], ['jahr' => '1957', 'titel' => 'Stadtbücherei', 'text' => 'Der erste Arbeitstag. Sie sortierte das falsche Regal und behielt die Ordnung bei.', 'bild' => null], ['jahr' => '1961', 'titel' => 'Hochzeit mit Karl', 'text' => 'Mit Kartoffelsalat für sechzig Leute, alles selbst gemacht.', 'bild' => null], ['jahr' => '1997', 'titel' => 'Ruhestand', 'text' => 'Von da an las sie dienstags im Kindergarten vor.', 'bild' => null], ['jahr' => '2024', 'titel' => 'Abschied', 'text' => 'Zu Hause, am Fenster, im Kreis der Familie.', 'bild' => $this->m['horizont']]]]],
            ['zitat', '', ['text' => 'Man muss nicht alles aufheben. Aber das Richtige.', 'quelle' => 'Margarete']],
            ['galerie', 'Bilder', ['bilder' => [$this->m['album'], $this->m['blueten'], $this->m['horizont']], 'gast' => false]],
            ['dinge', 'Dinge, die von ihr erzählen', ['text' => 'An diesen Dingen klebt ein kleiner Code. Wer ihn mit dem Handy ansieht, landet hier.']],
            ['stammbaum', 'Familie', ['personen' => [['name' => 'Wilhelm und Erna', 'beziehung' => 'Eltern', 'generation' => '2'], ['name' => 'Karl', 'beziehung' => 'Ehemann', 'generation' => '3'], ['name' => 'Ruth', 'beziehung' => 'Schwester', 'generation' => '3'], ['name' => 'Johanna', 'beziehung' => 'Tochter', 'generation' => '4'], ['name' => 'Emil und Clara', 'beziehung' => 'Enkel', 'generation' => '5']]]],
            ['familie', 'Von uns erzählt', ['text' => '']],
            ['kondolenz', 'Kondolenzbuch', ['text' => 'Hier ist Platz für eine Erinnerung oder einen Gruß. Wir lesen alles, bevor es erscheint.']],
            ['kerzen', 'Eine Kerze anzünden', ['text' => '']],
        ]);
        $hinweis = 'Dies ist ein Beispielton, am Computer erzeugt. Auf einer echten Gedenkseite hören Sie hier zum Beispiel eine alte Sprachnachricht. ';
        $this->dinge($p, [
            ['Das Rezeptbuch', 'Küche, oberste Schublade', 'rezeptbuch', 'spieluhr', $hinweis.'Zu hören ist eine Spieluhr mit dem Wiegenlied von Johannes Brahms.', "Der Käsekuchen steht auf Seite 34, und die Seite klebt. Wer ihn nachbacken will, muss wissen, dass sie beim Zucker geschummelt hat. Aufgeschrieben sind 200 Gramm, genommen hat sie nach Gefühl.\n\nBeim Backen lief immer die Spieluhr auf dem Küchenschrank. War die Melodie zweimal durch, war der Teig fertig."],
            ['Der Platz am Fenster', 'Wohnzimmer', 'fenster', 'regen', $hinweis.'Zu hören ist Regen an einer Fensterscheibe.', 'Hier hat sie gelesen, jeden Tag, auch wenn Besuch da war. Bei Regen am liebsten. „Dann stört einen niemand mit schönem Wetter“, sagte sie.'],
            ['Das grüne Fotoalbum', 'Bücherregal, ganz unten', 'album', null, null, 'Unter jedem Bild steht ein Datum, nur unter einem nicht: das Paar am See. Sie hat nie verraten, wer die beiden sind. Clara glaubt, sie weiß es.'],
        ]);
        foreach ([['family', 'Johanna', 'Wenn ich krank war, las sie mir das Ende zuerst vor, damit ich mich nicht sorgen musste.'], ['condolence', 'Familie Kern, Hinterhaus', 'Sie hat unserem Sohn das Lesen beigebracht, zwischen Mülltonnen und Fahrrädern. Danke dafür.'], ['condolence', 'Eine frühere Kollegin', 'Ihr Regal steht noch genau so.'], ['candle', 'Clara', null], ['candle', 'Emil', null], ['candle', 'R. K.', null]] as [$k, $n, $t]) {
            $p->entries()->create(['kind' => $k, 'name' => $n, 'text' => $t, 'moderation' => 'approved']);
        }
    }

    private function farben(Project $p, string $papier, string $tinte, string $akzent): void
    {
        $d = $p->content;
        $d['theme'] = ['papier' => $papier, 'tinte' => $tinte, 'akzent' => $akzent] + $d['theme'];
        $p->update(['content' => $d]);
    }

    private function programm(string $tag, array $punkte): array
    {
        return ['tage' => array_map(fn ($r) => ['tag' => $tag, 'zeit' => $r[0], 'titel' => $r[1], 'ort' => $r[2]], $punkte)];
    }

    private function gartenhochzeit(): void
    {
        $p = $this->project('demo-gartenhochzeit', 'eventvault', 'site', 'hochzeit', 'klassik', 'Mira & Ole', 'ev-deluxe', 'lena');
        $tag = now()->addMonths(9)->startOfMonth()->next('Friday')->setTime(15, 0);
        $p->update(['event_date' => $tag]);
        $this->bild($p, 'lichter', 'Lichterkette vor einem alten Haus mit rosa Blüten');
        $this->bild($p, 'strauss', 'Blumenstrauß in Koralle, Pfirsich und Rosé');
        $this->bild($p, 'blumen', 'Rosa Blüten im Abendlicht');
        $this->bild($p, 'abendsonne', 'Alter Baum im Gegenlicht der Abendsonne');
        $this->publish($p, ['unterzeile' => 'Kommt, wir feiern im Garten', 'datum' => $tag->translatedFormat('j. F Y'), 'ort' => 'Alte Mühle, Musterbach', 'bild' => $this->m['strauss']], [
            ['text', 'Aus einer Zugfahrt wurde ein Leben', ['text' => "Der Zug nach Leipzig hatte zwei Stunden Verspätung und nur noch zwei freie Plätze. Als wir ankamen, wussten wir vom anderen schon den zweiten Vornamen, das schlimmste Zeugnis und das Lieblingseis.\n\nJetzt wollen wir mit euch feiern, wo es nach Heu riecht und niemand auf die Uhr sieht.", 'bild' => $this->m['lichter']]],
            ['ablauf', 'So läuft der Tag', $this->programm('Freitag', [['15:00', 'Trauung am Mühlbach', 'Wiese'], ['16:00', 'Kuchen und Kaffee', 'Garten'], ['19:00', 'Essen an der langen Tafel', 'Innenhof'], ['22:00', 'Tanz unter der Lichterkette', 'Innenhof']])],
            ['galerie', 'Ein paar Bilder vorab', ['bilder' => [$this->m['blumen'], $this->m['abendsonne'], $this->m['strauss']], 'gast' => false]],
            ['anreise', 'Der Weg zur Mühle', ['adresse' => "Alte Mühle\nMühlweg 3\nMusterbach", 'karte' => '', 'hinweis' => 'Vom Bahnhof holen wir euch ab. Schreibt uns einfach eure Ankunftszeit.']],
            ['wunschliste', 'Wünsche', ['text' => 'Eure Zeit ist das größte Geschenk. Wer trotzdem etwas mitbringen möchte, findet hier Ideen.', 'wuensche' => [['titel' => 'Ein Obstbaum für unseren Garten', 'link' => ''], ['titel' => 'Euer Lieblingsrezept, von Hand geschrieben', 'link' => '']]]],
            ['faq', 'Gut zu wissen', ['fragen' => [['frage' => 'Und wenn es regnet?', 'antwort' => 'Dann ziehen wir in die Scheune. Dort ist genug Platz für alle und einen Kamin gibt es auch.'], ['frage' => 'Welche Schuhe sind klug?', 'antwort' => 'Flache. Der Innenhof hat altes Pflaster.']]]],
        ]);
    }

    private function kindergeburtstag(): void
    {
        $p = $this->project('demo-kindergeburtstag', 'eventvault', 'site', 'geburtstag', 'gartenfest', 'Emil wird 8', 'ev-premium', 'lena');
        $tag = now()->addMonths(5)->startOfMonth()->next('Saturday')->setTime(14, 0);
        $p->update(['event_date' => $tag]);
        $this->farben($p, '#FFF6DC', '#23364D', '#B4442A');
        $p->refresh();
        $this->bild($p, 'garten', 'Illustration eines Gartens mit Lichterkette und Tischen');
        $this->bild($p, 'huegel', 'Illustration einer Hügellandschaft');
        $this->publish($p, ['unterzeile' => 'Große Schatzsuche mit Lagerfeuer', 'datum' => $tag->translatedFormat('j. F Y'), 'ort' => 'Bei uns im Garten', 'bild' => $this->m['garten']], [
            ['text', 'Achtung, Schatzsucher!', ['text' => 'Käpt’n Emil hat eine Karte gefunden. Allein traut er sich nicht los, deshalb braucht er dich. Bring festes Schuhwerk und eine Taschenlampe mit. Den Rest verraten wir noch nicht.', 'bild' => $this->m['huegel']]],
            ['countdown', 'Bis zur Schatzsuche sind es noch', ['datum' => $tag->format('Y-m-d\TH:i')]],
            ['ablauf', 'Was passiert wann?', $this->programm('Samstag', [['14:00', 'Ankommen und Kuchen', 'Terrasse'], ['15:00', 'Schatzsuche', 'Garten und Wäldchen'], ['17:00', 'Stockbrot am Feuer', 'Feuerschale'], ['18:30', 'Abholen', 'Gartentor']])],
            ['faq', 'Für die Eltern', ['fragen' => [['frage' => 'Was braucht mein Kind?', 'antwort' => 'Kleidung, die schmutzig werden darf, und eine Taschenlampe mit Namen.'], ['frage' => 'Unverträglichkeiten?', 'antwort' => 'Schreibt sie uns bitte vorher. Es gibt auch Kuchen ohne Nüsse.'], ['frage' => 'Werden Fotos gemacht?', 'antwort' => 'Ja, aber nur die eingeladenen Familien sehen sie. Wenn ihr das nicht möchtet, sagt kurz Bescheid.']]]],
        ]);
    }

    private function firmenfest(): void
    {
        $p = $this->project('demo-firmenfest', 'eventvault', 'site', 'firmenfest', 'minimal', 'Sommerfest 2027', 'ev-deluxe', 'lena');
        $tag = now()->addMonths(6)->startOfMonth()->next('Thursday')->setTime(16, 0);
        $p->update(['event_date' => $tag]);
        $this->farben($p, '#FFFFFF', '#14213D', '#1F5FA8');
        $p->refresh();
        $this->bild($p, 'fest', 'Illustration mit anstoßenden Gläsern vor warmen Lichtern');
        $this->bild($p, 'tafel', 'Illustration einer gedeckten Tafel');
        $this->publish($p, ['unterzeile' => 'Musterwerk lädt alle Teams ein', 'datum' => $tag->translatedFormat('j. F Y'), 'ort' => 'Hof 4, Musterstadt', 'bild' => $this->m['fest']], [
            ['text', 'Ein Nachmittag ohne Tagesordnung', ['text' => "Kein Vortrag, keine Folien. Wir möchten Danke sagen und Zeit haben für Gespräche, zu denen im Alltag niemand kommt.\n\nBegleitpersonen und Kinder sind willkommen.", 'bild' => $this->m['tafel']]],
            ['ablauf', 'Programm', $this->programm('Donnerstag', [['16:00', 'Ankommen', 'Hof'], ['16:30', 'Zwei Sätze zur Begrüßung', 'Hof'], ['17:00', 'Fotospiel in gemischten Teams', 'Überall'], ['18:30', 'Grill und vegetarisches Buffet', 'Halle'], ['20:00', 'Siegerehrung und Musik', 'Hof']])],
            ['mitmachen', 'Fotospiel: Teams gegen Teams', ['text' => 'Die Teams werden ausgelost, damit sich auch Einkauf und Entwicklung kennenlernen. Mitmachen ist freiwillig.']],
            ['anreise', 'Anreise', ['adresse' => "Hof 4\nWerkstraße 12\nMusterstadt", 'karte' => '', 'hinweis' => 'Das Parkhaus bleibt bis Mitternacht offen. Die letzte Bahn fährt um 23:40 Uhr.']],
            ['faq', 'Fragen', ['fragen' => [['frage' => 'Gibt es alkoholfreie Getränke?', 'antwort' => 'Reichlich. Die Bar mixt den ganzen Abend auch ohne Alkohol.'], ['frage' => 'Wer sieht die Fotos?', 'antwort' => 'Nur wer den Link hat. Jedes Bild wird vorher freigegeben, und nach zwölf Wochen wird die Seite geschlossen.']]]],
        ]);
    }

    private function grossvater(): void
    {
        $p = $this->project('demo-lebensweg', 'evermemory', 'site', 'mensch', 'zeitstrahl', 'Heinrich Muster', 'em-premium', 'familie');
        $this->bild($p, 'abendsonne', 'Alter Baum im Gegenlicht der Abendsonne');
        $this->bild($p, 'album', 'Illustration eines aufgeschlagenen Fotoalbums');
        $this->bild($p, 'blumen', 'Rosa Blüten im Abendlicht');
        $this->bild($p, 'flamme', 'Brennende Kerze in einem Glas');
        $this->bild($p, 'hobelbank', 'Illustration einer Hobelbank mit altem Holzhobel und Spänen');
        $this->publish($p, ['unterzeile' => 'Tischler, Sonntagsbäcker, Opa', 'datum' => '1936 – 2024', 'ort' => '', 'bild' => $this->m['abendsonne']], [
            ['leben', 'Was er hinterlässt', ['text' => "In fast jedem Haus der Straße steht etwas von ihm: ein Regal, eine Wiege, eine Tür, die endlich nicht mehr klemmt. Rechnungen schrieb er ungern, Skizzen auf Brottüten dafür umso lieber.\n\nSonntags roch die Werkstatt nach Hefe statt nach Leim. Dann gab es Kuchen, und wer vorbeikam, blieb.", 'bild' => $this->m['album']]],
            ['zeitleiste', 'Sein Weg', ['stationen' => [['jahr' => '1936', 'titel' => 'Geboren in Musterdorf', 'text' => 'Als zweiter Sohn eines Stellmachers.', 'bild' => null], ['jahr' => '1951', 'titel' => 'Lehre', 'text' => 'Das Gesellenstück, ein Nähtisch, steht heute bei seiner Enkelin.', 'bild' => null], ['jahr' => '1960', 'titel' => 'Hochzeit mit Lotte', 'text' => 'Den Schrank für die gemeinsame Wohnung baute er in der Nacht davor fertig.', 'bild' => $this->m['blumen']], ['jahr' => '1968', 'titel' => 'Die eigene Werkstatt', 'text' => 'Zwei Hobelbänke, ein Radio und ein Hund.', 'bild' => null], ['jahr' => '2001', 'titel' => 'Ruhestand, angeblich', 'text' => 'Er reparierte weiter, nur ohne Rechnung.', 'bild' => null], ['jahr' => '2024', 'titel' => 'Abschied', 'text' => 'Wir haben ihm eine Brottüte mitgegeben und einen Bleistift.', 'bild' => $this->m['flamme']]]]],
            ['zitat', '', ['text' => 'Holz verzeiht viel, wenn man ihm Zeit lässt.', 'quelle' => 'Heinrich']],
            ['dinge', 'Dinge, die von ihm erzählen', ['text' => 'In der Werkstatt kleben jetzt kleine Codes. Wer einen scannt, hört und liest, was es mit dem Stück auf sich hat.']],
            ['kondolenz', 'Kondolenzbuch', ['text' => 'Welches Möbelstück von ihm steht bei Ihnen? Wir freuen uns über jede Geschichte.']],
            ['kerzen', 'Eine Kerze anzünden', ['text' => '']],
        ]);
        $this->dinge($p, [
            ['Opas Hobelbank', 'Werkstatt, am Fenster', 'hobelbank', 'hobelbank', 'Dies ist ein Beispielton, am Computer erzeugt. Auf einer echten Gedenkseite hören Sie hier zum Beispiel Heinrichs Stimme. Zu hören ist ein Hobel, der über Holz gezogen wird.', "Die Kerbe vorn links stammt von Paul. Er war fünf und wollte helfen. Heinrich hat nicht geschimpft, sondern das Datum danebengeschrieben: 14. März 1994. Man kann es noch lesen, wenn man mit dem Finger darüberfährt.\n\nDer Hobel ist älter als die Bank. Er hat ihn 1958 von seinem Meister bekommen, mit einem einzigen Satz dazu: „Mach was draus.“"],
            ['Die Skizzen auf den Brottüten', 'Schublade unter der Bank', 'album', null, null, 'Lotte hat sie alle aufgehoben, 212 Stück. Auf der ersten ist die Wiege für Karin, auf der letzten ein Vogelhaus. Das Vogelhaus hängt inzwischen.'],
        ]);
        foreach ([['condolence', 'Familie Ahrens', 'Unsere Haustür schließt seit 1987 leise. Wir denken jedes Mal an ihn.'], ['condolence', 'Karin', 'Der Nähtisch hat inzwischen das vierte Kind groß werden sehen.'], ['candle', 'Lotte', null], ['candle', 'Paul', null]] as [$k, $n, $t]) {
            $p->entries()->create(['kind' => $k, 'name' => $n, 'text' => $t, 'moderation' => 'approved']);
        }
    }

    private function haustier(): void
    {
        $p = $this->project('demo-haustier', 'evermemory', 'site', 'tier', 'horizont', 'Balu', 'em-plus', 'familie');
        $this->bild($p, 'horizont', 'Illustration eines weiten Horizonts mit Wald');
        $this->bild($p, 'huegel', 'Illustration einer Hügellandschaft im Abendlicht');
        $this->bild($p, 'abendsonne', 'Alter Baum im Gegenlicht der Abendsonne');
        $this->publish($p, ['unterzeile' => 'Der beste Hund, der je einen Schuh gestohlen hat', 'datum' => '2011 – 2025', 'ort' => '', 'bild' => $this->m['horizont']], [
            ['leben', 'Vierzehn Jahre an unserer Seite', ['text' => "Balu kam mit neun Wochen und einem viel zu großen Halsband. Am ersten Abend schlief er im linken Gummistiefel ein. Den Stiefel haben wir noch.\n\nEr mochte Regen, Kinderwagen und den Briefträger. Er mochte keine Luftballons und kein Badewasser.", 'bild' => $this->m['huegel']]],
            ['galerie', 'Lieblingsorte', ['bilder' => [$this->m['abendsonne'], $this->m['horizont'], $this->m['huegel']], 'gast' => false]],
            ['zitat', '', ['text' => 'Er hat nie gefragt, wann wir wiederkommen. Er hat einfach gewartet.', 'quelle' => 'Jule, 11 Jahre']],
            ['kerzen', 'Eine Kerze für Balu', ['text' => '']],
        ]);
        $p->entries()->create(['kind' => 'candle', 'name' => 'Jule', 'moderation' => 'approved']);
    }
}

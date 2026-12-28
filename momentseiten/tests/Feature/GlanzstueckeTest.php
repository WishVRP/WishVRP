<?php

namespace Tests\Feature;

use App\Models\Export;
use App\Models\Project;
use App\Models\Thing;
use App\Services\Licht;
use App\Services\MediaPipeline;
use App\Services\Mosaik;
use App\Services\Qr;
use App\Services\Zeitreise;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/** Mosaik, Lichtermeer, Zeitreise und Dinge, die erzählen. */
class GlanzstueckeTest extends TestCase
{
    private function feier(string $paket = 'ev-deluxe'): Project { return $this->project($this->user(), $paket, 'eventvault', true); }

    private function bild(Project $p, bool $frei = true, bool $ja = true, ?string $zeit = null)
    {
        $m = $this->media($p, $this->guest($p, 'Gast '.fake()->unique()->numberBetween(1, 9999)), $ja);
        $m->forceFill(['moderation' => $frei ? 'approved' : 'pending', 'captured_at' => $zeit])->save();

        return $m;
    }

    private function daten(Project $p): array { return $this->getJson("/s/$p->slug/mosaik.json")->assertOk()->json(); }

    public function test_mosaik_zeigt_nur_freigegebene_bilder_und_plaetze_bleiben(): void
    {
        $p = $this->feier();
        $a = $this->bild($p);
        $b = $this->bild($p);
        $this->bild($p, false);          // ungeprüft
        $this->bild($p, true, false);    // ohne Einwilligung
        $eins = collect($this->daten($p)['teile'])->pluck('platz', 'id');
        $this->assertEqualsCanonicalizing([$a->public_id, $b->public_id], $eins->keys()->all());
        $c = $this->bild($p);
        $zwei = collect($this->daten($p)['teile'])->pluck('platz', 'id');
        $this->assertCount(3, $zwei->unique());
        $this->assertSame($eins[$a->public_id], $zwei[$a->public_id]);
        // Zurückgezogen: sofort weg
        $a->forceFill(['public_consent' => false])->save();
        $this->assertEqualsCanonicalizing([$b->public_id, $c->public_id], collect($this->daten($p)['teile'])->pluck('id')->all());
    }

    public function test_mosaik_teilt_plaetze_wenn_mehr_bilder_als_teile_da_sind(): void
    {
        $p = $this->feier();
        $m = $this->bild($p);
        [$s, $z] = Mosaik::raster($p, null);
        $m->forceFill(['mosaic_slot' => 0])->save();
        $zeile = collect($m->fresh()->getAttributes())->except('id')->all();
        DB::table('media')->insert(collect(range(1, $s * $z + 5))->map(fn ($i) => ['public_id' => "m$i", 'mosaic_slot' => $i < $s * $z ? $i : null] + $zeile)->all());
        $plaetze = Mosaik::belegen($p, null)['bilder']->pluck('mosaic_slot');
        $this->assertCount($s * $z + 6, $plaetze);
        $this->assertCount(0, $plaetze->duplicates());
        $this->assertTrue($this->daten($p)['fertig']);
    }

    public function test_letzter_stein_und_poster(): void
    {
        $p = $this->feier();
        $ziel = $this->media($p);
        $this->bild($p);
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/live/mosaik", ['bild' => $ziel->public_id, 'raster' => 'klein', 'ende' => now()->addHour()->format('Y-m-d\TH:i')])->assertSessionHasNoErrors();
        $this->assertFalse($this->daten($p)['fertig']);
        $this->travel(2)->hours();
        $this->assertTrue($this->daten($p)['fertig']);
        $datei = tempnam(sys_get_temp_dir(), 'poster');
        Mosaik::poster($p->fresh(), $datei);
        [$b, $h, $t] = getimagesize($datei);
        $this->assertSame(IMAGETYPE_JPEG, $t);
        $this->assertGreaterThan(5500, max($b, $h));
        unlink($datei);
        // Über die Verwaltung bestellt und als Datei abholbar
        $this->post("/projekt/$p->public_id/live/mosaik/poster")->assertSessionHas('ok');
        $e = Export::where('kind', 'mosaik')->firstOrFail();
        $this->assertSame('ready', $e->status);
        $this->actingAs($this->user())->post("/projekt/$p->public_id/live/mosaik/poster")->assertNotFound();
    }

    public function test_fremdes_bild_laesst_sich_nicht_als_ziel_setzen(): void
    {
        $p = $this->feier();
        $fremd = $this->media($this->feier());
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/live/mosaik", ['bild' => $fremd->public_id, 'raster' => 'klein'])->assertNotFound();
    }

    public function test_licht_startet_fuer_alle_gleich_und_nur_durch_berechtigte(): void
    {
        $p = $this->feier();
        $u = "/projekt/$p->public_id/live/licht";
        $this->post($u, ['aktion' => 'start', 'programm' => 'welle', 'minuten' => 2])->assertRedirect();
        $this->actingAs($this->user())->postJson($u, ['aktion' => 'start', 'programm' => 'welle', 'minuten' => 2])->assertNotFound();
        $this->getJson("/s/$p->slug/licht.json")->assertJson(['an' => false, 'dabei' => 0]);
        $this->getJson("/s/$p->slug/licht.json?da=1")->assertJson(['dabei' => 1]);
        $this->assertDatabaseMissing('light_guests', ['key' => session()->getId()]);
        $r = $this->actingAs($p->owner)->postJson($u, ['aktion' => 'start', 'programm' => 'sterne', 'minuten' => 2])->assertOk()->assertJson(['an' => true, 'programm' => 'sterne']);
        $this->assertEqualsWithDelta(Licht::VORLAUF * 1000, $r['start'] - $r['jetzt'], 1500);
        $this->assertSame($r['start'], $this->getJson("/s/$p->slug/licht.json")->json('start'));
        $this->postJson($u, ['aktion' => 'start', 'programm' => 'strobo', 'minuten' => 2])->assertUnprocessable();
        $this->postJson($u, ['aktion' => 'stopp'])->assertJson(['an' => false]);
        $this->post("/projekt/$p->public_id/live/licht/farben", ['farbe' => ['#112233', 'url(x)']])->assertSessionHasErrors();
        $this->post("/projekt/$p->public_id/live/licht/farben", ['farbe' => ['#112233']])->assertSessionHasNoErrors();
        $this->assertSame(['#112233'], $this->getJson("/s/$p->slug/licht.json")->json('farben'));
    }

    public function test_ohne_passendes_paket_gibt_es_die_ansichten_nicht(): void
    {
        $p = $this->feier('ev-basic');
        foreach (['mosaik', 'licht', 'zeitreise', 'mosaik.json', 'licht.json'] as $x) {
            $this->get("/s/$p->slug/$x")->assertNotFound();
        }
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/live/licht", ['aktion' => 'start', 'programm' => 'welle', 'minuten' => 2]);
        $this->assertFalse(Licht::stand($p->fresh())['an']);
    }

    public function test_zeitreise_fasst_denselben_augenblick_zusammen(): void
    {
        $p = $this->feier();
        $tag = now()->subDay()->startOfDay();
        $p->update(['event_date' => $tag]);
        foreach (['21:43', '21:44', '21:46', '22:30'] as $z) {
            $this->bild($p, true, true, $tag->format('Y-m-d ').$z);
        }
        $this->bild($p, false, true, $tag->format('Y-m-d ').'21:45');
        $this->bild($p, true, true, $tag->copy()->subMonth()->format('Y-m-d H:i'));
        $a = Zeitreise::augenblicke($p->fresh());
        $this->assertSame([3, 1], $a->map(fn ($x) => $x['bilder']->count())->all());
        $this->assertSame('21:43', $a[0]['von']->format('H:i'));
        $this->get("/s/$p->slug/zeitreise")->assertOk()->assertSee('21:43');
    }

    private function ding(Project $p, array $mehr = []): Thing
    {
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/dinge", $mehr + ['titel' => 'Opas Hobelbank', 'geschichte' => 'Die Kerbe stammt von Paul.'])->assertSessionHasNoErrors();

        return $p->things()->latest('id')->firstOrFail();
    }

    public function test_code_am_gegenstand_fuehrt_auch_mit_pin_zur_geschichte(): void
    {
        $p = $this->project($this->user(), 'em-plus', 'evermemory', true);
        $d = $this->ding($p);
        $ziel = "/s/$p->slug/ding/$d->public_id";
        auth()->logout();
        $kurz = parse_url(Qr::url($d->qr), PHP_URL_PATH);
        $this->get($kurz)->assertRedirect($ziel);
        $this->get($ziel)->assertOk()->assertSee('Die Kerbe stammt von Paul.');
        $p->forceFill(['pin_hash' => bcrypt('4711')])->save();
        $this->flushSession();
        $this->followingRedirects()->get($kurz)->assertDontSee('Die Kerbe stammt von Paul.');
    }

    public function test_versteckte_geloeschte_und_fremde_dinge_bleiben_zu(): void
    {
        $p = $this->project($this->user(), 'em-plus', 'evermemory', true);
        $q = $this->project($this->user(), 'em-plus', 'evermemory', true);
        $d = $this->ding($p);
        $this->get("/s/$q->slug/ding/$d->public_id")->assertNotFound();
        $this->actingAs($q->owner)->post("/projekt/$q->public_id/dinge/$d->public_id", ['titel' => 'Meins'])->assertNotFound();
        $this->delete("/projekt/$q->public_id/dinge/$d->public_id")->assertNotFound();
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/dinge/$d->public_id", ['titel' => 'Bank', 'sichtbar' => 0]);
        $this->get("/s/$p->slug/ding/$d->public_id")->assertNotFound();

        // Löschen nimmt die eigene Aufnahme mit und macht den Code ungültig
        $ton = MediaPipeline::intake($this->image(), $p, 'ton.jpg', 'thing', null, false)->refresh();
        $this->post("/projekt/$p->public_id/dinge/$d->public_id", ['titel' => 'Bank', 'sichtbar' => 1, 'bild' => $ton->public_id]);
        $this->assertSame($ton->id, $d->fresh()->media_id);
        $kurz = parse_url(Qr::url($d->qr), PHP_URL_PATH);
        $this->delete("/projekt/$p->public_id/dinge/$d->public_id")->assertRedirect();
        $this->assertDatabaseMissing('media', ['id' => $ton->id]);
        $this->assertNotSame(302, $this->get($kurz)->getStatusCode());
    }

    public function test_etiketten_enthalten_lesbare_codes(): void
    {
        $p = $this->project($this->user(), 'em-plus', 'evermemory', true);
        $this->ding($p);
        $this->ding($p, ['titel' => 'Omas Rezeptbuch']);
        // labels() liest jeden Code aus dem fertigen PDF zurück und bricht sonst ab
        $this->assertStringStartsWith('%PDF', $this->get("/projekt/$p->public_id/dinge/etiketten.pdf")->assertOk()->getContent());
    }

    public function test_dinge_brauchen_das_passende_paket(): void
    {
        $p = $this->project($this->user(), 'em-basic', 'evermemory', true);
        $this->actingAs($p->owner)->post("/projekt/$p->public_id/dinge", ['titel' => 'Uhr']);
        $this->assertSame(0, $p->things()->count());
        $this->get("/s/$p->slug/dinge")->assertNotFound();
    }

    public function test_seiten_der_glanzstuecke(): void
    {
        foreach (config('glanzstuecke') as $k => $g) {
            $r = TestResponse::fromBaseResponse(app(Kernel::class)->handle(Request::create("/{$g['brand']}/$k/")));
            $r->assertOk()->assertSee($g['h1'])->assertSee($g['fragen'][0][0])->assertDontSee('style="', false);
            $this->assertSame(1, substr_count($r->getContent(), '<h1'), $k);
            $this->assertGreaterThanOrEqual(140, mb_strlen($g['text']), $k);
            $this->assertLessThanOrEqual(160, mb_strlen($g['text']), $k);
            foreach ($g['bilder'] as $b) {
                $this->assertFileExists(public_path("bilder/einblick/$b.webp"));
            }
        }
    }
}

<?php

namespace Tests\Feature;

use App\Models\Export;
use App\Services\MediaPipeline;
use App\Services\Qr;
use App\Support\Sections;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;
use ZipArchive;

class InhaltTest extends TestCase
{
    public function test_gleichzeitiges_speichern_geht_nicht_still_verloren(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $d = $p->content;
        $d['cover']['titel'] = 'Eins';
        $this->actingAs($u)->putJson("/editor/$p->public_id", ['version' => 1, 'content' => $d])->assertJson(['version' => 2]);
        $d['cover']['titel'] = 'Zwei';
        $this->putJson("/editor/$p->public_id", ['version' => 1, 'content' => $d])->assertStatus(409)->assertJsonPath('content.cover.titel', 'Eins');
    }

    public function test_eingeschleuster_code_bleibt_text(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-deluxe');
        $d = $p->content;
        $d['cover']['titel'] = '<script>alert(1)</script>';
        $d['theme']['papier'] = '#fff;}body{display:none';
        $d['sections'][] = ['type' => 'anreise', 'title' => 'x', 'data' => ['karte' => 'javascript:alert(1)']];
        $d['sections'][] = ['type' => 'evil', 'title' => 'x'];
        $r = $this->actingAs($u)->postJson("/editor/$p->public_id/vorschau", ['content' => $d])->assertOk();
        $this->assertStringNotContainsString('<script>alert', $r->json('html'));
        $this->assertStringNotContainsString('javascript:', $r->json('html'));
        $this->assertStringNotContainsString('display:none', $r->json('css'));
    }

    public function test_fremde_medien_lassen_sich_nicht_einbinden(): void
    {
        $fremd = $this->media($this->project($this->user(), 'ev-deluxe'));
        $p = $this->project($this->user());
        $d = $p->content;
        $d['cover']['bild'] = $fremd->public_id;
        $this->assertNull(Sections::clean($d, $p)['cover']['bild']);
    }

    public function test_alle_druckdateien_lassen_sich_lesen(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-deluxe', 'eventvault', true);
        foreach (range(1, 6) as $i) {
            Qr::create($p, 'play', $p->tables()->create(['name' => "Tisch der Familie Müller-Lüdenscheidt $i"]));
        }
        $q = $p->qrTargets()->whereNull('table_id')->first();
        $this->actingAs($u);
        foreach (['png' => 'png', 'svg' => 'svg', 'pdf' => 'pdf', 'trauerkarte' => 'pdf'] as $f => $ext) {
            $b = $this->get("/projekt/$p->public_id/qr/$q->id/$f")->assertOk()->getContent();
            $this->assertContains(Qr::url($q), Qr::decode($b, $ext) ?? [], $f);
        }
        $got = Qr::decode($this->get("/projekt/$p->public_id/qr/tischkarten.pdf")->assertOk()->getContent(), 'pdf');
        $this->assertCount(6, array_unique($got));
    }

    public function test_export_und_archiv_sind_vollstaendig(): void
    {
        Notification::fake();
        $u = $this->user();
        $p = $this->project($u, 'em-premium', 'evermemory');
        $m = $this->media($p);
        $d = $p->content;
        $d['cover']['bild'] = $m->public_id;
        $p->update(['content' => $d]);
        $p->entries()->create(['kind' => 'condolence', 'name' => 'Ruth', 'text' => 'Stilles Gedenken', 'moderation' => 'approved']);
        $p->entries()->create(['kind' => 'condolence', 'name' => 'X', 'text' => 'UNGEPRÜFT']);
        foreach (['zip', 'archive'] as $art) {
            $this->actingAs($u)->post("/projekt/$p->public_id/export", ['art' => $art])->assertRedirect();
            $e = Export::latest('id')->first();
            $this->assertSame('ready', $e->status, (string) $e->error);
            $zip = new ZipArchive;
            $zip->open(MediaPipeline::disk()->path($e->path));
            $names = array_map(fn ($i) => $zip->getNameIndex($i), range(0, $zip->numFiles - 1));
            if ($art === 'archive') {
                $html = $zip->getFromName('index.html');
                $this->assertStringContainsString('Stilles Gedenken', $html);
                $this->assertStringNotContainsString('UNGEPRÜFT', $html);
                $this->assertStringNotContainsString('http://localhost', $html);
                preg_match_all('/src="([^"]+)"/', $html, $s);
                $this->assertNotEmpty($s[1]);
                $this->assertSame([], array_diff($s[1], $names));
            } else {
                $this->assertCount(1, preg_grep('/^bilder\//', $names));
            }
        }
        $this->actingAs($this->user())->get("/projekt/$p->public_id/export/$e->public_id")->assertNotFound();
    }

    public function test_film_wird_erstellt(): void
    {
        Notification::fake();
        $u = $this->user();
        $p = $this->project($u, 'ev-deluxe');
        $ids = [$this->media($p)->public_id, $this->media($p)->public_id];
        $this->actingAs($u)->post("/projekt/$p->public_id/film", ['medien' => $ids, 'sekunden' => 2])->assertSessionHasNoErrors();
        $e = Export::first();
        $this->assertSame('ready', $e->status, (string) $e->error);
        $this->assertGreaterThan(1000, $e->bytes);
    }

    public function test_loeschung_entfernt_dateien_und_reserviert_den_code(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-deluxe', 'eventvault', true);
        $this->media($p);
        $q = $p->qrTargets()->first();
        $this->actingAs($u)->post("/projekt/$p->public_id/loeschen", ['bestaetigung' => 'LÖSCHEN'])->assertRedirect('/konto');
        $this->assertSame([], MediaPipeline::disk()->allFiles());
        $this->assertNull($q->fresh()->project_id);
        $this->get("/q/$q->code")->assertStatus(410);
    }

    public function test_ablauf_setzt_exportfrist_und_loescht_danach(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-deluxe', 'eventvault', true);
        $this->travel(370)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertSame('expired', $p->fresh()->status);
        $this->actingAs($u)->get("/projekt/$p->public_id")->assertOk()->assertSee('Laufzeit ist beendet');
        $this->travel(91)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertModelMissing($p);
    }

    public function test_rueckmeldung_je_programmteil_und_code(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-basic', 'eventvault', true);
        $t = $p->eventParts()->create(['name' => 'Essen', 'asks_meal' => true, 'meals' => ['Fisch', 'Vegetarisch']]);
        $this->actingAs($u)->post("/projekt/$p->public_id/gaeste/haushalt", ['name' => 'Familie Berger', 'personen' => "Anna\nPaul", 'max' => 2])->assertSessionHas('ok');
        $h = $p->households()->first();
        auth()->logout();
        $this->get("/s/$p->slug/rueckmeldung?code=FALSCH")->assertDontSee('Anna');
        $this->get("/s/$p->slug/rueckmeldung?code=$h->code_enc")->assertOk()->assertSee('Anna');
        $csv = $this->actingAs($u)->get("/projekt/$p->public_id/gaeste.csv")->assertOk()->streamedContent();
        $this->assertStringContainsString('Anna', $csv);
        $this->assertDatabaseMissing('households', ['code_enc' => $h->code_enc]);
    }

    public function test_konto_loeschen(): void
    {
        $u = $this->user();
        $p = $this->project($u, 'ev-basic');
        $this->actingAs($u)->post('/konto/loeschen', ['passwort' => 'falsch'])->assertSessionHasErrors();
        $this->post('/konto/loeschen', ['passwort' => 'password'])->assertRedirect();
        $this->assertModelMissing($p);
    }

    public function test_nur_feiern_erhalten_beim_veroeffentlichen_einen_mitmachen_code(): void
    {
        $em = $this->project($this->user(), 'em-plus', 'evermemory', true);
        $ev = $this->project($this->user(), 'ev-premium', 'eventvault', true);
        $this->assertSame(['site'], $em->qrTargets()->pluck('target')->all());
        $this->assertEqualsCanonicalizing(['site', 'play'], $ev->qrTargets()->pluck('target')->all());
    }
}

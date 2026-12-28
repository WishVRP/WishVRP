<?php

namespace Tests\Feature;

use App\Http\Controllers\PlanerController;
use App\Models\Inquiry;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Notifications\ServiceMail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PlanerTest extends TestCase
{
    private function angaben(array $mehr = []): array
    {
        return $mehr + ['weg' => 'selbst', 'anlass' => 'hochzeit', 'titel' => 'Mira & Ole', 'datum' => '2027-06-12', 'gaeste' => 80, 'ort' => 'Alte Mühle', 'funktionen' => ['einladung', 'rsvp', 'fotoaufgaben'], 'vorlage' => 'toskana', 'papier' => '#f1f3e9', 'akzent' => '#4e6b4a', 'tinte' => '#28352b', 'text' => 'Wir haben uns im Zug kennengelernt.'];
    }

    public function test_selbst_gestalten_uebernimmt_alles_in_den_baukasten(): void
    {
        Notification::fake();
        $r = $this->postJson('/eventvault/planen', $this->angaben())->assertOk();
        $p = Project::firstOrFail();
        $this->assertStringContainsString("/editor/$p->public_id", $r['weiter']);
        $this->get($r['weiter'])->assertOk();
        $this->assertSame(['#f1f3e9', '#4e6b4a', '#28352b'], [$p->content['theme']['papier'], $p->content['theme']['akzent'], $p->content['theme']['tinte']]);
        $s = collect($p->content['sections'])->keyBy('type');
        $this->assertFalse($s['rueckmeldung']['hidden'] ?? false);
        $this->assertFalse($s['mitmachen']['hidden'] ?? false);
        $this->assertTrue($s['gaestebuch']['hidden']);
        $this->assertSame('Alte Mühle', $p->content['cover']['ort']);
        $a = Inquiry::firstOrFail();
        $this->assertSame(['selbst', 'ev-deluxe', 80], [$a->kind, $a->details['paket'], (int) $a->details['gaeste']]);
        Notification::assertNothingSent();
    }

    public function test_designanfrage_landet_vollstaendig_im_dashboard(): void
    {
        Notification::fake();
        $chef = $this->user('operator');
        $this->postJson('/eventvault/planen', $this->angaben(['weg' => 'design']))->assertUnprocessable()->assertJsonValidationErrors(['name', 'email']);
        $this->assertSame(0, Inquiry::count());
        $r = $this->postJson('/eventvault/planen', $this->angaben(['weg' => 'design', 'name' => 'Mira', 'email' => 'mira@example.test', 'wuensche' => 'Passend zur Karte']))->assertOk();
        $a = Inquiry::firstOrFail();
        $s = ServiceOrder::firstOrFail();
        $p = $a->project;
        $m = $this->media($p);
        $n = $this->media($p);
        $fremd = $this->media($this->project($chef));
        $this->postJson("/anfrage/$a->public_id/bilder", ['fotos' => [$m->public_id, $n->public_id, $fremd->public_id], 'titelbild' => $n->public_id])->assertOk();
        $this->assertSame([$m->public_id, $n->public_id], $a->fresh()->details['fotos']);
        $this->assertSame([$n->public_id, 'mira@example.test', 'Passend zur Karte'], [$s->fresh()->briefing['titelbild'], $s->briefing['email'], $s->briefing['wuensche']]);
        $this->assertSame($n->public_id, $p->fresh()->content['cover']['bild']);
        $this->get($r['weiter'])->assertOk()->assertSee('Designanfrage ist bei uns')->assertSee('verbindlich beauftragen');
        Notification::assertSentTo($chef, ServiceMail::class, fn ($x) => ! str_contains(json_encode($x), 'Mira'));

        $this->withSession([])->flushSession();
        $this->get($r['weiter'])->assertNotFound();
        $this->postJson("/anfrage/$a->public_id/bilder", ['fotos' => [$m->public_id]])->assertNotFound();
        $chef->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');
        $this->actingAs($chef)->get('/admin/inquiries')->assertOk()->assertSee('Designanfrage')->assertSee('Mira');
        $this->get('/admin/service-orders')->assertOk()->assertSee('Designanfrage');
        $this->actingAs($this->user('designer'))->get('/admin/inquiries')->assertStatus(302);
        $this->actingAs($this->user())->get('/admin/inquiries')->assertForbidden();
    }

    public function test_falsche_auswahl_und_unlesbare_farben(): void
    {
        foreach ([['anlass' => 'mensch'], ['vorlage' => 'leinen'], ['funktionen' => ['kerzen']], ['papier' => 'rot'], ['titel' => ''], ['website' => 'x']] as $x) {
            $this->postJson('/eventvault/planen', $this->angaben($x))->assertUnprocessable()->assertJsonValidationErrors(array_key_first($x) === 'funktionen' ? 'funktionen.0' : array_key_first($x));
        }
        $this->postJson('/eventvault/planen', $this->angaben(['papier' => '#ffffff', 'tinte' => '#fefefe']))->assertOk();
        $this->assertSame('#1F1B18', Project::firstOrFail()->content['theme']['tinte']);
    }

    public function test_jeder_anlass_und_jede_empfehlung_ist_gueltig(): void
    {
        foreach (['eventvault', 'evermemory'] as $b) {
            $c = config("planer.$b");
            $this->assertSame(array_keys($c['anlaesse']), array_keys($c['vorschlag']));
            foreach ($c['anlaesse'] as $k => $x) {
                $this->assertSame($b, config("vorlagen.anlaesse.$k.0"), $k);
                $this->assertEmpty(array_diff($c['vorschlag'][$k], array_keys($c['funktionen'])), $k);
            }
            foreach (array_keys($c['funktionen']) as $f) {
                $this->assertContains($f, PlanerController::paket($b, [$f])['features'], $f);
            }
            $this->get("/$b/planen/")->assertOk()->assertDontSee('style="', false)->assertSee('noindex', false);
        }
        $this->assertSame('ev-basic', PlanerController::paket('eventvault', ['rsvp'], 100)['key']);
        $this->assertSame('ev-premium', PlanerController::paket('eventvault', ['rsvp'], 200)['key']);
    }

    public function test_gedenkseite_mit_beratung_und_rueckruf(): void
    {
        $this->post('/evermemory/planen', ['weg' => 'beratung', 'anlass' => 'mensch', 'titel' => 'Ruth', 'daten' => '1938 – 2024', 'vorlage' => 'leinen', 'name' => 'Eva', 'email' => 'eva@example.test'])->assertSessionHasErrors('telefon');
        $this->post('/evermemory/planen', ['weg' => 'beratung', 'anlass' => 'mensch', 'titel' => 'Ruth', 'daten' => '1938 – 2024', 'vorlage' => 'leinen', 'name' => 'Eva', 'email' => 'eva@example.test', 'telefon' => '0123'])->assertRedirectContains('/anfrage/');
        $this->assertSame('1938 – 2024', Project::firstOrFail()->content['cover']['datum']);
        $this->post('/anfrage', ['art' => 'rueckruf', 'bereich' => 'evermemory', 'name' => 'Eva'])->assertSessionHasErrors('telefon');
        $this->followingRedirects()->post('/anfrage', ['art' => 'rueckruf', 'bereich' => 'evermemory', 'name' => 'Eva', 'telefon' => '0123'])->assertOk()->assertSee('Wir rufen Sie zurück');
        $this->post('/kontakt', ['art' => 'frage', 'name' => 'Eva', 'email' => 'eva@example.test', 'nachricht' => 'Hallo'])->assertSessionHas('ok');
        $this->assertSame(['beratung', 'rueckruf', 'frage'], Inquiry::orderBy('id')->pluck('kind')->all());
    }

    public function test_loeschfristen(): void
    {
        $neu = fn ($x) => Inquiry::create($x + ['public_id' => bin2hex(random_bytes(10)), 'kind' => 'selbst', 'details' => []]);
        [$a, $b, $c, $d] = [$neu([]), $neu(['email' => 'a@example.test']), $neu(['kind' => 'frage', 'status' => 'erledigt', 'email' => 'b@example.test']), $neu(['kind' => 'design', 'email' => 'c@example.test'])];
        $this->travel(15)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertNull($a->fresh());
        $this->assertNotNull($b->fresh());
        $this->travel(170)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertNull($c->fresh());
        $this->assertNotNull($d->fresh());
        $this->travel(200)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertSame(0, Inquiry::count());
    }

    public function test_startseite_zeigt_nur_die_auswahl(): void
    {
        $this->get('/')->assertOk()->assertSee('href="/eventvault/"', false)->assertSee('href="/evermemory/"', false)->assertSee('/impressum/', false)->assertDontSee('Fragen vorab')->assertDontSee('style="', false);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Assignment;
use App\Models\Capsule;
use App\Models\Challenge;
use App\Models\PointEntry;
use App\Models\Submission;
use App\Services\Game;
use DomainException;
use Tests\TestCase;

class SpielTest extends TestCase
{
    private function aufgabe($p, array $x = []) { return Challenge::create($x + ['project_id' => $p->id, 'title' => 'Aufgabe', 'category' => 'Details', 'points' => 20, 'medium' => 'text']); }

    public function test_zwei_gaeste_eine_freigabe_ruecknahme(): void
    {
        $o = $this->user();
        $p = $this->project($o, 'ev-deluxe', 'eventvault', true);
        $c = $this->aufgabe($p, ['medium' => 'foto']);
        $s = [];
        foreach (['Ada', 'Bo'] as $n) {
            $g = $this->guest($p, $n);
            $a = Game::draw($p, $g);
            $s[$n] = Game::submit($p, $g, $a, "k-$n", $this->media($p, $g), null);
            $this->assertSame($s[$n]->id, Game::submit($p, $g, $a, "k-$n", null, null)->id); // erneute Übermittlung
        }
        $this->actingAs($o);
        $u = "/projekt/$p->public_id/moderation/einreichung/";
        $this->post($u.$s['Ada']->id, ['status' => 'approved'])->assertRedirect();
        $this->post($u.$s['Ada']->id, ['status' => 'approved']); // Doppelklick
        $this->post($u.$s['Bo']->id, ['status' => 'rejected', 'grund' => 'Zu dunkel']);
        $this->assertSame([['rank' => 1, 'name' => 'Ada', 'points' => 20], ['rank' => 2, 'name' => 'Bo', 'points' => 0]], Game::board($p));
        auth()->logout();
        $this->assertCount(1, $this->getJson("/s/$p->slug/wand.json")->assertOk()->json());
        $this->actingAs($o)->post($u.$s['Ada']->id, ['status' => 'revoked', 'grund' => 'Falsches Bild']);
        $this->assertSame(0, Game::board($p)[0]['points']);
        $this->assertSame(2, PointEntry::count()); // Journal: Gutschrift und Gegenbuchung
    }

    public function test_bild_ohne_zustimmung_bringt_punkte_erscheint_aber_nicht(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        $this->aufgabe($p, ['medium' => 'foto']);
        $g = $this->guest($p);
        $s = Game::submit($p, $g, Game::draw($p, $g), 'k', $m = $this->media($p, $g, false), null);
        Game::moderate($s, 'approved');
        $this->assertSame(20, Game::board($p)[0]['points']);
        $this->assertFalse($m->fresh()->isVisibleToGuests());
        $this->get("/s/$p->slug/galerie")->assertDontSee($m->public_id);
        $this->get("/s/$p->slug")->assertDontSee($m->public_id);
        $this->get("/s/$p->slug/wand.json")->assertDontSee($m->public_id);
    }

    public function test_joker_missionen_und_versuche(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        $p->putSettings(['game' => ['jokers' => 1, 'attempts' => 1, 'missions_per_guest' => 1]]);
        foreach (range(1, 4) as $i) {
            $this->aufgabe($p, ['title' => "A$i"]);
        }
        $this->aufgabe($p, ['title' => 'Mission 1', 'secret' => true]);
        $this->aufgabe($p, ['title' => 'Mission 2', 'secret' => true]);
        $g = $this->guest($p, 'Eins');
        $h = $this->guest($p, 'Zwei');
        $a = Game::draw($p, $g);
        $b = Game::draw($p, $h);
        $this->assertTrue($a->challenge->secret && $b->challenge->secret);
        $this->assertNotSame($a->challenge_id, $b->challenge_id);
        Game::skip($p, $g, $a); // geheime Mission ablehnen kostet keinen Joker
        $this->assertSame(0, $g->fresh()->jokers_used);
        $x = Game::draw($p, $g);
        $this->assertFalse($x->challenge->secret);
        Game::skip($p, $g, $x);
        $y = Game::draw($p, $g);
        $this->assertNotSame($x->challenge_id, $y->challenge_id);
        try {
            Game::skip($p, $g, $y);
            $this->fail('Joker hätten aufgebraucht sein müssen');
        } catch (DomainException) {
        }
        Game::moderate(Game::submit($p, $g, $y, 'k', null, 'Text'), 'rejected', 'Nein');
        $this->expectException(DomainException::class);
        Game::submit($p, $g, $y->fresh(), 'k2', null, 'Noch mal');
    }

    public function test_start_ende_und_gleichstand(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        $c = $this->aufgabe($p);
        foreach (['A' => 20, 'B' => 20, 'C' => 5] as $n => $pt) {
            $g = $this->guest($p, $n);
            PointEntry::create(['project_id' => $p->id, 'guest_id' => $g->id, 'points' => $pt, 'reason' => 'x', 'idempotency_key' => "t$n"]);
        }
        $this->assertSame([1, 1, 3], array_column(Game::board($p), 'rank'));
        $p->putSettings(['game' => ['starts_at' => now()->addHour()->toIso8601String()]]);
        $this->assertSame('soon', Game::state($p));
        $p->putSettings(['game' => ['starts_at' => null, 'ends_at' => now()->subHour()->toIso8601String()]]);
        $this->expectException(DomainException::class);
        Game::draw($p, $g);
    }

    public function test_geheime_mission_ist_fuer_andere_unsichtbar_und_loesung_nicht_im_html(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        $this->aufgabe($p, ['title' => 'STRENGGEHEIM', 'secret' => true]);
        [$g, $c] = $this->guestCookie($p, 'Agent');
        [, $d] = $this->guestCookie($p, 'Andere');
        Game::draw($p, $g);
        $this->withCookies($c)->get("/s/$p->slug/mitmachen")->assertSee('STRENGGEHEIM');
        $this->withCookies($d)->get("/s/$p->slug/mitmachen")->assertDontSee('STRENGGEHEIM');
        $q = $p->questions()->create(['kind' => 'quiz', 'text' => 'Wer?', 'options' => ['Er', 'Sie'], 'correct' => 1, 'state' => 'open']);
        $this->withCookies($d)->post("/s/$p->slug/quiz/$q->id", ['option' => 0]);
        $this->withCookies($d)->get("/s/$p->slug/quiz")->assertOk()->assertDontSee('Richtig');
        // Einreichung einer fremden Aufgabe
        $a = Assignment::where('guest_id', $g->id)->first();
        $this->withCookies($d)->withCredentials()->postJson("/s/$p->slug/aufgabe/$a->id/einreichen", ['schluessel' => 'x', 'text' => 'y'])->assertNotFound();
        $this->assertSame(0, Submission::count());
    }

    public function test_paket_ohne_spiele_sperrt_direktaufrufe(): void
    {
        $p = $this->project($this->user(), 'ev-basic', 'eventvault', true);
        [, $c] = $this->guestCookie($p);
        foreach (['mitmachen', 'galerie', 'rangliste', 'bingo', 'quiz', 'musik', 'wand', 'wand.json'] as $x) {
            $this->withCookies($c)->get("/s/$p->slug/$x")->assertNotFound();
        }
        $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", ['key' => 'k', 'name' => 'a', 'size' => 5])->assertNotFound();
    }

    public function test_zeitkapsel_bleibt_bis_zum_datum_verschlossen(): void
    {
        $o = $this->user();
        $p = $this->project($o, 'ev-deluxe', 'eventvault', true);
        $this->post("/s/$p->slug/zeitkapsel", ['name' => 'Tom', 'text' => 'SPÄTERLESEN', 'oeffnen' => now()->addMonths(3)->toDateString()])->assertSessionHasNoErrors();
        $this->assertSame(1, Capsule::count());
        $this->actingAs($o)->get("/projekt/$p->public_id")->assertOk()->assertDontSee('SPÄTERLESEN');
        $this->travel(4)->months();
        $this->get("/projekt/$p->public_id")->assertSee('SPÄTERLESEN');
        $this->artisan('momentseiten:pflege');
        $this->assertNotNull(Capsule::first()->notified_at);
    }

    public function test_joker_bringt_sofort_eine_andere_aufgabe(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        $this->aufgabe($p);
        $this->aufgabe($p, ['title' => 'Zweite']);
        $url = "/s/$p->slug";
        $keks = $this->post("$url/mitmachen", ['alias' => 'Ada'])->getCookie('gast_'.$p->public_id, false);
        $this->withUnencryptedCookie($keks->getName(), $keks->getValue());
        $this->post("$url/aufgabe");
        $a = Assignment::sole();
        $this->post("$url/aufgabe/$a->id/ueberspringen")->assertRedirect();
        $this->assertSame('skipped', $a->fresh()->status);
        $this->assertNotSame($a->challenge_id, Assignment::where('status', 'open')->sole()->challenge_id);
    }
}

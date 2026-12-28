<?php

namespace Tests\Feature;

use App\Models\Invitation;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\Partner;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Notifications\ServiceMail;
use App\Services\Publisher;
use App\Services\Qr;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Tests\TestCase;

class ZugriffTest extends TestCase
{
    public function test_fremde_konten_sehen_und_aendern_nichts(): void
    {
        [$a, $b] = [$this->user(), $this->user()];
        $p = $this->project($a, 'ev-deluxe');
        $eigen = $this->project($b, 'ev-deluxe');
        $m = $this->media($p);
        $qr = Qr::create($p, 'site');
        $o = $this->pay($a, $this->project($a), ['ev-basic']);
        $h = $p->households()->create(['name' => 'H', 'max_guests' => 1]);
        $u = "/projekt/$p->public_id";
        $this->actingAs($b);
        foreach (['', '/freigabe', '/qr', "/qr/$qr->id/png", '/gaeste', '/gaeste.csv', '/tische', '/team', '/spiel', '/moderation', '/film', '/medien.json'] as $x) {
            $this->get($u.$x)->assertNotFound();
        }
        $this->get("/editor/$p->public_id")->assertNotFound();
        $this->putJson("/editor/$p->public_id", ['version' => 1, 'content' => $p->content])->assertNotFound();
        $this->get("/kasse/$p->public_id")->assertNotFound();
        $this->get("/konto/bestellung/$o->public_id")->assertNotFound();
        $this->post("$u/loeschen", ['bestaetigung' => 'LÖSCHEN'])->assertNotFound();
        $this->delete("$u/medien/$m->public_id")->assertNotFound();
        // Fremde Unterressource über das eigene Projekt ansprechen
        $e = "/projekt/$eigen->public_id";
        $this->delete("$e/medien/$m->public_id")->assertNotFound();
        $this->get("$e/qr/$qr->id/png")->assertNotFound();
        $this->delete("$e/gaeste/haushalt/$h->id")->assertNotFound();
        $this->assertModelExists($m);
    }

    public function test_medien_nur_mit_gueltiger_signatur(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe');
        $m = $this->media($p);
        $this->get("/m/$m->public_id/original")->assertForbidden();
        $url = $m->url('sm');
        $this->get($url)->assertOk()->assertHeader('Cache-Control', 'max-age=1200, private');
        $this->get(str_replace('/sm', '/original', $url))->assertForbidden();
        $p->update(['expires_at' => now()->subDay()]);
        $this->get($url)->assertNotFound();
        $p->update(['expires_at' => now()->addDay()]);
        $this->travel(2)->days();
        $this->get($url)->assertForbidden();
    }

    public function test_sichtbarkeit_und_pin(): void
    {
        $p = $this->project($o = $this->user(), 'em-plus', 'evermemory', true);
        $p->update(['visibility' => 'private', 'title' => 'Geheimer Name']);
        $q = Qr::create($p, 'site');
        $this->get("/q/$q->code")->assertRedirect();
        $this->get('/s/'.$p->slug)->assertNotFound()->assertDontSee('Geheimer Name');
        $p->update(['visibility' => 'link', 'pin_hash' => bcrypt('4711')]);
        $this->get('/s/'.$p->slug)->assertOk()->assertDontSee('Kondolenzbuch')->assertDontSee('Geheimer Name');
        $this->get("/s/$p->slug/galerie")->assertDontSee('Bilder der Gäste');
        $this->post("/s/$p->slug/pin", ['pin' => '0000'])->assertSessionHasErrors('pin');
        $this->post("/s/$p->slug/pin", ['pin' => '4711'])->assertRedirect();
        $this->get('/s/'.$p->slug)->assertOk()->assertSee('Kondolenzbuch');
        $this->actingAs($o)->post("/projekt/$p->public_id/adresse-erneuern");
        $this->get('/s/'.$p->slug)->assertNotFound();
        $this->get("/q/$q->code")->assertRedirect($p->fresh()->siteUrl());
        $q->update(['revoked_at' => now()]);
        $this->get("/q/$q->code")->assertStatus(410);
    }

    public function test_rollen_moderator_familie_designer(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe');
        $als = function (string $rolle) use ($p) {
            $u = $this->user();
            Membership::create(['project_id' => $p->id, 'user_id' => $u->id, 'role' => $rolle]);
            $this->actingAs($u);
        };
        $u = "/projekt/$p->public_id";
        $als('moderator');
        $this->get("$u/moderation")->assertOk();
        $this->get("$u/gaeste")->assertNotFound();
        $this->get("/editor/$p->public_id")->assertNotFound();
        $als('family');
        $this->get("$u")->assertOk();
        $this->get("$u/moderation")->assertNotFound();
        $als('designer');
        $this->get("/editor/$p->public_id")->assertOk();
        $this->get("$u/freigabe")->assertNotFound();
        $this->get("/kasse/$p->public_id")->assertNotFound();
        $als('manager');
        $this->get("$u/freigabe")->assertOk();
        $this->get("$u/team")->assertNotFound();
    }

    public function test_partner_sehen_keine_inhalte(): void
    {
        $org = Organization::create(['name' => 'Studio']);
        Partner::create(['organization_id' => $org->id, 'trade' => 'dj', 'status' => 'approved', 'code' => 'DJ1']);
        $pu = $this->user('partner');
        $pu->forceFill(['organization_id' => $org->id])->save();
        $k = $this->user();
        $k->update(['name' => 'Kunde Geheimnis']);
        $p = $this->project($k);
        $p->update(['title' => 'Private Hochzeit']);
        $this->pay($k, $p, ['ev-basic'], ['partner' => 'DJ1']);
        $this->actingAs($pu)->get('/partnerportal')->assertOk()->assertSee('EventVault Basic')->assertDontSee('Geheimnis')->assertDontSee('Private Hochzeit');
        $this->get("/projekt/$p->public_id")->assertNotFound();
        $this->get('/admin')->assertForbidden();
    }

    public function test_uebergabe_nur_an_eingeladene_adresse(): void
    {
        Notification::fake();
        [$alt, $neu, $fremd] = [$this->user(), $this->user(), $this->user()];
        $p = $this->project($alt, 'em-plus', 'evermemory');
        $t = Str::random(48);
        Invitation::create(['project_id' => $p->id, 'email' => $neu->email, 'role' => 'owner', 'purpose' => 'transfer', 'token_hash' => hash('sha256', $t), 'expires_at' => now()->addDay()]);
        $this->actingAs($fremd)->post("/einladung/$t")->assertForbidden();
        $this->actingAs($neu)->post("/einladung/$t")->assertRedirect('/konto');
        $this->assertSame($neu->id, $p->fresh()->owner_id);
        $this->actingAs($alt)->get("/projekt/$p->public_id/freigabe")->assertNotFound();
        $this->actingAs($neu)->post("/einladung/$t")->assertNotFound();
    }

    public function test_entwurf_gehoert_dem_browser_und_wird_beim_anmelden_uebernommen(): void
    {
        $this->post('/gestalten/eventvault', ['titel' => 'A & B', 'anlass' => 'hochzeit', 'vorlage' => 'toskana'])->assertRedirect();
        $p = Project::first();
        $this->get("/editor/$p->public_id")->assertOk();
        $this->post('/registrieren', ['name' => 'Neu', 'email' => 'neu@example.test', 'password' => 'einlangespasswort', 'password_confirmation' => 'einlangespasswort'])->assertRedirect();
        $this->assertSame(auth()->id(), $p->fresh()->owner_id);
        $this->flushSession();
        auth()->logout();
        $this->get("/editor/$p->public_id")->assertNotFound();
    }

    public function test_auftrag_freigabe_gilt_nur_fuer_gezeigte_fassung(): void
    {
        Notification::fake();
        $u = $this->user();
        $p = $this->project($u);
        $s = ServiceOrder::create(['public_id' => 'auftragstest', 'token_hash' => 'x', 'project_id' => $p->id, 'product' => 'ev-service']);
        $this->pay($u, $p, ['ev-service']);
        $s->refresh();
        $this->assertSame('eingang', $s->status);
        // Während der Gestaltung kann niemand am Auftrag vorbei veröffentlichen
        $this->actingAs($u)->post("/editor/$p->public_id/veroeffentlichen", ['sichtbarkeit' => 'link', 'geprueft' => 1])->assertSessionHasErrors();
        $this->assertSame('private', $p->fresh()->visibility);
        $r1 = Publisher::snapshot($p->fresh(), 'vorschau');
        $s->update(['status' => 'vorschau', 'review_revision_id' => $r1->id]);
        $this->post("/auftrag/$s->public_id/aenderungen")->assertSessionHasErrors();
        $this->post("/auftrag/$s->public_id/kommentar", ['text' => 'Bitte heller'])->assertSessionHas('ok');
        $this->post("/auftrag/$s->public_id/aenderungen")->assertSessionHas('ok');
        $r2 = Publisher::snapshot($p->fresh(), 'vorschau');
        $s->refresh()->update(['status' => 'vorschau', 'review_revision_id' => $r2->id]);
        $this->post("/auftrag/$s->public_id/freigeben", ['fassung' => $r1->id, 'sichtbarkeit' => 'link'])->assertSessionHasErrors();
        $this->post("/auftrag/$s->public_id/freigeben", ['fassung' => $r2->id, 'sichtbarkeit' => 'link'])->assertRedirect();
        $this->assertSame([$r2->id, 'ausgeliefert'], [$p->fresh()->published_revision_id, $s->fresh()->status]);
        Notification::assertSentTo($u, ServiceMail::class);
    }
}

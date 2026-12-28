<?php

namespace Tests\Feature;

use App\Models\Commission;
use App\Models\Entitlement;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\Partner;
use App\Models\Voucher;
use App\Notifications\ServiceMail;
use App\Services\Payments;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Tests\TestCase;

class ZahlungTest extends TestCase
{
    private function h(string $typ, $o, ?int $betrag = null, ?string $id = null): string { return Payments::handle('test', $id ?? Str::uuid()->toString(), $typ, $o, $betrag ?? $o->total, now()); }

    public function test_erst_bestaetigte_zahlung_schaltet_frei_und_doppelte_ereignisse_zaehlen_einmal(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $o = Payments::order($u, $p, ['ev-premium']);
        $this->assertFalse($p->fresh()->hasFeature('galerie'));
        $this->assertSame('processed', $this->h('paid', $o, null, 'e1'));
        $this->assertSame('duplicate', $this->h('paid', $o, null, 'e1'));
        $this->assertSame('ignored', $this->h('paid', $o, null, 'e2'));
        $this->assertSame(1, Entitlement::where('project_id', $p->id)->count());
        $this->assertTrue($p->fresh()->hasFeature('galerie'));
    }

    public function test_verspaeteter_abbruch_nach_zahlung_aendert_nichts_und_zahlung_nach_abbruch_gilt(): void
    {
        $u = $this->user();
        $a = Payments::order($u, $this->project($u), ['ev-basic']);
        $this->h('paid', $a);
        $this->assertSame('ignored', $this->h('canceled', $a));
        $this->assertSame('paid', $a->fresh()->status);
        $b = Payments::order($u, $this->project($u), ['ev-basic']);
        $this->h('canceled', $b);
        $this->assertSame('processed', $this->h('paid', $b));
        $this->assertSame('paid', $b->fresh()->status);
    }

    public function test_falscher_betrag_schaltet_nichts_frei(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $o = Payments::order($u, $p, ['ev-deluxe']);
        $this->assertSame('amount_mismatch', $this->h('paid', $o, 100));
        $this->assertTrue($p->fresh()->activeEntitlements()->isEmpty());
    }

    public function test_erstattung_vor_zahlungsereignis_und_volle_erstattung_sperren(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $o = Payments::order($u, $p, ['ev-basic']);
        $this->h('refunded', $o, $o->total);
        $this->assertSame('ignored', $this->h('paid', $o));
        $this->assertTrue($p->fresh()->activeEntitlements()->isEmpty());

        $q = $this->project($u);
        $o2 = $this->pay($u, $q, ['ev-basic']);
        $this->h('refunded', $o2, 1000);
        $this->assertSame('partially_refunded', $o2->fresh()->status);
        $this->assertFalse($q->fresh()->activeEntitlements()->isEmpty());
        $this->h('refunded', $o2, $o2->total);
        $this->assertTrue($q->fresh()->activeEntitlements()->isEmpty());
        $this->assertSame($o2->total, (int) $o2->refunds()->sum('amount'));
    }

    public function test_provision_auf_nettowarenwert_mit_stornokorrektur(): void
    {
        config(['marke.betreiber.steuerstatus' => 'regel']);
        $org = Organization::create(['name' => 'Studio']);
        $pa = Partner::create(['organization_id' => $org->id, 'trade' => 'fotograf', 'status' => 'approved', 'code' => 'ABC']);
        $u = $this->user();
        $o = $this->pay($u, $this->project($u), ['ev-basic'], ['partner' => 'abc']);
        $netto = (int) round(3999 * 100 / 119);
        $this->assertSame(intdiv($netto, 5), (int) $pa->commissions()->sum('amount'));
        $this->h('refunded', $o, $o->total);
        $this->assertSame(0, (int) $pa->commissions()->sum('amount'));
        $this->assertSame(2, Commission::count());
    }

    public function test_gutschein_wird_bei_abbruch_zurueckgegeben(): void
    {
        $v = Voucher::create(['code' => 'G', 'kind' => 'gift', 'balance' => 5000]);
        $u = $this->user();
        $o = Payments::order($u, $this->project($u), ['ev-premium'], ['voucher' => 'g']);
        $this->assertSame([2999, 0], [$o->total, $v->fresh()->balance]);
        $this->h('canceled', $o);
        $this->assertSame(5000, $v->fresh()->balance);
        // Gutschein deckt alles: ohne Zahlungsdienst sofort bezahlt
        $o2 = Payments::order($u, $this->project($u), ['ev-basic'], ['voucher' => 'G']);
        $this->assertSame(['paid', 0, 1001], [$o2->status, $o2->total, $v->fresh()->balance]);
    }

    public function test_doppelklick_erzeugt_nur_eine_bestellung(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $this->assertSame(Payments::order($u, $p, ['ev-basic'], ['idempotency_key' => 'x'])->id, Payments::order($u, $p, ['ev-basic'], ['idempotency_key' => 'x'])->id);
    }

    public function test_verlaengerung_behaelt_qr_code_und_oeffnet_abgelaufene_seite(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $this->pay($u, $p, ['ev-basic']);
        $this->actingAs($u)->post("/editor/$p->public_id/veroeffentlichen", ['sichtbarkeit' => 'link', 'geprueft' => 1])->assertRedirect();
        $code = $p->qrTargets()->first()->code;
        auth()->logout();
        $this->get("/q/$code")->assertRedirect($p->fresh()->siteUrl());
        $this->travel(366)->days();
        $this->artisan('momentseiten:pflege');
        $this->assertSame('expired', $p->fresh()->status);
        $this->get('/s/'.$p->slug)->assertStatus(410);
        $this->pay($u, $p->fresh(), ['x-verlaengerung-ev']);
        $this->get('/s/'.$p->slug)->assertOk();
        $this->assertSame($code, $p->qrTargets()->first()->code);
    }

    public function test_stripe_webhook_prueft_die_signatur(): void
    {
        config(['services.stripe.webhook_secret' => 'whsec_nur_fuer_tests']);
        $u = $this->user();
        $p = $this->project($u);
        $o = Payments::order($u, $p, ['ev-basic']);
        $body = json_encode(['id' => 'evt_1', 'object' => 'event', 'type' => 'checkout.session.completed', 'created' => time(), 'data' => ['object' => ['id' => 'cs_1', 'object' => 'checkout.session', 'payment_status' => 'paid', 'amount_total' => 3999, 'currency' => 'eur', 'metadata' => ['order' => $o->public_id]]]]);
        $sig = fn ($s) => 't='.time().',v1='.hash_hmac('sha256', time().'.'.$body, $s);
        $send = fn ($s) => $this->call('POST', '/webhooks/stripe', [], [], [], ['HTTP_STRIPE_SIGNATURE' => $sig($s), 'CONTENT_TYPE' => 'application/json'], $body);
        $send('falsch')->assertStatus(400);
        $this->assertSame('pending', $o->fresh()->status);
        $send('whsec_nur_fuer_tests')->assertOk()->assertJson(['result' => 'processed']);
        $send('whsec_nur_fuer_tests')->assertJson(['result' => 'duplicate']);
        $this->assertSame('paid', $o->fresh()->status);
    }

    public function test_testzahlung_ist_in_produktion_gesperrt(): void
    {
        $u = $this->user();
        $o = Payments::order($u, $this->project($u), ['ev-basic']);
        $this->app['env'] = 'production';
        $this->withoutMiddleware(PreventRequestForgery::class);
        $this->actingAs($u)->post("/testzahlung/$o->public_id", ['typ' => 'paid'])->assertNotFound();
        $this->assertSame('pending', $o->fresh()->status);
    }

    public function test_kasse_uebernimmt_keine_preise_aus_dem_browser(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $f = ['p' => ['ev-deluxe'], 'schluessel' => 'a', 'erwartet' => 1, 'name' => 'A', 'strasse' => 'B 1', 'plz' => '1', 'ort' => 'C', 'agb' => 1, 'sofort' => 1];
        $this->actingAs($u)->post("/kasse/$p->public_id", $f)->assertSessionHasErrors('hinweis');
        $this->assertDatabaseCount('orders', 0);
        $this->post("/kasse/$p->public_id", ['erwartet' => 12999] + $f)->assertRedirect();
        $this->assertDatabaseHas('orders', ['total' => 12999]);
    }

    public function test_widerruf_geht_ohne_anmeldung_in_zwei_schritten_und_wird_mit_inhalt_und_zeit_bestaetigt(): void
    {
        Notification::fake();
        $d = ['name' => 'Erika Muster', 'bestellung' => 'MS-UNBEKANNT', 'email' => 'erika@example.test'];
        $this->post('/widerruf/pruefen', $d)->assertOk()->assertSee('Widerruf bestätigen')->assertSee('MS-UNBEKANNT');
        $this->assertDatabaseCount('reports', 0);
        $this->post('/widerruf', $d)->assertRedirect(url('/widerruf').'/')->assertSessionHas('ok');
        $this->assertDatabaseHas('reports', ['kind' => 'widerruf', 'email' => 'erika@example.test', 'project_id' => null]);
        Notification::assertSentOnDemand(ServiceMail::class, fn ($n) => str_contains(implode(' ', $n->lines), 'MS-UNBEKANNT') && str_contains($n->lines[0], now()->format('d.m.Y')));
        $this->post('/widerruf/pruefen', ['name' => ''] + $d)->assertSessionHasErrors('name');
    }

    public function test_rechnungen_sind_lueckenlos_unveraenderlich_und_nur_fuer_die_eigene_bestellung_abrufbar(): void
    {
        $u = $this->user();
        $o = Payments::order($u, $this->project($u), ['ev-premium'], ['billing' => ['name' => 'Lena Muster', 'strasse' => 'Weg 1', 'plz' => '12345', 'ort' => 'Musterau']]);
        $o->update(['is_test' => false, 'vat_rate' => 19]);
        $this->h('paid', $o, null, 'r1');
        $this->h('paid', $o, null, 'r1');
        $this->h('refunded', $o, 1000);
        $o2 = Payments::order($u, $this->project($u), ['ev-basic']);
        $o2->update(['is_test' => false]);
        $this->h('refunded', $o2, 500); // vor der Zahlungsbestätigung
        $this->h('paid', $o2);
        $j = now()->format('Y');
        $this->assertSame(["MS-$j-00001", "MS-$j-00002", "MS-$j-00003", "MS-$j-00004"], Invoice::orderBy('id')->pluck('number')->all());
        $this->assertSame([7999, -1000, 3999, -500], Invoice::orderBy('id')->pluck('gross')->all());
        $r = Invoice::first();
        $this->assertSame(6722, $r->net());
        $this->assertStringNotContainsString('Lena', $r->getRawOriginal('data'));
        $u2 = $this->user();
        $url = "/konto/bestellung/$o->public_id/$r->number.pdf";
        $this->actingAs($u2)->get($url)->assertNotFound();
        $this->actingAs($u)->get($url)->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $t = Payments::order($u, $this->project($u), ['ev-basic']);
        $this->h('paid', $t);
        $this->assertStringStartsWith('MUSTER-', Invoice::latest('id')->value('number'));
    }
}

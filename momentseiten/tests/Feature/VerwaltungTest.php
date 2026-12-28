<?php

namespace Tests\Feature;

use App\Filament\Pages\Gewinnrechner;
use App\Filament\Pages\Suchbegriffe;
use App\Filament\Resources\OrderResource\Pages\ManageOrder;
use App\Filament\Resources\PartnerResource\Pages\ManagePartner;
use App\Filament\Resources\PriceVersionResource\Pages\ManagePriceVersion;
use App\Filament\Resources\ServiceOrderResource\Pages\EditServiceOrder;
use App\Models\Commission;
use App\Models\Organization;
use App\Models\Partner;
use App\Models\PriceVersion;
use App\Models\SearchTerm;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Support\Gewinn;
use App\Support\Pricing;
use Database\Seeders\StammdatenSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Livewire\Livewire;
use Tests\TestCase;

class VerwaltungTest extends TestCase
{
    private function staff(string $role = 'operator'): User
    {
        $u = $this->user($role);
        $u->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');

        return $u;
    }

    public function test_ohne_zweiten_faktor_und_ohne_rolle_kein_zugang(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->actingAs($this->user())->get('/admin')->assertForbidden();
        $this->actingAs($this->user('operator'))->get('/admin')->assertRedirect('/admin/multi-factor-authentication/set-up');
    }

    public function test_alle_seiten_oeffnen(): void
    {
        $this->seed(StammdatenSeeder::class);
        $k = $this->user();
        $p = $this->project($k);
        $s = ServiceOrder::create(['public_id' => 'verwaltungstest', 'token_hash' => 'x', 'project_id' => $p->id, 'product' => 'ev-service', 'briefing' => ['titel' => 'Feier', 'farben' => ['#112233']]]);
        $this->pay($k, $p, ['ev-service']);
        $this->actingAs($this->staff());
        foreach (['', 'orders', 'projects', 'service-orders', "service-orders/$s->id/edit", 'reports', 'plaques', 'vouchers', 'challenges', 'price-versions', 'partners', 'payouts', 'articles', 'redirects', 'audit-logs', 'users', 'gewinnrechner', 'kennzahlen', 'suchbegriffe', 'vorlagen'] as $x) {
            $r = $this->get("/admin/$x");
            $this->assertSame(200, $r->status(), $x.': '.($r->exception?->getMessage()));
        }
        $this->assertStringContainsString('noindex', $r->headers->get('X-Robots-Tag'));
    }

    public function test_gestaltung_sieht_nur_eigene_auftraege_und_verliert_zugriff_nach_auslieferung(): void
    {
        Notification::fake();
        $k = $this->user();
        [$p, $q] = [$this->project($k), $this->project($k)];
        foreach ([$p, $q] as $i => $x) {
            ServiceOrder::create(['public_id' => "auftrag$i", 'token_hash' => "x$i", 'project_id' => $x->id, 'product' => 'ev-service']);
            $this->pay($k, $x, ['ev-service']);
        }
        [$a, $b] = ServiceOrder::orderBy('id')->get()->all();
        $d = $this->staff('designer');
        $this->actingAs($this->staff());
        Livewire::test(EditServiceOrder::class, ['record' => $a->id])->callAction('zuweisen', ['person' => $d->id])->assertHasNoActionErrors();
        $this->assertSame('gestaltung', $a->fresh()->status);
        $this->actingAs($d)->get("/admin/service-orders/$a->id/edit")->assertOk();
        $this->get("/admin/service-orders/$b->id/edit")->assertNotFound();
        foreach (['orders', 'projects', 'users', 'gewinnrechner', 'partners'] as $x) {
            $this->get("/admin/$x")->assertForbidden();
        }
        $this->get("/editor/$p->public_id")->assertOk();
        $this->get("/editor/$q->public_id")->assertNotFound();
        Livewire::test(EditServiceOrder::class, ['record' => $a->id])->callAction('vorschau')->assertHasNoActionErrors();
        $a->refresh();
        $this->assertSame('vorschau', $a->status);
        $this->actingAs($k)->get("/auftrag/$a->public_id")->assertOk()->assertSee('Vorschau, Fassung 1');
        $this->post("/auftrag/$a->public_id/freigeben", ['fassung' => $a->review_revision_id, 'sichtbarkeit' => 'link'])->assertRedirect();
        $this->actingAs($d)->get("/editor/$p->public_id")->assertNotFound();
    }

    public function test_individuelles_angebot_wird_erst_mit_festpreis_buchbar(): void
    {
        Notification::fake();
        $k = $this->user();
        $p = $this->project($k);
        $s = ServiceOrder::create(['public_id' => 'individuell', 'token_hash' => 'x', 'project_id' => $p->id, 'product' => 'ev-individuell']);
        try {
            Pricing::quote($p, ['ev-individuell']);
            $this->fail('Ohne Angebot nicht buchbar');
        } catch (\DomainException) {
        }
        $this->actingAs($k)->post("/auftrag/$s->public_id/anfragen")->assertRedirect();
        $this->actingAs($this->staff());
        Livewire::test(EditServiceOrder::class, ['record' => $s->id])->callAction('angebot', ['betrag' => '520,50'])->assertHasNoActionErrors();
        $this->actingAs($k)->get("/kasse/$p->public_id")->assertOk()->assertSee('520,50');
        $o = $this->pay($k, $p->fresh(), ['ev-individuell']);
        $this->assertSame([52050, 'eingang'], [$o->total, $s->fresh()->status]);
        $this->assertTrue($p->fresh()->hasFeature('fotowand'));
    }

    public function test_erstattung_partnerfreigabe_und_auszahlung(): void
    {
        Notification::fake();
        $org = Organization::create(['name' => 'Foto Nord', 'contact_email' => 'foto@example.test']);
        $pa = Partner::create(['organization_id' => $org->id, 'trade' => 'fotograf']);
        $this->actingAs($this->staff());
        Livewire::test(ManagePartner::class)->callTableAction('freigeben', $pa, ['code' => 'nord1'])->assertHasNoTableActionErrors();
        $this->assertSame(['approved', 'NORD1'], [$pa->fresh()->status, $pa->fresh()->code]);
        $this->assertDatabaseHas('users', ['email' => 'foto@example.test', 'role' => 'partner']);
        $k = $this->user();
        [$a, $b] = [$this->pay($k, $this->project($k), ['ev-basic'], ['partner' => 'NORD1']), $this->pay($k, $this->project($k), ['ev-deluxe'], ['partner' => 'NORD1'])];
        Livewire::test(ManageOrder::class)->callTableAction('erstatten', $a, ['betrag' => '39,99'])->assertHasNoTableActionErrors();
        $this->assertSame('refunded', $a->fresh()->status);
        Livewire::test(ManagePartner::class)->callTableAction('auszahlung', $pa);
        $this->assertDatabaseCount('payouts', 0); // Wartezeit
        $this->travel(15)->days();
        Livewire::test(ManagePartner::class)->callTableAction('auszahlung', $pa);
        $this->assertDatabaseHas('payouts', ['amount' => Commission::where('order_id', $b->id)->sum('amount'), 'status' => 'open']);
    }

    public function test_neue_preisversion_gilt_erst_nach_aktivierung(): void
    {
        $this->seed(StammdatenSeeder::class);
        Pricing::flush();
        $this->actingAs($this->staff());
        $preise = Pricing::products()->filter(fn ($p) => $p['preis'] !== null)->map(fn ($p) => number_format($p['preis'] / 100, 2, ',', ''))->all();
        Livewire::test(ManagePriceVersion::class)->callAction('neu', ['version' => 'v2', 'note' => null, 'preis' => ['ev-basic' => '44,90'] + $preise])->assertHasNoActionErrors();
        $this->assertSame(3999, Pricing::product('ev-basic')['preis']);
        Livewire::test(ManagePriceVersion::class)->callTableAction('aktivieren', PriceVersion::where('version', 'v2')->first());
        $this->assertSame(4490, Pricing::product('ev-basic')['preis']);
        $this->assertSame(7999, Pricing::product('ev-premium')['preis']);
    }

    public function test_gewinnrechner(): void
    {
        $m = ['name' => 'X', 'preis' => 11900, 'anzahl' => 10, 'partner' => 100, 'erstattung' => 0, 'stunden' => 1, 'herstellung' => 500, 'versand' => 0, 'speicher_gb' => 10, 'monate' => 10, 'akquise' => 400];
        $a = ['ust' => 19, 'gebuehr_prozent' => 1, 'gebuehr_fix' => 25, 'provision' => 20, 'speicher_cent' => 2, 'speicher_nutzung' => 50, 'stundenlohn' => 3000, 'fixkosten' => 10000];
        $e = Gewinn::rechne(['x' => $m], $a);
        // 100,00 netto − 1,44 Gebühr − 20,00 Provision − 5,00 Herstellung − 1,00 Speicher − 4,00 Akquise
        $this->assertEqualsWithDelta(6856, $e['zeilen']['x']['beitrag'], 0.01);
        $this->assertEqualsWithDelta(58560, $e['gewinn'], 0.1);
        $this->assertEqualsWithDelta(28560, $e['gewinn_nach_lohn'], 0.1);
        $this->assertSame((int) ceil(210000 / 6856), $e['ziele'][0]['auftraege']);
        $this->assertNull(Gewinn::rechne(['x' => ['preis' => 100] + $m], $a)['ziele'][0]['auftraege']);
        $this->actingAs($this->staff());
        Livewire::test(Gewinnrechner::class)->assertSee('Szenario, keine Ist-Daten')->set('mix.ev-basic.preis', '1')->assertSee('Verlust');
    }

    public function test_suchdaten_import_mit_zuordnung_dubletten_und_vergleich(): void
    {
        $this->actingAs($this->staff());
        $csv = fn ($i) => UploadedFile::fake()->createWithContent('gsc.csv', "Häufigste Suchanfragen;Klicks;Impressionen;CTR;Position\nhochzeit spiele;3;$i;2%;8,4\nHochzeit Spiele;1;5;1%;9\nohne wert;;;;\n");
        foreach (['2026-10' => 100, '2026-11' => 160] as $z => $i) {
            Livewire::test(Suchbegriffe::class)->callAction('import', ['datei' => [$csv($i)], 'quelle' => 'gsc', 'art' => 'beobachtet', 'zeitraum' => $z, 'datum' => '2026-12-01', 'map' => ['raw' => 0, 'clicks' => 1, 'impressions' => 2, 'position' => 4]])->assertHasNoActionErrors();
        }
        $this->assertSame(4, SearchTerm::count());
        $this->assertNull(SearchTerm::where('raw', 'ohne wert')->first()->impressions);
        Livewire::test(Suchbegriffe::class)->assertSee('hochzeit spiele')->assertSee('+60');
    }
}

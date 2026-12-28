<?php

namespace Tests\Feature;

use App\Models\PriceVersion;
use App\Support\LaunchGate;
use App\Support\Pricing;
use Database\Seeders\StammdatenSeeder;
use DomainException;
use Tests\TestCase;

class PreiseTest extends TestCase
{
    public function test_startpreise_entsprechen_dem_auftrag(): void
    {
        foreach (['ev-basic' => 3999, 'ev-premium' => 7999, 'ev-deluxe' => 12999, 'ev-service' => 24999, 'ev-individuell' => 39999, 'partyspiel' => 4999, 'em-basic' => 3999, 'em-plus' => 9999, 'em-premium' => 14999, 'em-service' => 24999, 'em-film' => 34999, 'x-entertainment' => 4999] as $k => $c) {
            $this->assertSame($c, Pricing::product($k)['preis'], $k);
        }
    }

    public function test_upgrade_kostet_nur_die_differenz_und_behaelt_die_laufzeit(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $this->pay($u, $p, ['ev-basic']);
        $ende = $p->fresh()->expires_at;
        $this->travel(30)->days();
        $o = $this->pay($u, $p->fresh(), ['ev-deluxe']);
        $this->assertSame(9000, $o->total);
        $this->assertTrue($p->fresh()->expires_at->equalTo($ende));
        $this->expectException(DomainException::class);
        Pricing::quote($p->fresh(), ['ev-premium']);
    }

    public function test_enthaltenes_extra_wird_nicht_berechnet(): void
    {
        $q = Pricing::quote(null, ['ev-deluxe', 'x-bingo']);
        $this->assertSame(12999, $q['total']);
        $this->assertNotEmpty($q['hints']);
    }

    public function test_preisdeckel_nimmt_das_guenstigere_paket(): void
    {
        $q = Pricing::quote(null, ['ev-premium', 'x-fotoaufgaben', 'x-rangliste', 'x-bingo', 'x-quiz', 'x-fotowand', 'x-zeitkapsel']);
        $this->assertSame(12998, $q['total']); // Premium + Entertainment 129,98 € liegt knapp unter Deluxe
        $this->assertLessThanOrEqual(12999, $q['total']);
    }

    public function test_fotowand_ohne_gaesteuploads_und_missionen_ohne_aufgaben_sind_gesperrt(): void
    {
        foreach ([['ev-basic', 'x-fotowand'], ['ev-premium', 'x-missionen'], ['ev-basic', 'x-domain'], ['ev-individuell'], ['x-bingo'], ['x-verlaengerung-ev']] as $k) {
            try {
                Pricing::quote(null, $k);
                $this->fail(implode('+', $k).' hätte gesperrt sein müssen');
            } catch (DomainException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    public function test_bestellung_friert_preis_und_leistung_ein(): void
    {
        $u = $this->user();
        $p = $this->project($u);
        $o = $this->pay($u, $p, ['ev-basic']);
        $d = config('preise');
        $d['version'] = 'neu';
        $d['produkte']['ev-basic']['preis'] = 9999;
        $d['produkte']['ev-basic']['features'] = [];
        PriceVersion::query()->update(['active' => false]);
        PriceVersion::create(['version' => 'neu', 'data' => $d, 'active' => true]);
        Pricing::flush();
        $this->assertSame(9999, Pricing::product('ev-basic')['preis']);
        $this->assertSame(3999, $o->fresh()->total);
        $this->assertTrue($p->fresh()->hasFeature('rsvp'));
        // Anrechnung zählt den tatsächlich gezahlten Betrag
        $this->assertSame(12999 - 3999, Pricing::quote($p->fresh(), ['ev-deluxe'])['total']);
    }

    public function test_produktion_ohne_pflichtangaben_verkauft_nicht(): void
    {
        $this->app['env'] = 'production';
        $this->assertNotEmpty(LaunchGate::open());
        $this->assertFalse(LaunchGate::canSell());
    }

    public function test_reihenfolge_der_pakete_bleibt_trotz_jsonb(): void
    {
        $this->seed(StammdatenSeeder::class);
        Pricing::flush();
        $this->assertSame(['ev-basic', 'ev-premium', 'ev-deluxe'], Pricing::products('eventvault', 'paket')->keys()->all());
    }
}

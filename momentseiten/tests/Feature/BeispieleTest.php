<?php

namespace Tests\Feature;

use App\Support\Einblick;
use Database\Seeders\DemoSeeder;
use Database\Seeders\StammdatenSeeder;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class BeispieleTest extends TestCase
{
    public static function bereiche(): array { return [['eventvault'], ['evermemory']]; }

    /** Der Testclient entfernt den Schrägstrich am Ende, deshalb direkt über den Kernel. */
    private function seite(string $pfad): TestResponse
    {
        return TestResponse::fromBaseResponse(app(Kernel::class)->handle(Request::create($pfad)));
    }

    #[DataProvider('bereiche')]
    public function test_beispielseite_zeigt_jede_demo_und_steht_in_der_sitemap(string $b): void
    {
        $this->seed(StammdatenSeeder::class);
        $r = $this->seite("/$b/beispiele/")->assertOk()->assertSee('data-rundgang', false)->assertSee('Namen und Orte sind erfunden');
        foreach (array_keys(config("einblicke.beispiele.$b")) as $k) {
            $r->assertSee("/s/demo-$k", false)->assertSee("/bilder/einblick/$k-laptop.webp", false);
        }
        $this->assertDoesNotMatchRegularExpression('/<[^>]+\\sstyle=/', $r->getContent());
        $this->get("/sitemaps/$b.xml")->assertSee("/$b/beispiele/", false);
        $this->seite("/$b/")->assertOk()->assertSee('data-namensprobe', false);
    }

    public function test_jedes_bild_ist_vorhanden_und_hat_die_angegebene_groesse(): void
    {
        $namen = array_keys(config('einblicke.bilder'));
        foreach (config('einblicke.beispiele') as $l) {
            foreach (array_keys($l) as $k) {
                array_push($namen, "$k-handy", "$k-laptop");
            }
        }
        foreach (config('einblicke.ratgeber') as $l) {
            array_push($namen, ...$l);
        }
        foreach (array_unique($namen) as $n) {
            $e = Einblick::bild($n);
            [$w, $h] = getimagesize(public_path($e['datei']));
            $this->assertEqualsWithDelta($e['b'] / $e['h'], $w / $h, 0.01, $n);
            $this->assertNotSame('', $e['alt']);
        }
    }

    public function test_alle_beispiele_werden_angelegt_und_sind_erreichbar(): void
    {
        $this->seed(StammdatenSeeder::class);
        $this->seed(DemoSeeder::class);
        foreach (config('einblicke.beispiele') as $l) {
            foreach ($l as $k => $b) {
                $this->get("/s/demo-$k")->assertOk()->assertSee($b[2])->assertSee('Demo mit erfundenen Personen');
            }
        }
    }

    public function test_ratgeber_nimmt_den_laengsten_passenden_pfad(): void
    {
        $this->assertSame(['gast-bingo', 'gast-rangliste'], Einblick::ratgeber('/hochzeit/spiele/hochzeitsbingo/'));
        $this->assertSame([], Einblick::ratgeber('/kontakt/'));
    }
}

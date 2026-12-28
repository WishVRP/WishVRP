<?php

namespace Tests\Feature;

use App\Jobs\BuildExport;
use App\Models\Article;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tests\TestCase;

class InhaltsseitenTest extends TestCase
{
    /** Der Testclient entfernt den Schrägstrich am Ende, deshalb direkt über den Kernel. */
    private function seite(string $pfad): Response
    {
        return app(Kernel::class)->handle(Request::create($pfad));
    }

    public function test_redaktionelle_seiten_sind_vollstaendig_und_abrufbar(): void
    {
        $this->artisan('inhalte:sync')->assertSuccessful();
        $alle = Article::where('status', 'published')->get();
        $fach = $alle->filter(fn ($a) => empty($a->meta['hub']));
        $this->assertGreaterThanOrEqual(24, $fach->count());
        $this->assertGreaterThanOrEqual(8, $fach->where('brand', 'evermemory')->count());
        foreach ($alle as $a) {
            $r = $this->seite($a->path);
            $this->assertSame(200, $r->getStatusCode(), $a->path);
            $this->assertDoesNotMatchRegularExpression('/\{(preis|laufzeit|gaeste|speicher|medien|werktage|provision|aufgaben)\b/', $r->getContent(), $a->path);
            foreach ($a->meta['links'] ?? [] as $l) {
                $this->assertTrue($alle->contains('path', $l) || $this->seite($l)->getStatusCode() === 200, "$a->path → $l");
            }
        }
    }

    public function test_entwurf_ist_weder_abrufbar_noch_in_der_sitemap(): void
    {
        Article::create(['path' => '/hochzeit/entwurf/', 'brand' => 'eventvault', 'title' => 'E', 'h1' => 'E', 'description' => 'E', 'answer' => 'E', 'body' => 'E', 'faq' => [], 'meta' => [], 'status' => 'draft', 'author' => 'x']);
        $this->assertSame(404, $this->seite('/hochzeit/entwurf/')->getStatusCode());
        $this->assertStringNotContainsString('/hochzeit/entwurf/', $this->get('/sitemaps/eventvault.xml')->getContent());
    }

    public function test_robots_regeln_werden_nicht_von_einer_festen_datei_ueberdeckt(): void
    {
        $this->assertFileDoesNotExist(public_path('robots.txt'));
        $this->assertFileDoesNotExist(public_path('sitemap.xml'));
        $this->get('/robots.txt')->assertOk()->assertSee('User-agent: *')->assertSee('Testumgebung');
    }

    public function test_warteschlange_gibt_lange_auftraege_nicht_doppelt_aus(): void
    {
        $this->assertGreaterThan((new BuildExport(1))->timeout, config('queue.connections.database.retry_after'));
    }
}

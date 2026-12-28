<?php

namespace Tests\Feature;

use App\Http\Controllers\ProjectController;
use App\Models\Project;
use App\Services\Qr;
use App\Support\Loeschjournal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class SicherungTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        @unlink(Loeschjournal::pfad());
    }

    public function test_nach_dem_sicherungszeitpunkt_geloeschtes_bleibt_nach_der_ruecksicherung_geloescht(): void
    {
        $p = Project::create(['title' => 'Anna Beispiel', 'brand' => 'evermemory', 'occasion' => 'mensch', 'content' => ['sections' => []], 'template' => 'leinen']);
        $bleibt = Project::create(['title' => 'Bleibt', 'brand' => 'evermemory', 'occasion' => 'mensch', 'content' => ['sections' => []], 'template' => 'leinen']);
        $code = Qr::create($p, 'site')->code;
        $zeile = $p->getAttributes();
        ProjectController::erase($p);
        $this->assertDatabaseMissing('projects', ['public_id' => $zeile['public_id']]);
        $this->assertStringNotContainsString('Anna', file_get_contents(Loeschjournal::pfad()), 'Das Journal enthält keine Inhalte.');

        // Rücksicherung: Der alte Stand ist wieder da
        DB::table('projects')->insert($zeile);
        $this->artisan('momentseiten:loeschungen-nachziehen')->expectsOutputToContain('1 Löschungen')->assertSuccessful();
        $this->assertDatabaseMissing('projects', ['public_id' => $zeile['public_id']]);
        $this->assertModelExists($bleibt);
        $this->get("/q/$code")->assertStatus(410);
    }

    public function test_journal_wird_erst_nach_ablauf_aller_sicherungen_gekuerzt(): void
    {
        Loeschjournal::merke('medium', 'alt');
        $this->travel(61)->days();
        Loeschjournal::merke('medium', 'neu');
        Loeschjournal::kuerzen();
        $this->assertSame(['neu'], array_column(Loeschjournal::lesen(), 2));
    }
}

<?php

namespace App\Console\Commands;

use App\Http\Controllers\AccountController;
use App\Http\Controllers\ProjectController;
use App\Models\Media;
use App\Models\Project;
use App\Models\User;
use App\Services\MediaPipeline;
use App\Support\Loeschjournal;
use Illuminate\Console\Command;

/** Nach jeder Rücksicherung ausführen: löscht erneut, was nach dem Sicherungszeitpunkt gelöscht wurde. */
class LoeschungenNachziehen extends Command
{
    protected $signature = 'momentseiten:loeschungen-nachziehen {--journal= : Pfad zum Löschjournal des ausgefallenen Systems}';

    protected $description = 'Löschungen aus dem Löschjournal nach einer Rücksicherung wiederholen';

    public function handle(): int
    {
        $n = 0;
        foreach (Loeschjournal::lesen($this->option('journal')) as [$zeit, $art, $k]) {
            $x = match ($art) {
                'projekt' => Project::where('public_id', $k)->first(),
                'medium' => Media::where('public_id', $k)->first(),
                'konto' => User::where('id', (int) $k)->where('created_at', '<=', $zeit)->first(),
                default => null,
            };
            if (! $x) {
                continue;
            }
            match ($art) {
                'projekt' => ProjectController::erase($x), 'medium' => MediaPipeline::delete($x), 'konto' => AccountController::erase($x),
            };
            $n++;
        }
        $this->info("$n Löschungen nachgezogen.");

        return 0;
    }
}

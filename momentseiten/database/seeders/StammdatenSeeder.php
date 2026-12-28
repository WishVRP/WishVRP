<?php

namespace Database\Seeders;

use App\Models\Challenge;
use App\Models\ChallengeSet;
use App\Models\PriceVersion;
use App\Support\Pricing;
use Illuminate\Database\Seeder;

class StammdatenSeeder extends Seeder
{
    public function run(): void
    {
        PriceVersion::firstOrCreate(['version' => config('preise.version')], ['data' => config('preise'), 'active' => ! PriceVersion::where('active', true)->exists(), 'note' => 'Startpreise, vor Livegang zu bestätigen']);
        Pricing::flush();

        $cat = '';
        $pos = 0;
        foreach (file(database_path('data/aufgaben.txt'), FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) {
            if ($l[0] === '#') {
                continue;
            }
            if (preg_match('/^\[(.+)\]$/', $l, $m)) {
                $cat = $m[1];

                continue;
            }
            [$title, $hint, $medium, $age, $acc, $effort, $moment, $points] = array_map('trim', explode('|', $l));
            Challenge::updateOrCreate(['project_id' => null, 'title' => $title], ['hint' => $hint, 'category' => $cat, 'medium' => $medium, 'age' => $age, 'accessible' => $acc === '1', 'effort' => $effort, 'moment' => $moment, 'points' => (int) $points, 'secret' => $cat === 'Geheime Missionen', 'position' => ++$pos]);
        }
        $lib = fn () => Challenge::whereNull('project_id')->orderBy('position');
        $sets = [
            'Hochzeit klassisch' => $lib()->where('secret', false)->where('age', '!=', 'kinder')->where('effort', '!=', 'aufwendig')->get()->groupBy('category')->flatMap->take(4),
            'Für Kinder' => $lib()->whereIn('age', ['kinder', 'alle'])->where('secret', false)->where('effort', 'leicht')->take(16)->get(),
            'Ohne Kamera' => $lib()->where('secret', false)->whereIn('medium', ['text', 'ohne'])->get(),
            'Mit geheimen Missionen' => $lib()->get()->groupBy('category')->flatMap->take(3),
        ];
        foreach ($sets as $n => $c) {
            ChallengeSet::updateOrCreate(['project_id' => null, 'name' => $n], ['challenge_ids' => $c->pluck('id')->values()->all()]);
        }
    }
}

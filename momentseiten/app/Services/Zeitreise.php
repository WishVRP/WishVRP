<?php

namespace App\Services;

use App\Models\Media;
use App\Models\Project;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/** Der Abend aus allen Augen: freigegebene Bilder nach Aufnahmezeit, zu Augenblicken zusammengefasst. */
class Zeitreise
{
    private const PAUSE = 240;   // Sekunden ohne Bild beenden einen Augenblick

    private const LAENGE = 600;  // länger wird kein Augenblick

    /** @return Collection<int, array{von:Carbon,bis:Carbon,bilder:Collection<int, Media>}> */
    public static function augenblicke(Project $p): Collection
    {
        $m = Mosaik::bilder($p)->with('guest')->limit(2000)->get()->sortBy(fn (Media $x) => $x->zeit()->getTimestamp())->values();
        // Liegt die Feier zurück, zählen nur Bilder aus ihrem Zeitraum. Ältere Schnappschüsse bleiben in der Galerie.
        if ($p->event_date && $p->event_date->isPast()) {
            $tag = $m->filter(fn ($x) => $x->zeit()->between($p->event_date->copy()->startOfDay(), $p->event_date->copy()->startOfDay()->addHours(36)))->values();
            $m = $tag->isNotEmpty() ? $tag : $m;
        }
        $o = [];
        foreach ($m as $x) {
            $l = array_key_last($o);
            if ($l !== null && abs($o[$l]['bis']->diffInSeconds($x->zeit())) <= self::PAUSE && abs($o[$l]['von']->diffInSeconds($x->zeit())) <= self::LAENGE) {
                $o[$l]['bis'] = $x->zeit();
                $o[$l]['bilder']->push($x);
            } else {
                $o[] = ['von' => $x->zeit(), 'bis' => $x->zeit(), 'bilder' => collect([$x])];
            }
        }

        return collect($o);
    }

    /** Programmpunkt, der zu dieser Uhrzeit lief. */
    public static function programm(Project $p, Carbon $zeit): ?string
    {
        $punkte = collect($p->publishedRevision->content['sections'] ?? [])->where('type', 'ablauf')->where('hidden', false)->flatMap(fn ($s) => $s['data']['tage'] ?? []);
        $min = fn (string $z) => preg_match('/^(\d{1,2})[:.](\d\d)/', $z, $t) ? (((int) $t[1] * 60 + (int) $t[2]) + 1440 - 300) % 1440 : null; // Tag beginnt um 5 Uhr
        $jetzt = $min($zeit->format('H:i'));

        return $punkte->filter(fn ($x) => ($n = $min((string) $x['zeit'])) !== null && $n <= $jetzt)->sortBy(fn ($x) => $min((string) $x['zeit']))->last()['titel'] ?? null;
    }
}

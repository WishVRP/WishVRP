<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Das Lichtermeer: Der Server gibt nur Startzeit, Programm und Farben vor. Jedes Handy berechnet seine Helligkeit
 * aus der gemeinsamen Uhr und dem eigenen Tisch selbst. Alle Programme wechseln langsam, nie im Stroboskoptakt.
 */
class Licht
{
    public const PROGRAMME = [
        'welle' => ['Welle durch den Saal', 'Das Licht läuft von Tisch zu Tisch.'],
        'atmen' => ['Gemeinsam atmen', 'Alle Handys werden zusammen heller und dunkler.'],
        'farben' => ['Farben wandern', 'Eure Farben ziehen langsam durch den Raum.'],
        'sterne' => ['Sternenhimmel', 'Jedes Handy funkelt sanft für sich.'],
    ];

    public const VORLAUF = 8;  // Sekunden, damit alle Handys den Start rechtzeitig erfahren

    public const DAUER = [2 => '2 Minuten', 4 => '4 Minuten', 8 => '8 Minuten'];

    public static function jetzt(): int { return (int) floor(microtime(true) * 1000); }

    /** @return list<string> */
    public static function farben(Project $p): array
    {
        $f = array_values(array_filter(explode(',', (string) $p->setting('licht.farben', '')), fn ($x) => preg_match('/^#[0-9a-f]{6}$/i', $x)));

        return $f ?: self::vorschlag($p);
    }

    /** Hauptfarbe der Seite, aufgehellt, dazu zwei warme Töne, die auf jedem Bildschirm gut leuchten. */
    public static function vorschlag(Project $p): array
    {
        $a = $p->publishedRevision->content['theme']['akzent'] ?? $p->content['theme']['akzent'] ?? '#C46A3F';
        $c = array_map(fn ($i) => hexdec(substr($a, $i, 2)), [1, 3, 5]);
        $max = max(1, ...$c);

        return [sprintf('#%02X%02X%02X', ...array_map(fn ($x) => (int) round(min(255, $x * 245 / $max)), $c)), '#FFC46B', '#FF8FA3'];
    }

    public static function stand(Project $p): array
    {
        $j = self::jetzt();
        $s = $p->setting('licht', []);
        $an = ($s['ende'] ?? 0) > $j;

        return ['jetzt' => $j, 'an' => $an, 'start' => $an ? (int) $s['start'] : null, 'ende' => $an ? (int) $s['ende'] : null,
            'programm' => $s['programm'] ?? 'welle', 'farben' => self::farben($p), 'dabei' => self::dabei($p)];
    }

    public static function dabei(Project $p): int
    {
        return DB::table('light_guests')->where('project_id', $p->id)->where('seen_at', '>', now()->subSeconds(60))->count();
    }

    public static function melden(Request $r, Project $p): void
    {
        DB::table('light_guests')->upsert([['project_id' => $p->id, 'key' => hash_hmac('sha256', $r->session()->getId(), (string) config('app.key')), 'seen_at' => now()]], ['project_id', 'key'], ['seen_at']);
    }

    public static function start(Project $p, string $programm, int $minuten): void
    {
        $t = self::jetzt() + self::VORLAUF * 1000;
        $p->putSettings(['licht' => ['start' => $t, 'ende' => $t + $minuten * 60000, 'programm' => $programm]]);
    }

    public static function stopp(Project $p): void { $p->putSettings(['licht' => ['ende' => 0]]); }

    /** @return list<array{id:int,name:string,x:float}> Tische von links nach rechts in der Reihenfolge des Tischplans */
    public static function tische(Project $p): array
    {
        $t = $p->tables->values();

        return $t->map(fn (Table $x, int $i) => ['id' => $x->id, 'name' => $x->name, 'x' => $t->count() > 1 ? round($i / ($t->count() - 1), 3) : .5])->all();
    }
}

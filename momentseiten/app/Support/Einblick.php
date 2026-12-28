<?php

namespace App\Support;

/** Liest die Bildschirmfotos aus config/einblicke.php. */
class Einblick
{
    /** @return array{datei:string,rahmen:string,titel:string,alt:string,b:int,h:int} */
    public static function bild(string $name): array
    {
        $b = config("einblicke.bilder.$name");
        if (! $b && preg_match('/^(.+)-(handy|laptop)$/', $name, $m)) {
            $demo = config("einblicke.beispiele.eventvault.$m[1]") ?? config("einblicke.beispiele.evermemory.$m[1]");
            $b = $demo ? [$m[2], "Beispielseite „{$demo[2]}“", 'Beispielseite „'.$demo[2].'“ '.($m[2] === 'handy' ? 'auf dem Handy' : 'am Laptop')] : null;
        }
        abort_unless((bool) $b, 500, "Einblick $name fehlt");
        [$w, $h] = config("einblicke.masse.$b[0]");

        return ['datei' => "/bilder/einblick/$name.webp", 'rahmen' => $b[0], 'titel' => $b[1], 'alt' => $b[2], 'b' => $w, 'h' => $h];
    }

    /** @return list<string> */
    public static function ratgeber(string $pfad): array
    {
        return collect(config('einblicke.ratgeber'))->filter(fn ($x, $p) => str_starts_with($pfad, $p))->sortByDesc(fn ($x, $p) => strlen($p))->first() ?? [];
    }
}

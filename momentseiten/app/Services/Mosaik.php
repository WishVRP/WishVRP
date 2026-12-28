<?php

namespace App\Services;

use App\Models\Media;
use App\Models\Project;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Das lebende Mosaik: Jedes freigegebene Gästebild wird ein Teil des großen Bildes.
 * Verglichen werden nur mittlere Farben. Es gibt keine Gesichts- oder Personenerkennung.
 */
class Mosaik
{
    public const RASTER = ['klein' => 96, 'mittel' => 216, 'gross' => 384, 'riesig' => 600];

    private const FACH = 4; // so oft lässt sich ein Teil teilen, wenn mehr Bilder als Teile da sind

    /**
     * Nur was auch auf Fotowand und Galerie stehen darf.
     *
     * @return HasMany<Media, Project>
     */
    public static function bilder(Project $p): HasMany
    {
        return $p->media()->whereNotNull('guest_id')->where('purpose', 'guest')->where('status', 'ready')->where('moderation', 'approved')->where('public_consent', true)->whereIn('kind', ['image', 'video']);
    }

    /** Gewähltes Bild der Gastgebenden, sonst das Titelbild der veröffentlichten Seite. */
    public static function ziel(Project $p): ?Media
    {
        $eigene = fn () => $p->media()->whereNull('guest_id')->where('kind', 'image')->where('status', 'ready');

        return $eigene()->where('public_id', (string) $p->setting('mosaik.bild', ''))->first()
            ?? $eigene()->where('public_id', (string) ($p->publishedRevision->content['cover']['bild'] ?? ''))->first();
    }

    /** @return array{0:int,1:int} Spalten, Zeilen – quadratische Teile im Seitenverhältnis des Zielbilds */
    public static function raster(Project $p, ?Media $ziel): array
    {
        $n = self::RASTER[$p->setting('mosaik.raster', 'mittel')] ?? self::RASTER['mittel'];
        $v = $ziel && $ziel->height ? max(.5, min(2.2, $ziel->width / $ziel->height)) : 1.5;
        $spalten = max(4, (int) round(sqrt($n * $v)));

        return [$spalten, max(4, (int) round($spalten / $v))];
    }

    public static function fertig(Project $p, int $belegt, int $teile): bool
    {
        $ende = $p->setting('mosaik.ende');

        return $p->setting('mosaik.fertig', false) || ($ende && Carbon::parse($ende)->isPast()) || $belegt >= $teile;
    }

    /**
     * Gibt neuen Bildern den freien Platz, dessen Farbe am besten passt. Vergebene Plätze bleiben, damit nichts springt.
     *
     * @return array{spalten:int,zeilen:int,bilder:Collection<int, Media>}
     */
    public static function belegen(Project $p, ?Media $ziel): array
    {
        [$s, $z] = self::raster($p, $ziel);
        $n = $s * $z;
        $offen = fn ($bilder) => $bilder->contains(fn ($m) => $m->mosaic_slot === null || $m->mosaic_slot >= $n * self::FACH) || $bilder->pluck('mosaic_slot')->duplicates()->isNotEmpty();
        $lade = fn () => self::bilder($p)->with('guest')->orderBy('id')->limit($n * self::FACH)->get();
        $bilder = $lade();
        if ($bilder->isNotEmpty() && $offen($bilder)) {
            $farben = $ziel ? self::zielfarben($ziel, $s, $z) : [];
            DB::transaction(function () use ($p, $lade, $n, $farben) {
                Project::whereKey($p->id)->lockForUpdate()->first();
                $belegt = [];
                $ohne = [];
                foreach ($lade() as $m) {
                    $k = $m->mosaic_slot;
                    if ($k !== null && $k < $n * self::FACH && ! isset($belegt[$k])) {
                        $belegt[$k] = true;
                    } else {
                        $ohne[] = $m;
                    }
                }
                foreach ($ohne as $m) {
                    for ($e = 0; $e < self::FACH; $e++) {
                        $frei = array_values(array_filter(range($e * $n, ($e + 1) * $n - 1), fn ($k) => ! isset($belegt[$k])));
                        if (! $frei) {
                            continue;
                        }
                        // Auswahl aus bis zu 24 Plätzen: farblich passend, aber über das ganze Bild verteilt
                        mt_srand((int) $m->id);
                        $wahl = [];
                        for ($i = 0; $i < 24; $i++) {
                            $wahl[] = $frei[mt_rand(0, count($frei) - 1)];
                        }
                        mt_srand();
                        usort($wahl, fn ($a, $b) => self::abstand($m->tone, $farben[$a % $n] ?? null) <=> self::abstand($m->tone, $farben[$b % $n] ?? null));
                        $belegt[$wahl[0]] = true;
                        Media::whereKey($m->id)->toBase()->update(['mosaic_slot' => $wahl[0]]);
                        break;
                    }
                }
            });
            $bilder = $lade();
        }

        return ['spalten' => $s, 'zeilen' => $z, 'bilder' => $bilder];
    }

    private static function abstand(?string $a, ?string $b): float
    {
        if (! $a || ! $b) {
            return 0;
        }
        [$r, $g, $l] = array_map(fn ($i) => hexdec(substr($a, $i, 2)) - hexdec(substr($b, $i, 2)), [1, 3, 5]);

        return .3 * $r * $r + .59 * $g * $g + .11 * $l * $l;
    }

    /** @return list<string> mittlere Farbe je Teil */
    public static function zielfarben(Media $ziel, int $s, int $z): array
    {
        return Cache::remember("mosaik:$ziel->public_id:$s:$z", 86400, function () use ($ziel, $s, $z) {
            $im = self::laden($ziel, 'sm');
            if (! $im) {
                return [];
            }
            $k = imagecreatetruecolor($s, $z);
            imagecopyresampled($k, $im, 0, 0, 0, 0, $s, $z, imagesx($im), imagesy($im));
            $o = [];
            for ($y = 0; $y < $z; $y++) {
                for ($x = 0; $x < $s; $x++) {
                    $o[] = sprintf('#%06x', imagecolorat($k, $x, $y) & 0xFFFFFF);
                }
            }

            return $o;
        });
    }

    private static function laden(Media $m, string $variante): ?\GdImage
    {
        $pfad = MediaPipeline::path($m, $variante) ?? MediaPipeline::path($m, 'sm');

        return $pfad && MediaPipeline::disk()->exists($pfad) ? (@imagecreatefromstring(MediaPipeline::disk()->get($pfad)) ?: null) : null;
    }

    /** Druckdatei: rund 6000 Bildpunkte an der langen Seite, also 50 cm bei 300 dpi. */
    public static function poster(Project $p, string $datei): void
    {
        $ziel = self::ziel($p) ?? throw new \DomainException('Es fehlt noch ein großes Bild.');
        ['spalten' => $s, 'zeilen' => $z, 'bilder' => $bilder] = self::belegen($p, $ziel);
        if ($bilder->isEmpty()) {
            throw new \DomainException('Es gibt noch keine freigegebenen Gästebilder.');
        }
        $n = $s * $z;
        $k = 2 * intdiv((int) floor(6000 / max($s, $z)), 2);
        $im = imagecreatetruecolor($s * $k, $z * $k);
        $gross = self::laden($ziel, 'lg');
        $je = $bilder->groupBy(fn ($m) => $m->mosaic_slot % $n)->map(fn ($g) => $g->sortBy('mosaic_slot')->values());
        $alle = $bilder->values();
        // Jedes Bild nur einmal öffnen, auch wenn es Lücken füllt
        $plaetze = [];
        for ($i = 0; $i < $n; $i++) {
            $g = $je[$i] ?? collect([$alle[($i * 7 + intdiv($i, $s)) % $alle->count()]]);
            foreach ($g->count() > 1 ? [0, 1, 2, 3] : [null] as $v) {
                $m = $g[$v === null ? 0 : $v % $g->count()];
                $plaetze[$m->id][] = [$i % $s * $k + ($v === null ? 0 : $v % 2 * $k / 2), intdiv($i, $s) * $k + ($v === null ? 0 : intdiv($v, 2) * $k / 2), $v === null ? $k : intdiv($k, 2)];
            }
        }
        foreach ($bilder as $m) {
            if (! isset($plaetze[$m->id]) || ! $t = self::laden($m, 'sm')) {
                continue;
            }
            $q = min(imagesx($t), imagesy($t));
            foreach ($plaetze[$m->id] as [$x, $y, $w]) {
                imagecopyresampled($im, $t, (int) $x, (int) $y, intdiv(imagesx($t) - $q, 2), intdiv(imagesy($t) - $q, 2), $w, $w, $q, $q);
            }
        }
        if ($gross) {
            $f = imagecreatetruecolor($s * $k, $z * $k);
            [$b, $h] = [imagesx($gross), imagesy($gross)];
            $v = $s / $z;
            [$sb, $sh] = $b / $h > $v ? [(int) ($h * $v), $h] : [$b, (int) ($b / $v)];
            imagecopyresampled($f, $gross, 0, 0, intdiv($b - $sb, 2), intdiv($h - $sh, 2), $s * $k, $z * $k, $sb, $sh);
            imagecopymerge($im, $f, 0, 0, 0, 0, $s * $k, $z * $k, 58);
        }
        imageresolution($im, 300, 300);
        imagejpeg($im, $datei, 91);
    }
}

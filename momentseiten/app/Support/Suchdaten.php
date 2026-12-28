<?php

namespace App\Support;

use App\Models\SearchTerm;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/** Liest CSV-Ausgaben von Suchdiensten. Fehlende Werte bleiben leer, Rohbegriffe bleiben unverändert erhalten. */
class Suchdaten
{
    public const ARTEN = ['beobachtet' => 'Beobachtet (Search Console, Bing)', 'schaetzung' => 'Schätzung eines Werkzeugs', 'vorschlag' => 'Vorschlag (Autovervollständigung, Fragen)', 'redaktion' => 'Redaktionelle Idee'];

    public const FELDER = ['raw' => 'Suchbegriff', 'page' => 'Zielseite', 'impressions' => 'Impressionen', 'clicks' => 'Klicks', 'position' => 'Position', 'volume_min' => 'Volumen (oder Spanne)', 'volume_max' => 'Volumen bis'];

    private const ALIAS = [
        'raw' => ['raw', 'query', 'suchanfrage', 'häufigste suchanfragen', 'top queries', 'keyword', 'begriff', 'suchbegriff'], 'page' => ['page', 'seite', 'url', 'landing page'],
        'impressions' => ['impressions', 'impressionen'], 'clicks' => ['clicks', 'klicks'], 'position' => ['position', 'avg. position', 'durchschnittl. position'],
        'volume_min' => ['volume_min', 'avg. monthly searches', 'durchschnittl. suchanfragen pro monat', 'volumen', 'volume'], 'volume_max' => ['volume_max'],
    ];

    /** @return array{0: list<string>, 1: list<list<?string>>} */
    public static function lesen(string $txt): array
    {
        $txt = str_starts_with($txt, "\xFF\xFE") ? mb_convert_encoding($txt, 'UTF-8', 'UTF-16') : $txt;
        $txt = mb_check_encoding($txt, 'UTF-8') ? $txt : mb_convert_encoding($txt, 'UTF-8', 'Windows-1252');
        $h = fopen('php://temp', 'r+b');
        fwrite($h, trim(preg_replace('/^\xEF\xBB\xBF/', '', $txt)));
        rewind($h);
        $first = (string) fgets($h);
        $sep = collect([',', ';', "\t"])->sortByDesc(fn ($s) => substr_count($first, $s))->first();
        rewind($h);
        $rows = [];
        while (($c = fgetcsv($h, null, $sep, escape: '')) !== false) {
            $rows[] = $c;
        }

        return [array_map(fn ($x) => trim((string) $x), array_shift($rows) ?? []), $rows];
    }

    /** @return array<string, int> Feld → Spaltennummer */
    public static function zuordnung(array $head): array
    {
        $map = [];
        foreach (self::ALIAS as $f => $names) {
            foreach ($head as $i => $h) {
                if (in_array(Str::lower($h), $names, true)) {
                    $map[$f] ??= $i;
                }
            }
        }

        return $map;
    }

    /** @return array{zeilen: list<array>, dubletten: int} */
    public static function aufbereiten(array $lines, array $map): array
    {
        if (! isset($map['raw'])) {
            throw new DomainException('Bitte die Spalte mit dem Suchbegriff zuordnen.');
        }
        $num = function (mixed $v, bool $dec = false) {
            $v = trim((string) $v);
            if ($v === '' || $v === '--') {
                return null;
            }

            return $dec ? (float) str_replace(',', '.', $v) : (ctype_digit($c = preg_replace('/[.,\s\x{00A0}]/u', '', $v)) ? (int) $c : null);
        };
        $rows = $seen = [];
        $dup = 0;
        foreach ($lines as $c) {
            $get = fn ($f) => isset($map[$f]) ? ($c[$map[$f]] ?? null) : null;
            $raw = mb_substr(trim((string) $get('raw')), 0, 250);
            if ($raw === '') {
                continue;
            }
            $page = $get('page') ? mb_substr((string) parse_url($get('page'), PHP_URL_PATH), 0, 250) : null;
            if (isset($seen[$k = Str::lower($raw).'|'.$page])) {
                $dup++;

                continue;
            }
            $seen[$k] = 1;
            $vol = (string) $get('volume_min');
            $range = preg_match('/^\s*([\d.,\s]+)\s*[–-]\s*([\d.,\s]+)$/u', $vol, $m) ? [$num($m[1]), $num($m[2])] : [$num($vol), $num($get('volume_max'))];
            $rows[] = ['raw' => $raw, 'normalized' => self::normalize($raw), 'page' => $page, 'impressions' => $num($get('impressions')), 'clicks' => $num($get('clicks')), 'position' => $num($get('position'), true), 'volume_min' => $range[0], 'volume_max' => $range[1]];
        }

        return ['zeilen' => $rows, 'dubletten' => $dup];
    }

    /** @return array{neu: int, aktualisiert: int} */
    public static function speichern(array $rows, string $quelle, string $art, ?string $zeitraum, ?string $datum, string $land = 'DE'): array
    {
        if (! isset(self::ARTEN[$art])) {
            throw new DomainException('Unbekannte Datenart.');
        }
        $batch = now()->format('YmdHis').'-'.Str::slug($quelle);
        $neu = 0;
        foreach ($rows as $r) {
            $neu += (int) SearchTerm::updateOrCreate(['raw' => $r['raw'], 'source' => $quelle, 'country' => $land, 'period' => $zeitraum, 'page' => $r['page']], $r + ['batch' => $batch, 'data_type' => $art, 'fetched_on' => Carbon::parse($datum ?: 'today')])->wasRecentlyCreated;
        }

        return ['neu' => $neu, 'aktualisiert' => count($rows) - $neu];
    }

    public static function normalize(string $t): string
    {
        $t = Str::lower(preg_replace('/[^\p{L}\p{N}\s-]/u', '', $t));
        $w = preg_split('/\s+/', trim(strtr($t, ['website' => 'webseite', 'homepage' => 'webseite', '-' => ' '])));
        sort($w);

        return implode(' ', array_unique($w));
    }

    /** Vergleicht zwei Zeiträume derselben Quelle. Nur beobachtete Daten, Fehlendes bleibt leer. */
    public static function vergleich(?string $quelle, ?string $neu, ?string $alt): array
    {
        $lade = fn ($z) => $z === null ? collect() : SearchTerm::where('data_type', 'beobachtet')->where('source', $quelle)->where('period', $z)->groupBy('raw')->selectRaw('raw, sum(impressions) as impressions, sum(clicks) as clicks, avg(position) as position')->get()->keyBy('raw');
        [$a, $b] = [$lade($neu), $lade($alt)];

        return $a->keys()->merge($b->keys())->unique()->map(fn ($k) => ['raw' => $k, 'neu' => $a[$k] ?? null, 'alt' => $b[$k] ?? null])->sortByDesc(fn ($x) => $x['neu']->impressions ?? 0)->take(200)->values()->all();
    }
}

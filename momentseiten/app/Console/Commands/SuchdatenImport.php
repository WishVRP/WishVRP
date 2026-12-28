<?php

namespace App\Console\Commands;

use App\Models\SearchTerm;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/** Importiert CSV-Ausgaben (Search Console, Bing, Keyword Planner …). Fehlende Werte bleiben leer. */
class SuchdatenImport extends Command
{
    protected $signature = 'suchdaten:import {datei} {--quelle= : z. B. gsc, bing, keyword-planner} {--art=beobachtet : beobachtet|schaetzung|vorschlag|redaktion} {--zeitraum= : z. B. 2026-10..2026-12} {--datum= : Abrufdatum} {--land=DE} {--map=* : eigene Zuordnung feld=Spalte} {--vorschau : nur anzeigen}';

    protected $description = 'Suchdaten aus CSV mit Feldzuordnung und Dublettenerkennung einlesen';

    private const ALIAS = [
        'raw' => ['raw', 'query', 'suchanfrage', 'häufigste suchanfragen', 'top queries', 'keyword', 'begriff', 'suchbegriff'], 'page' => ['page', 'seite', 'url', 'landing page'],
        'impressions' => ['impressions', 'impressionen'], 'clicks' => ['clicks', 'klicks'], 'position' => ['position', 'avg. position', 'durchschnittl. position'],
        'volume_min' => ['volume_min', 'avg. monthly searches', 'durchschnittl. suchanfragen pro monat', 'volumen', 'volume'], 'volume_max' => ['volume_max'],
    ];

    public function handle(): int
    {
        if (! is_file($this->argument('datei')) || ! $this->option('quelle') || ! in_array($this->option('art'), ['beobachtet', 'schaetzung', 'vorschlag', 'redaktion'], true)) {
            $this->error('Bitte Datei, --quelle und eine gültige --art angeben.');

            return 1;
        }
        $txt = file_get_contents($this->argument('datei'));
        $txt = str_starts_with($txt, "\xFF\xFE") ? mb_convert_encoding($txt, 'UTF-8', 'UTF-16') : $txt;
        $lines = preg_split('/\R/', trim(preg_replace('/^\xEF\xBB\xBF/', '', $txt)));
        $sep = collect([',', ';', "\t"])->sortByDesc(fn ($s) => substr_count($lines[0], $s))->first();
        $head = array_map('trim', str_getcsv(array_shift($lines), $sep, escape: ''));
        $map = [];
        foreach (self::ALIAS as $field => $names) {
            foreach ($head as $i => $h) {
                if (in_array(Str::lower($h), $names, true)) {
                    $map[$field] ??= $i;
                }
            }
        }
        foreach ($this->option('map') as $x) {
            [$f, $c] = explode('=', $x, 2) + [1 => ''];
            $i = array_search($c, $head, true);
            if ($i === false || ! isset(self::ALIAS[$f])) {
                $this->error("Zuordnung $x passt nicht.");

                return 1;
            }
            $map[$f] = $i;
        }
        if (! isset($map['raw'])) {
            $this->error('Keine Spalte für den Suchbegriff gefunden. Mit --map=raw=Spaltenname zuordnen. Spalten: '.implode(' | ', $head));

            return 1;
        }
        $this->table(['Feld', 'Spalte'], collect($map)->map(fn ($i, $f) => [$f, $head[$i]])->all());
        $num = function (?string $v, bool $dec = false) {
            $v = trim((string) $v);
            if ($v === '' || $v === '--') {
                return null;
            }

            return $dec ? (float) str_replace(',', '.', $v) : (ctype_digit($c = preg_replace('/[.,\s\x{00A0}]/u', '', $v)) ? (int) $c : null);
        };
        $rows = $seen = [];
        $dup = 0;
        foreach ($lines as $l) {
            $c = str_getcsv($l, $sep, escape: '');
            $get = fn ($f) => isset($map[$f]) ? ($c[$map[$f]] ?? null) : null;
            $raw = trim((string) $get('raw'));
            if ($raw === '') {
                continue;
            }
            $page = $get('page') ? (string) parse_url($get('page'), PHP_URL_PATH) : null;
            if (isset($seen[$k = Str::lower($raw).'|'.$page])) {
                $dup++;

                continue;
            }
            $seen[$k] = 1;
            $vol = (string) $get('volume_min');
            $range = preg_match('/^\s*([\d.,\s]+)\s*[–-]\s*([\d.,\s]+)$/u', $vol, $m) ? [$num($m[1]), $num($m[2])] : [$num($vol), $num($get('volume_max'))];
            $rows[] = ['raw' => $raw, 'normalized' => self::normalize($raw), 'page' => $page, 'impressions' => $num($get('impressions')), 'clicks' => $num($get('clicks')), 'position' => $num($get('position'), true), 'volume_min' => $range[0], 'volume_max' => $range[1]];
        }
        $this->table(['Begriff', 'Normalisiert', 'Volumen', 'Impr.', 'Klicks'], array_map(fn ($r) => [$r['raw'], $r['normalized'], $r['volume_min'], $r['impressions'], $r['clicks']], array_slice($rows, 0, 10)));
        $this->line(count($rows)." Zeilen, $dup Dubletten in der Datei.");
        if ($this->option('vorschau')) {
            return 0;
        }
        $batch = now()->format('YmdHis').'-'.$this->option('quelle');
        $new = 0;
        foreach ($rows as $r) {
            $t = SearchTerm::updateOrCreate(['raw' => $r['raw'], 'source' => $this->option('quelle'), 'country' => $this->option('land'), 'period' => $this->option('zeitraum'), 'page' => $r['page']],
                $r + ['batch' => $batch, 'data_type' => $this->option('art'), 'fetched_on' => Carbon::parse($this->option('datum') ?? 'today')]);
            $new += (int) $t->wasRecentlyCreated;
        }
        $this->info("$new neu, ".(count($rows) - $new).' aktualisiert.');

        return 0;
    }

    public static function normalize(string $t): string
    {
        $t = Str::lower(preg_replace('/[^\p{L}\p{N}\s-]/u', '', $t));
        $t = strtr($t, ['website' => 'webseite', 'homepage' => 'webseite', '-' => ' ']);
        $w = preg_split('/\s+/', trim($t));
        sort($w);

        return implode(' ', array_unique($w));
    }
}

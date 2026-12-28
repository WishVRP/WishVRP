<?php

namespace App\Console\Commands;

use App\Support\Suchdaten;
use Illuminate\Console\Command;

/** Wiederholbarer Import von CSV-Ausgaben (Search Console, Bing, Keyword Planner …). */
class SuchdatenImport extends Command
{
    protected $signature = 'suchdaten:import {datei} {--quelle= : z. B. gsc, bing, keyword-planner} {--art=beobachtet : beobachtet|schaetzung|vorschlag|redaktion} {--zeitraum= : z. B. 2026-10..2026-12} {--datum= : Abrufdatum} {--land=DE} {--map=* : eigene Zuordnung feld=Spalte} {--vorschau : nur anzeigen}';

    protected $description = 'Suchdaten aus CSV mit Feldzuordnung und Dublettenerkennung einlesen';

    public function handle(): int
    {
        if (! is_file($this->argument('datei')) || ! $this->option('quelle') || ! isset(Suchdaten::ARTEN[$this->option('art')])) {
            $this->error('Bitte Datei, --quelle und eine gültige --art angeben.');

            return 1;
        }
        [$head, $lines] = Suchdaten::lesen(file_get_contents($this->argument('datei')));
        $map = Suchdaten::zuordnung($head);
        foreach ($this->option('map') as $x) {
            [$f, $c] = explode('=', $x, 2) + [1 => ''];
            $i = array_search($c, $head, true);
            if ($i === false || ! isset(Suchdaten::FELDER[$f])) {
                $this->error("Zuordnung $x passt nicht. Spalten: ".implode(' | ', $head));

                return 1;
            }
            $map[$f] = $i;
        }
        if (! isset($map['raw'])) {
            $this->error('Keine Spalte für den Suchbegriff gefunden. Mit --map=raw=Spaltenname zuordnen. Spalten: '.implode(' | ', $head));

            return 1;
        }
        $this->table(['Feld', 'Spalte'], collect($map)->map(fn ($i, $f) => [Suchdaten::FELDER[$f], $head[$i]])->all());
        ['zeilen' => $rows, 'dubletten' => $dup] = Suchdaten::aufbereiten($lines, $map);
        $this->table(['Begriff', 'Normalisiert', 'Volumen', 'Impr.', 'Klicks'], array_map(fn ($r) => [$r['raw'], $r['normalized'], $r['volume_min'], $r['impressions'], $r['clicks']], array_slice($rows, 0, 10)));
        $this->line(count($rows)." Zeilen, $dup Dubletten in der Datei.");
        if (! $this->option('vorschau')) {
            $n = Suchdaten::speichern($rows, $this->option('quelle'), $this->option('art'), $this->option('zeitraum'), $this->option('datum'), $this->option('land'));
            $this->info("{$n['neu']} neu, {$n['aktualisiert']} aktualisiert.");
        }

        return 0;
    }
}

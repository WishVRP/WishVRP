<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Process;

/** Ersetzt eigene Kompositionen durch lizenzgeprüfte Fotos. Ohne vollständigen Nachweis kein Import. */
class BilderImport extends Command
{
    protected $signature = 'bilder:import {motiv : Schlüssel aus resources/motive, z. B. fest} {datei} {--original-url=} {--urheber=} {--lizenz=} {--lizenz-url=} {--geprueft= : JJJJ-MM-TT} {--personen=nein : nein|ja – erkennbare Personen} {--alt=} {--attribution=}';

    protected $description = 'Foto für ein Motiv übernehmen, zuschneiden und im Bildregister dokumentieren';

    public function handle(): int
    {
        $m = $this->argument('motiv');
        $f = $this->argument('datei');
        $o = $this->options();
        $fehlt = array_filter(['original-url', 'urheber', 'lizenz', 'lizenz-url', 'geprueft', 'alt'], fn ($k) => blank($o[$k]));
        if ($fehlt || ! is_file(public_path("motive/$m-1600.webp")) || ! is_file($f)) {
            $this->error('Abgebrochen. '.($fehlt ? 'Es fehlen: --'.implode(', --', $fehlt) : 'Motiv oder Datei unbekannt.'));

            return 1;
        }
        if ($o['personen'] === 'ja' && in_array($m, ['fenster', 'horizont', 'blueten', 'album'], true)) {
            $this->error('Erkennbare Stockpersonen sind im Gedenkbereich ausgeschlossen.');

            return 1;
        }
        [$w] = getimagesize($f) ?: [0];
        if ($w < 1600) {
            $this->error('Das Bild ist schmaler als 1600 Pixel.');

            return 1;
        }
        foreach ([800, 1600] as $b) {
            foreach (['webp', 'jpg'] as $ext) {
                Process::run(['convert', $f, '-auto-orient', '-strip', '-resize', "{$b}x", '-quality', '80', public_path("motive/$m-$b.$ext")])->throw();
            }
        }
        $reg = json_decode(file_get_contents(base_path('assets/credits.json')), true);
        $reg['bilder'] = array_values(array_filter($reg['bilder'], fn ($b) => $b['motiv'] !== $m));
        $reg['bilder'][] = ['motiv' => $m, 'art' => 'foto', 'original_url' => $o['original-url'], 'urheber' => $o['urheber'], 'lizenz' => $o['lizenz'], 'lizenz_url' => $o['lizenz-url'], 'geprueft_am' => $o['geprueft'], 'nutzung' => 'Marketing und Vorlagen', 'erkennbare_personen' => $o['personen'] === 'ja', 'alt' => $o['alt'], 'attribution' => $o['attribution']];
        file_put_contents(base_path('assets/credits.json'), json_encode($reg, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)."\n");
        $this->info("Motiv $m ersetzt und dokumentiert.");

        return 0;
    }
}

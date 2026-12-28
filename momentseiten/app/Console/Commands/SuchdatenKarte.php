<?php

namespace App\Console\Commands;

use App\Models\Article;
use App\Models\SearchTerm;
use App\Support\Pricing;
use App\Support\Suchdaten;
use Illuminate\Console\Command;

/** Erzeugt docs/research/keyword-map.csv neu: Startthemen als Hypothesen, dazu alle importierten Suchdaten. Fehlende Werte bleiben leer. */
class SuchdatenKarte extends Command
{
    protected $signature = 'suchdaten:karte {--ziel=docs/research/keyword-map.csv}';

    protected $description = 'Keyword-Karte aus Startthemen und importierten Suchdaten aktualisieren';

    private const KOPF = ['originalbegriff', 'quelle', 'datenart', 'datum', 'land', 'zeitraum', 'volumen_von', 'volumen_bis', 'impressionen', 'klicks', 'position', 'intent', 'cluster', 'ziel_url', 'seitenstatus', 'primaerthema', 'nebenfragen', 'angebot', 'cta', 'prioritaet', 'begruendung'];

    public function handle(): int
    {
        $themen = array_map(fn ($z) => str_getcsv($z, '|', '"', ''), file(base_path('docs/research/startthemen.csv'), FILE_IGNORE_NEW_LINES));
        $kopf = array_shift($themen);
        $artikel = Article::where('status', 'published')->get()->keyBy('path');
        $produkte = Pricing::products();
        $zeilen = $ziele = [];
        foreach ($themen as $t) {
            $t = array_combine($kopf, $t);
            $a = $artikel->get($t['url']);
            $teile = explode('/', trim($t['url'], '/'));
            $beitrag = (int) ($produkte->get($t['angebot'])['preis'] ?? 0);
            // Priorität 1 bis 3 aus Kaufnähe und Preis des passenden Angebots. Volumen fließt erst ein, wenn echte Daten vorliegen.
            $punkte = (int) $t['kaufnaehe'] + ($beitrag >= 7999 ? 1 : 0) + ($t['aufwand'] === 'mittel' ? -1 : 0);
            $basis = ['intent' => $t['intent'], 'cluster' => $teile[0].(isset($teile[1], $teile[2]) ? '/'.$teile[1] : ''), 'ziel_url' => $t['url'], 'seitenstatus' => $t['aufwand'] === 'erledigt' ? 'veröffentlicht' : 'geplant',
                'primaerthema' => $a->h1 ?? $a->title ?? '', 'nebenfragen' => $t['nebenfragen'], 'angebot' => $t['angebot'], 'cta' => $a->meta['cta'] ?? '', 'prioritaet' => $punkte >= 5 ? 1 : ($punkte >= 3 ? 2 : 3), 'begruendung' => $t['begruendung']];
            foreach (array_map(trim(...), explode(';', $t['begriffe'])) as $b) {
                $ziele[Suchdaten::normalize($b)] ??= $basis;
                $zeilen[] = ['originalbegriff' => $b, 'quelle' => 'Redaktion', 'datenart' => 'Hypothese', 'datum' => '2026-12-28', 'land' => 'DE'] + $basis;
            }
        }
        foreach (SearchTerm::orderBy('raw')->get() as $s) {
            $ziel = $ziele[$s->normalized] ?? collect($ziele)->firstWhere('ziel_url', $s->page) ?? [];
            $zeilen[] = ['originalbegriff' => $s->raw, 'quelle' => $s->source, 'datenart' => Suchdaten::ARTEN[$s->data_type] ?? $s->data_type, 'datum' => $s->fetched_on->toDateString(), 'land' => $s->country, 'zeitraum' => $s->period, 'volumen_von' => $s->volume_min, 'volumen_bis' => $s->volume_max,
                'impressionen' => $s->impressions, 'klicks' => $s->clicks, 'position' => $s->position] + $ziel;
        }
        $h = fopen(base_path($this->option('ziel')), 'wb');
        fputcsv($h, self::KOPF, ';', '"', '');
        foreach ($zeilen as $z) {
            // Führende Formelzeichen entschärfen: Suchbegriffe stammen von außen und werden in Tabellenprogrammen geöffnet.
            fputcsv($h, array_map(fn ($k) => preg_replace('/^([=+\-@])/', "'$1", (string) ($z[$k] ?? '')), self::KOPF), ';', '"', '');
        }
        fclose($h);
        $doppelt = collect($zeilen)->where('datenart', 'Hypothese')->groupBy(fn ($z) => Suchdaten::normalize($z['originalbegriff']))->filter(fn ($g) => $g->pluck('ziel_url')->unique()->count() > 1);
        $doppelt->each(fn ($g, $k) => $this->warn("Mehrere Ziele für „{$k}“: ".$g->pluck('ziel_url')->unique()->implode(', ')));
        $fehlt = collect($themen)->filter(fn ($t) => $t[5] === 'erledigt' && ! preg_match('#^/(tools|eventvault|evermemory)/#', $t[0]) && ! $artikel->has($t[0]));
        $fehlt->each(fn ($t) => $this->warn("Als erledigt geführt, aber keine veröffentlichte Seite: $t[0]"));
        $this->info(count($zeilen).' Zeilen, '.count($themen).' Themen, '.$doppelt->count().' konkurrierende Begriffe.');

        return $doppelt->isEmpty() && $fehlt->isEmpty() ? 0 : 1;
    }
}

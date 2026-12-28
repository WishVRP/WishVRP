<?php

namespace App\Console\Commands;

use App\Models\Article;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

/** Liest content/**.md (Kopfdaten + Markdown) ein. In der Verwaltung geänderte Artikel bleiben unangetastet. */
class InhalteSync extends Command
{
    protected $signature = 'inhalte:sync {--force : auch in der Verwaltung geänderte Artikel überschreiben}';

    protected $description = 'Redaktionelle Seiten aus content/ in die Datenbank übernehmen';

    public function handle(): int
    {
        $n = 0;
        foreach (File::allFiles(base_path('content')) as $f) {
            if ($f->getExtension() !== 'md' || ! preg_match('/^---\n(.*?)\n---\n(.*)$/s', $f->getContents(), $m)) {
                continue;
            }
            $h = [];
            foreach (explode("\n", $m[1]) as $l) {
                [$k, $v] = array_map('trim', explode(':', $l, 2)) + [1 => ''];
                $h[$k] = $v;
            }
            [$body, $faq] = self::faq($m[2]);
            $path = $h['pfad'];
            $row = ['brand' => ($h['bereich'] ?? '') ?: null, 'title' => $h['title'], 'h1' => $h['h1'], 'description' => $h['description'], 'answer' => $h['antwort'], 'body' => $body, 'faq' => $faq,
                'meta' => array_filter(['cta' => $h['cta'] ?? null, 'ziel' => $h['ziel'] ?? null, 'hub' => ! empty($h['hub']), 'links' => array_values(array_filter(array_map('trim', explode(',', $h['links'] ?? '')))), 'werkzeug' => $h['werkzeug'] ?? null, 'thema' => $h['thema'] ?? null, 'quellen' => array_values(array_filter(array_map('trim', explode(';;', $h['quellen'] ?? ''))))]),
                'status' => $h['status'] ?? 'published', 'author' => $h['autor'] ?? 'Redaktion Momentseiten', 'reviewed_on' => $h['geprueft'] ?? null, 'content_changed_on' => $h['geaendert'] ?? null];
            $hash = hash('sha256', $f->getContents());
            $a = Article::firstOrNew(['path' => $path]);
            if ($a->exists && $a->source_hash === 'verwaltung' && ! $this->option('force')) {
                $this->warn("Übersprungen (in der Verwaltung geändert): $path");

                continue;
            }
            $a->fill($row + ['source_hash' => $hash])->save();
            $n++;
        }
        $this->info("$n Seiten übernommen.");

        return 0;
    }

    /** Abschnitt „## Häufige Fragen“ mit ### Frage / Antwort wird strukturiert abgelegt. */
    private static function faq(string $md): array
    {
        if (! preg_match('/^## Häufige Fragen\n(.*)$/ms', $md, $m)) {
            return [trim($md), []];
        }
        $faq = [];
        foreach (preg_split('/^### /m', $m[1], -1, PREG_SPLIT_NO_EMPTY) as $b) {
            if (trim($b) !== '') {
                [$q, $a] = explode("\n", trim($b), 2) + [1 => ''];
                $faq[] = ['q' => trim($q), 'a' => trim($a)];
            }
        }

        return [trim(str_replace($m[0], '', $md)), $faq];
    }
}

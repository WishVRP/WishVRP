<?php

namespace App\Http\Controllers;

use App\Models\Article;

class SeoController extends Controller
{
    /** Suchzugriff auf öffentliche Seiten ist erlaubt, Trainingszugriff separat steuerbar. Kein Ersatz für Zugriffsschutz. */
    public function robots()
    {
        if (! app()->isProduction()) {
            return $this->text("# Testumgebung\nUser-agent: *\nDisallow: /\n");
        }
        $private = "Disallow: /admin\nDisallow: /konto\nDisallow: /kasse/\nDisallow: /editor/\nDisallow: /projekt/\nDisallow: /auftrag/\n";
        $t = "User-agent: *\n$private\n";
        if (! config('marke.crawler.training_erlauben')) {
            foreach (['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Applebot-Extended', 'Meta-ExternalAgent', 'Bytespider'] as $b) {
                $t .= "User-agent: $b\n";
            }
            $t .= "Disallow: /\n\n";
        }

        return $this->text($t.'Sitemap: '.url('/sitemap.xml')."\n");
    }

    private function text(string $t) { return response($t, 200, ['Content-Type' => 'text/plain; charset=UTF-8']); }

    public const STATIC = [
        'allgemein' => ['/', '/tools/', '/tools/fotoaufgaben-generator/', '/tools/bingo-generator/', '/tools/qr-tischkarten/', '/tools/lebensgeschichte-vorlage/', '/kontakt/', '/partner/bewerben/'],
        'eventvault' => ['/eventvault/', '/eventvault/beispiele/', '/eventvault/mosaik/', '/eventvault/lichtermeer/', '/eventvault/zeitreise/', '/eventvault/funktionen/', '/eventvault/designs/', '/eventvault/ablauf/', '/eventvault/preise/', '/eventvault/hilfe/', '/eventvault/gestaltungsservice/'],
        'evermemory' => ['/evermemory/', '/evermemory/beispiele/', '/evermemory/dinge-die-erzaehlen/', '/evermemory/funktionen/', '/evermemory/designs/', '/evermemory/ablauf/', '/evermemory/preise/', '/evermemory/hilfe/', '/evermemory/gestaltungsservice/'],
    ];

    public function index()
    {
        return response()->view('seo.index', ['namen' => array_keys(self::STATIC)], 200, ['Content-Type' => 'application/xml']);
    }

    public function sitemap(string $name)
    {
        abort_unless(isset(self::STATIC[$name]), 404);
        $rows = array_map(fn ($p) => [$p, null], self::STATIC[$name]);
        foreach (Article::where('status', 'published')->where(fn ($q) => $name === 'allgemein' ? $q->whereNull('brand') : $q->where('brand', $name))->orderBy('path')->get() as $a) {
            $rows[] = [$a->path, $a->content_changed_on?->toDateString()];
        }

        return response()->view('seo.sitemap', ['rows' => $rows], 200, ['Content-Type' => 'application/xml']);
    }
}

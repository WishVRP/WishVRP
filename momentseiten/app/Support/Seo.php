<?php

namespace App\Support;

use App\Models\Article;

class Seo
{
    public function __construct(public string $title, public string $description, public string $path, public ?string $brand = null, public bool $index = true, public ?Article $article = null) {}

    public function url(): string { return url('/').$this->path; }

    /** @return list<array{0:string,1:string}> */
    public function crumbs(): array
    {
        $names = ['eventvault' => 'EventVault', 'evermemory' => 'EverMemory', 'hochzeit' => 'Hochzeit', 'fotos' => 'Hochzeitsfotos', 'spiele' => 'Spiele', 'events' => 'Feiern', 'gedenkseite' => 'Gedenkseite', 'qr-code-grabstein' => 'QR-Code am Grab', 'tools' => 'Werkzeuge', 'partner' => 'Partner'];
        $c = [['Momentseiten', '/']];
        $parts = explode('/', trim($this->path, '/'));
        $cur = '/';
        foreach ($parts as $i => $p) {
            $cur .= $p.'/';
            $last = $i === count($parts) - 1;
            if ($p !== '' && ($last || isset($names[$p]))) {
                $c[] = [$last ? ($this->article?->h1 ?? $names[$p] ?? preg_split('/ [–:] /u', $this->title)[0]) : $names[$p], $cur];
            }
        }

        return $c;
    }

    public function jsonLd(): array
    {
        $abs = fn ($p) => url('/').$p;
        $org = ['@type' => 'Organization', '@id' => $abs('/#organisation'), 'name' => config('marke.name'), 'url' => $abs('/'), 'logo' => $abs('/brand/momentseiten-logo.png'), 'slogan' => config('marke.claim')];
        $g = [$org];
        if ($this->path === '/') {
            $g[] = ['@type' => 'WebSite', '@id' => $abs('/#website'), 'name' => config('marke.name'), 'url' => $abs('/'), 'inLanguage' => 'de-DE', 'publisher' => ['@id' => $abs('/#organisation')]];
        } else {
            $g[] = ['@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn ($c, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $c[0], 'item' => $abs($c[1])], $this->crumbs(), array_keys($this->crumbs()))];
        }
        if ($this->article) {
            $g[] = array_filter(['@type' => 'Article', 'headline' => $this->article->h1, 'description' => $this->description, 'mainEntityOfPage' => $this->url(), 'inLanguage' => 'de-DE', 'dateModified' => $this->article->content_changed_on?->toDateString(), 'author' => ['@id' => $abs('/#organisation')], 'publisher' => ['@id' => $abs('/#organisation')]]);
        }
        if (preg_match('~^/(eventvault|evermemory)/preise/$~', $this->path, $m)) {
            // Angebote aus derselben Preisliste wie die Kasse; ohne Verkaufsfreigabe keine Offer-Angaben
            $offers = Pricing::products($m[1], ['paket', 'service', 'spiel'])->filter(fn ($p) => Pricing::buyable($p));
            $app = ['@type' => 'SoftwareApplication', 'name' => config("marke.bereiche.$m[1].name"), 'applicationCategory' => 'LifestyleApplication', 'operatingSystem' => 'Webbrowser'];
            if (LaunchGate::canSell()) {
                $app['offers'] = $offers->map(fn ($p) => ['@type' => 'Offer', 'name' => $p['name'], 'price' => number_format($p['preis'] / 100, 2, '.', ''), 'priceCurrency' => 'EUR', 'url' => $this->url()])->values()->all();
            }
            $g[] = $app;
        }

        return ['@context' => 'https://schema.org', '@graph' => $g];
    }
}

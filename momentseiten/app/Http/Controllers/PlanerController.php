<?php

namespace App\Http\Controllers;

use App\Models\Inquiry;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\ServiceMail;
use App\Services\Access;
use App\Support\Pricing;
use App\Support\Sections;
use App\Support\Seo;
use App\Support\Track;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

/** Geführter Konfigurator: fragt Schritt für Schritt und mündet in Editor, Designanfrage oder Beratung. */
class PlanerController extends Controller
{
    public const WEGE = ['selbst', 'design', 'beratung'];

    /** Welche Funktion welchen Baustein der Seite ein- oder ausblendet. */
    private const BAUSTEIN = ['rsvp' => 'rueckmeldung', 'ablauf' => 'ablauf', 'gaestebuch' => 'gaestebuch', 'gastuploads' => 'mitmachen', 'fotoaufgaben' => 'mitmachen', 'kondolenzbuch' => 'kondolenz', 'kerzen' => 'kerzen', 'zeitleiste' => 'zeitleiste', 'familienbeitraege' => 'familie', 'stammbaum' => 'stammbaum'];

    public function show(Request $r, string $brand)
    {
        $ev = $brand === 'eventvault';

        return view('planer.seite', ['brand' => $brand, 'ev' => $ev, 'seo' => new Seo($ev ? 'Feier Schritt für Schritt planen' : 'Gedenkseite Schritt für Schritt', $ev ? 'Der geführte Planer fragt nach Anlass, Datum, Gästen und Farben und schlägt Funktionen und Paket vor. Danach selbst gestalten oder gestalten lassen.' : 'Der geführte Planer fragt in ruhigen Schritten, was die Gedenkseite zeigen soll. Danach gestalten Sie selbst oder überlassen uns die Gestaltung.', "/$brand/planen/", $brand, false),
            'anlass' => $r->query('anlass'), 'weg' => $r->query('weg')]);
    }

    public function store(Request $r, string $brand)
    {
        $ev = $brand === 'eventvault';
        $weg = $r->input('weg');
        $kontakt = $weg === 'selbst' ? 'nullable' : 'required';
        $d = $r->validate([
            'weg' => 'required|in:'.implode(',', self::WEGE),
            'anlass' => ['required', fn ($a, $x, $f) => (config("vorlagen.anlaesse.$x")[0] ?? null) === $brand || $f('Bitte wählen Sie einen Anlass.')],
            'titel' => 'required|string|max:120', 'datum' => 'nullable|date|after:1900-01-01|before:2100-01-01', 'gaeste' => 'nullable|integer|between:1,5000', 'ort' => 'nullable|string|max:300', 'daten' => 'nullable|string|max:120', 'wofuer' => 'nullable|array|max:8', 'wofuer.*' => 'string|max:40',
            'funktionen' => 'nullable|array|max:40', 'funktionen.*' => 'in:'.implode(',', array_keys(config("planer.$brand.funktionen"))),
            'vorlage' => ['required', fn ($a, $x, $f) => (config("vorlagen.vorlagen.$x")['bereich'] ?? null) === $brand || $f('Bitte wählen Sie eine Vorlage.')],
            'papier' => 'nullable|regex:/^#[0-9a-fA-F]{6}$/', 'akzent' => 'nullable|regex:/^#[0-9a-fA-F]{6}$/', 'tinte' => 'nullable|regex:/^#[0-9a-fA-F]{6}$/',
            'text' => 'nullable|string|max:10000', 'wuensche' => 'nullable|string|max:4000',
            'name' => "$kontakt|string|max:120", 'email' => "$kontakt|email|max:190", 'telefon' => ($weg === 'beratung' ? 'required' : 'nullable').'|string|max:40', 'erreichbar' => 'nullable|string|max:120', 'website' => 'nullable|max:0',
        ], ['titel.required' => $ev ? 'Bitte gebt der Feier einen Namen.' : 'Bitte tragen Sie einen Namen ein.', 'telefon.required' => 'Für einen Rückruf brauchen wir eine Telefonnummer.']);
        $d['funktionen'] = array_values(array_unique($d['funktionen'] ?? []));

        [$anfrage, $p] = DB::transaction(function () use ($r, $brand, $d, $weg, $ev) {
            $p = EditorController::draft($r, $brand, $d['anlass'], $d['vorlage'], $d['titel'], 'site', $d['datum'] ?? null);
            $p->update(['content' => self::anwenden($p, $d)] + ($p->owner_id || $weg === 'selbst' ? [] : ['delete_after' => now()->addDays(60)]));
            $s = null;
            if ($weg === 'design') {
                $s = ServiceOrder::create(['public_id' => Str::lower(Str::random(24)), 'token_hash' => $p->draft_token_hash ?? hash('sha256', Str::random(40)), 'project_id' => $p->id, 'product' => $ev ? 'ev-service' : 'em-service',
                    'briefing' => array_filter(['titel' => $d['titel'], 'anlass' => $d['anlass'], 'kontakt' => $d['name'], 'email' => $d['email'], 'telefon' => $d['telefon'] ?? null, 'termin' => $d['datum'] ?? null, 'stil' => $d['vorlage'],
                        'farben' => array_values(array_filter([$d['papier'] ?? null, $d['akzent'] ?? null, $d['tinte'] ?? null])), 'texte' => $d['text'] ?? null, 'wuensche' => $d['wuensche'] ?? null, 'module' => array_values(array_unique(array_filter(array_map(fn ($f) => self::BAUSTEIN[$f] ?? null, $d['funktionen']))))])]);
            }
            $a = Inquiry::create(['public_id' => Str::lower(Str::random(24)), 'kind' => $weg, 'brand' => $brand, 'occasion' => $d['anlass'], 'name' => $d['name'] ?? null, 'email' => $d['email'] ?? null, 'phone' => $d['telefon'] ?? null, 'project_id' => $p->id, 'service_order_id' => $s?->id,
                'details' => array_filter(array_diff_key($d, array_flip(['weg', 'anlass', 'name', 'email', 'telefon', 'website'])), fn ($x) => filled($x)) + ['paket' => self::paket($brand, $d['funktionen'], (int) ($d['gaeste'] ?? 0))['key']]]);

            return [$a, $p];
        });
        $r->session()->push('anfragen', $anfrage->public_id);
        Track::event($weg === 'selbst' ? 'editorstart' : 'briefing', $brand, 'planer');
        if ($weg !== 'selbst') {
            self::melden($anfrage);
        }
        $ziel = $weg === 'selbst' ? route('editor', $p) : url("/anfrage/$anfrage->public_id");

        return $r->expectsJson() ? response()->json(['weiter' => $ziel, 'upload' => url("/projekt/$p->public_id/upload"), 'fertig' => url("/anfrage/$anfrage->public_id/bilder")]) : redirect($ziel);
    }

    /** Übernimmt Auswahl, Farben und Texte in den Entwurf, damit niemand etwas doppelt eintippt. */
    private static function anwenden(Project $p, array $d): array
    {
        $c = $p->content;
        foreach (['papier', 'akzent', 'tinte'] as $k) {
            $c['theme'][$k] = $d[$k] ?? $c['theme'][$k];
        }
        if (Sections::contrast($c['theme']['papier'], $c['theme']['tinte']) < 4.5) {
            // Unlesbare Kombinationen gar nicht erst entstehen lassen
            $c['theme']['tinte'] = Sections::contrast($c['theme']['papier'], '#1F1B18') >= 4.5 ? '#1F1B18' : '#FFFFFF';
        }
        if (filled($d['daten'] ?? null)) {
            $c['cover']['datum'] = $d['daten'];
        }
        $c['cover']['ort'] = Str::limit($d['ort'] ?? '', 80, '');
        $will = collect($d['funktionen'])->map(fn ($f) => self::BAUSTEIN[$f] ?? null)->filter()->unique();
        foreach ($c['sections'] as &$s) {
            if (in_array($s['type'], self::BAUSTEIN, true)) {
                $s['hidden'] = ! $will->contains($s['type']);
            }
            if (in_array($s['type'], ['text', 'leben'], true)) {
                $s['data']['text'] = $d['text'] ?? '';
            } elseif ($s['type'] === 'anreise') {
                $s['data']['adresse'] = $d['ort'] ?? '';
            }
        }
        unset($s);
        foreach ($will->diff(array_column($c['sections'], 'type')) as $typ) {
            $c['sections'][] = ['id' => Str::lower(Str::random(8)), 'type' => $typ, 'title' => Sections::all()[$typ]['name'], 'hidden' => false, 'data' => []];
        }

        return $c;
    }

    /** Kleinstes Paket, das alle gewünschten Funktionen und die Gästezahl abdeckt. */
    public static function paket(string $brand, array $funktionen, int $gaeste = 0): array
    {
        /** @var Collection<string, array> $pakete */
        $pakete = Pricing::products($brand, 'paket')->sortBy('rang');

        return $pakete->first(fn ($p) => ! array_diff($funktionen, $p['features']) && $gaeste <= $p['limits']['gaeste']) ?? $pakete->last();
    }

    private function eigene(Request $r, string $id): Inquiry
    {
        abort_unless(in_array($id, $r->session()->get('anfragen', []), true), 404);

        return Inquiry::with(['project', 'serviceOrder'])->where('public_id', $id)->firstOrFail();
    }

    /** Hochgeladene Bilder zuordnen: das erste wird Titelbild, der Rest füllt die Galerie. */
    public function pictures(Request $r, string $anfrage)
    {
        $a = $this->eigene($r, $anfrage);
        $p = $a->project ?? abort(404);
        Access::authorize('edit', $p);
        $d = $r->validate(['fotos' => 'required|array|max:30', 'fotos.*' => 'string|max:40', 'titelbild' => 'nullable|string|max:40']);
        $ids = array_values(array_intersect($d['fotos'], $p->media()->pluck('public_id')->all()));
        $titel = in_array($d['titelbild'] ?? null, $ids, true) ? $d['titelbild'] : ($ids[0] ?? null);
        $c = $p->content;
        $c['cover']['bild'] = $titel;
        foreach ($c['sections'] as &$s) {
            if ($s['type'] === 'galerie') {
                $s['data']['bilder'] = array_values(array_diff($ids, [$titel]));
            }
        }
        $p->update(['content' => $c, 'content_version' => $p->content_version + 1]);
        $a->update(['details' => ['fotos' => $ids, 'titelbild' => $titel] + $a->details]);
        $a->serviceOrder?->update(['briefing' => ['fotos' => $ids, 'titelbild' => $titel] + $a->serviceOrder->briefing]);

        return response()->json(['ok' => true]);
    }

    public function done(Request $r, string $anfrage)
    {
        $a = $this->eigene($r, $anfrage);

        return view('planer.danke', ['a' => $a, 'brand' => $a->brand, 'ev' => $a->brand !== 'evermemory', 'paket' => isset($a->details['paket']) ? Pricing::products()->get($a->details['paket']) : null]);
    }

    /** Frage oder Rückrufbitte von den Bereichsseiten. */
    public function contact(Request $r)
    {
        $ruf = $r->input('art') === 'rueckruf';
        $d = $r->validate(['art' => 'required|in:frage,rueckruf', 'bereich' => 'nullable|in:eventvault,evermemory', 'name' => 'required|string|max:120', 'email' => ($ruf ? 'nullable' : 'required').'|email|max:190', 'telefon' => ($ruf ? 'required' : 'nullable').'|string|max:40', 'erreichbar' => 'nullable|string|max:120', 'nachricht' => ($ruf ? 'nullable' : 'required').'|string|max:5000', 'website' => 'nullable|max:0'],
            ['telefon.required' => 'Für einen Rückruf brauchen wir eine Telefonnummer.']);
        $a = Inquiry::create(['public_id' => Str::lower(Str::random(24)), 'kind' => $d['art'], 'brand' => $d['bereich'] ?? null, 'name' => $d['name'], 'email' => $d['email'] ?? null, 'phone' => $d['telefon'] ?? null, 'details' => array_filter(['nachricht' => $d['nachricht'] ?? null, 'erreichbar' => $d['erreichbar'] ?? null])]);
        $r->session()->push('anfragen', $a->public_id);
        self::melden($a);

        return redirect("/anfrage/$a->public_id");
    }

    /** Allgemeine Frage von der Kontaktseite, landet in derselben Liste. */
    public static function question(array $d): void
    {
        self::melden(Inquiry::create(['public_id' => Str::lower(Str::random(24)), 'kind' => 'frage', 'name' => $d['name'], 'email' => $d['email'], 'details' => ['nachricht' => $d['nachricht']]]));
    }

    private static function melden(Inquiry $a): void
    {
        // Keine persönlichen Angaben in der E-Mail, Einzelheiten stehen nur im Dashboard
        Notification::send(User::where('role', 'operator')->get(), new ServiceMail('Neu: '.Inquiry::ARTEN[$a->kind], [Inquiry::ARTEN[$a->kind].' über '.(config("marke.bereiche.$a->brand.name") ?? 'Momentseiten').' eingegangen.'], 'Im Dashboard ansehen', url('/admin/inquiries')));
    }
}

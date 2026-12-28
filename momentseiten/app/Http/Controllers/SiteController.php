<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Redirect;
use App\Models\Report;
use App\Support\Platzhalter;
use App\Support\Pricing;
use App\Support\Seo;
use App\Support\Track;
use Illuminate\Http\Request;

class SiteController extends Controller
{
    /** Kennzeichnet indexierbare Seiten (Schrägstrich, robots, Cache). */
    private function open(Request $r): void
    {
        $r->attributes->set('oeffentlich', true);
        if (! $r->session()->has('quelle') && $s = Track::source($r->headers->get('referer'))) {
            $r->session()->put('quelle', $s);
        }
    }

    public function home(Request $r)
    {
        $this->open($r);

        return view('seiten.start', ['seo' => new Seo('Momentseiten – Hochzeitswebsites und digitale Gedenkseiten', 'Gestaltet mit EventVault eure Hochzeitswebsite samt Fotospiel oder mit EverMemory eine private Gedenkseite mit QR-Code. Erst ausprobieren, dann entscheiden.', '/')]);
    }

    public function brand(Request $r, string $brand)
    {
        $this->open($r);
        $seo = $brand === 'eventvault'
            ? new Seo('EventVault – Hochzeitswebsite, Gästefotos und Partyspiel', 'Einladung, Rückmeldungen, Fotoaufgaben und Album auf einer Seite. Gäste scannen den QR-Code am Tisch und machen ohne App mit. Einmalig ab 39,99 Euro.', '/eventvault/', $brand)
            : new Seo('EverMemory – digitale Gedenkseite mit QR-Code', 'Lebensgeschichte, Bilder und Stimmen an einem ruhigen, werbefreien Ort. Privat voreingestellt, mit Export und klaren Laufzeiten. Einmalig ab 39,99 Euro.', '/evermemory/', $brand);

        // Texte liegen getrennt vom Aufbau; beide Bereiche nutzen dieselbe Seite
        $t = require resource_path("texte/$brand.php");
        array_walk_recursive($t, fn (&$x) => $x = Platzhalter::fill($x));

        return view('seiten.bereich', compact('brand', 'seo', 't') + ['ev' => $brand === 'eventvault']);
    }

    public function page(Request $r, string $page, string $brand)
    {
        $this->open($r);
        $n = config("marke.bereiche.$brand.name");
        $ev = $brand === 'eventvault';
        $meta = [
            'beispiele' => [$ev ? 'Hochzeitswebsite Beispiele: fertige Seiten ansehen' : 'Gedenkseite Beispiele: fertige Seiten ansehen', $ev ? 'Fertige Beispiele für Hochzeit, Kindergeburtstag, Firmenfest und Party. Mit Bildern vom Fotospiel auf dem Handy und direkt zum Durchklicken.' : 'Fertige Gedenkseiten für Großmutter, Großvater und Hund ansehen. Dazu Bilder: So öffnet sich die Seite nach dem Scannen des QR-Codes am Grab.'],
            'funktionen' => ["Funktionen von $n im Überblick", $ev ? 'Vor, während und nach der Feier: Einladung, Rückmeldungen, Tischplan, Fotoaufgaben, Fotowand, Gästebuch und Album. Mit Angabe, welches Paket was enthält.' : 'Lebensgeschichte, Zeitleiste, Galerie, Tonaufnahmen, Kondolenzbuch und Kerzen. Mit Angabe, welches Paket welche Funktion und Laufzeit enthält.'],
            'designs' => ['Designs für '.($ev ? 'Hochzeit und Feier' : 'Gedenkseiten').": 6 Vorlagen von $n", $ev ? 'Sechs eigenständige Hochzeitsvorlagen von Editorial bis Disco, jede mit eigener Aufteilung und Schrift. Nach Stil filtern und kostenlos ausprobieren.' : 'Sechs ruhige Vorlagen für Gedenkseiten, für Menschen und für Haustiere. Mit eigener Aufteilung und gut lesbarer Schrift, jederzeit wechselbar.'],
            'ablauf' => ["So läuft es mit $n ab", $ev ? 'Vom ersten Entwurf ohne Konto bis zu Tischkarten und Album: alle Schritte, was sie kosten und wann etwas verbindlich wird. Auch mit Gestaltungsservice.' : 'Von den ersten Zeilen ohne Konto bis zum Code auf der Trauerkarte: jeder Schritt in Ihrem Tempo, mit Kosten und dem Zeitpunkt der Freigabe.'],
            'preise' => ["Preise und Laufzeiten von $n", $ev ? 'Einmalpreise für Basic, Premium und Deluxe mit festen Grenzen für Gäste und Speicher. Dazu Partyspiel, Extras zum Nachbuchen und Gestaltungsservice.' : 'Einmalpreise für ein, fünf oder zehn Jahre Laufzeit. Vergleich der Pakete, Kosten der Verlängerung und was nach dem Ende mit den Inhalten geschieht.'],
            'hilfe' => ["Hilfecenter $n", $ev ? 'Antworten für Paare und Gastgebende: gemeinsam bearbeiten, Uploads bei schwachem WLAN, QR-Codes drucken, Bilder freigeben und nach der Feier sichern.' : 'Antworten für Angehörige: Sichtbarkeit der Seite, Einträge prüfen, Verwaltung übergeben, QR-Code nach Ablauf und alle Erinnerungen herunterladen.'],
            'gestaltungsservice' => [($ev ? 'Hochzeitswebsite' : 'Gedenkseite')." gestalten lassen – Service von $n", $ev ? 'Ihr schickt Fotos und Stichworte, wir gestalten Hochzeitswebsite und Fotospiel. Geschützte Vorschau, Korrekturrunde und Lieferfrist stehen vorher fest.' : 'Sie geben uns Bilder und Erinnerungen, wir gestalten die Gedenkseite. Geschützte Vorschau, eine Korrekturrunde und feste Lieferfrist, ohne Zeitdruck.'],
        ][$page];

        return view("seiten.$page", ['brand' => $brand, 'seo' => new Seo($meta[0], $meta[1], "/$brand/$page/", $brand), 'pakete' => Pricing::products($brand, ['paket', 'service', 'anfrage']), 'ev' => $ev, 'stil' => $r->query('stil')]);
    }

    /** Eigene Seite für Mosaik, Lichtermeer, Zeitreise und erzählende Dinge. */
    public function highlight(Request $r, string $schluessel)
    {
        $this->open($r);
        $g = config("glanzstuecke.$schluessel");

        return view('seiten.glanzstueck', ['g' => $g, 'schluessel' => $schluessel, 'brand' => $g['brand'], 'ev' => $g['brand'] === 'eventvault', 'seo' => new Seo($g['titel'], $g['text'], "/{$g['brand']}/$schluessel/", $g['brand'])]);
    }

    public function tools(Request $r)
    {
        $this->open($r);

        return view('seiten.tools', ['seo' => new Seo('Kostenlose Werkzeuge für Feiern und Erinnerungen', 'Fotoaufgaben-Generator, Bingo zum Ausdrucken, QR-Tischkarten und eine Vorlage für Lebensgeschichten. Ohne Anmeldung, Eingaben bleiben im Browser.', '/tools/')]);
    }

    public function tool(Request $r, string $tool)
    {
        $this->open($r);
        Track::event('werkzeug', null, $tool);
        $seo = [
            'fotoaufgaben-generator' => ['Fotoaufgaben-Generator für die Hochzeit', 'Stellt Fotoaufgaben nach Alter, Aufwand und Zeitpunkt zusammen und druckt sie als Karten. Kostenlos, ohne Anmeldung und mit ruhigen Alternativen ohne Kamera.', 'eventvault'],
            'bingo-generator' => ['Hochzeitsbingo zum Ausdrucken erstellen', 'Eigene Felder eintragen, Zahl der Karten wählen und unterschiedlich gemischte Bingokarten drucken oder als PDF sichern. Kostenlos und ohne Anmeldung.', 'eventvault'],
            'qr-tischkarten' => ['QR-Code-Tischkarten gestalten und prüfen', 'Tischkarten mit QR-Code für jede Adresse gestalten. Das Werkzeug liest den fertigen Code vor dem Druck zurück und warnt bei schwachem Kontrast.', 'eventvault'],
            'lebensgeschichte-vorlage' => ['Lebensgeschichte schreiben: Vorlage mit Fragen', 'Behutsame Fragen helfen, eine Lebensgeschichte oder einen Nachruf zu schreiben. Der Text bleibt im Browser und lässt sich als PDF sichern.', 'evermemory'],
        ][$tool];

        return view("werkzeuge.$tool", ['seo' => new Seo($seo[0], $seo[1], "/tools/$tool/", $seo[2]), 'brand' => $seo[2]]);
    }

    public function contact(Request $r)
    {
        $this->open($r);
        $b = in_array($r->query('bereich'), ['eventvault', 'evermemory'], true) ? $r->query('bereich') : null;

        return view('seiten.kontakt', ['brand' => $b, 'seo' => new Seo('Kontakt zu Momentseiten', 'Fragen zu EventVault, EverMemory, einer Bestellung oder einer Löschanfrage: Schreiben Sie uns über das Formular. Sie erhalten eine persönliche Antwort.', '/kontakt/', $b)]);
    }

    public function sendContact(Request $r)
    {
        $d = $r->validate(['name' => 'required|string|max:120', 'email' => 'required|email|max:190', 'art' => 'required|in:frage,bestellung,loeschanfrage,rechte,partner', 'nachricht' => 'required|string|max:5000', 'website' => 'nullable|max:0']);
        if ($d['art'] === 'frage') {
            PlanerController::question($d);

            return back()->with('ok', 'Danke, Ihre Nachricht ist angekommen.');
        }
        Report::create(['kind' => $d['art'], 'name' => $d['name'], 'email' => $d['email'], 'message' => $d['nachricht']]);

        return back()->with('ok', 'Danke, Ihre Nachricht ist angekommen.');
    }

    public function legal(Request $r, string $legal)
    {
        $this->open($r);
        $t = ['impressum' => 'Impressum', 'datenschutz' => 'Datenschutz', 'agb' => 'Vertragsbedingungen', 'widerruf' => 'Widerruf', 'barrierefreiheit' => 'Barrierefreiheit', 'bildnachweise' => 'Bild- und Schriftnachweise'][$legal];

        return view("recht.$legal", ['seo' => new Seo("$t – Momentseiten", "$t der Plattform Momentseiten mit den Angeboten EventVault und EverMemory.", "/$legal/", null, false)]);
    }

    public function track(Request $r)
    {
        // Anonymer Zähler ohne Token (Seiten bleiben cachebar), deshalb nur Aufrufe von der eigenen Seite annehmen.
        abort_unless(in_array($r->header('Sec-Fetch-Site', 'same-origin'), ['same-origin', 'none'], true), 403);
        $r->validate(['name' => 'required|in:demo,werkzeug', 'bereich' => 'nullable|in:eventvault,evermemory']);
        Track::event($r->name, $r->bereich);

        return response()->noContent();
    }

    public function article(Request $r, string $path)
    {
        $path = '/'.trim($path, '/').'/';
        $a = Article::where('path', $path)->where('status', 'published')->first();
        if (! $a) {
            $to = Redirect::where('from', $path)->value('to');

            return $to ? redirect($to, 301) : abort(404);
        }
        $this->open($r);

        return view('seiten.artikel', ['a' => $a, 'brand' => $a->brand, 'seo' => new Seo($a->title, $a->description, $a->path, $a->brand, true, $a),
            'kinder' => Article::where('status', 'published')->where('path', 'like', $path.'%')->where('path', '!=', $path)->orderBy('path')->get()->filter(fn ($k) => substr_count(substr($k->path, strlen($path)), '/') === 1)->values()]);
    }
}

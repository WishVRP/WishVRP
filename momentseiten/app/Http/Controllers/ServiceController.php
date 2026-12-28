<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Report;
use App\Models\Revision;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\ServiceMail;
use App\Services\Access;
use App\Services\Publisher;
use App\Services\Service;
use App\Support\Audit;
use App\Support\Pricing;
use App\Support\Track;
use DomainException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class ServiceController extends Controller
{
    public const STATUS = ['entwurf' => 'Briefing in Arbeit', 'eingang' => 'Auftrag eingegangen', 'angaben_fehlen' => 'Es fehlen noch Angaben von Ihnen', 'gestaltung' => 'In Gestaltung', 'vorschau' => 'Vorschau liegt zur Prüfung bereit', 'aenderungen' => 'Änderungswünsche in Arbeit', 'freigegeben' => 'Freigegeben', 'ausgeliefert' => 'Veröffentlicht', 'storniert' => 'Storniert'];

    /** Briefing beginnt ohne Konto und lässt sich später fortsetzen. */
    public function start(Request $r, string $product)
    {
        $p = Pricing::products()->get($product);
        abort_unless($p && in_array($p['typ'], ['service', 'anfrage'], true), 404);
        $em = $p['bereich'] === 'evermemory';
        $project = EditorController::draft($r, $p['bereich'], $em ? 'mensch' : 'hochzeit', $em ? 'leinen' : 'editorial', $em ? 'Neue Gedenkseite' : 'Unsere Feier', 'site', null);
        $s = ServiceOrder::create(['public_id' => Str::lower(Str::random(24)), 'token_hash' => $project->draft_token_hash ?? hash('sha256', Str::random(40)), 'project_id' => $project->id, 'product' => $product]);
        Track::event('briefing', $p['bereich'], $product);

        return redirect("/auftrag/$s->public_id/briefing");
    }

    private function find(string $id, string $ability): ServiceOrder
    {
        $s = ServiceOrder::with(['project.entitlements', 'project.memberships'])->where('public_id', $id)->firstOrFail();
        Access::authorize($ability, $s->project);

        return $s;
    }

    public function briefing(string $service)
    {
        $s = $this->find($service, 'edit');

        return view('service.briefing', ['s' => $s, 'produkt' => Pricing::product($s->product), 'b' => $s->briefing]);
    }

    public function save(Request $r, string $service)
    {
        $s = $this->find($service, 'edit');
        abort_unless(in_array($s->status, ['entwurf', 'eingang', 'angaben_fehlen'], true), 409, 'Das Briefing ist bereits in Bearbeitung. Bitte nutzen Sie die Kommentare.');
        $final = $r->input('aktion') === 'weiter';
        $need = $final ? 'required' : 'nullable';
        $em = $s->project->isMemorial();
        $d = $r->validate([
            'titel' => "$need|string|max:120", 'anlass' => ['nullable', fn ($a, $x, $f) => (config("vorlagen.anlaesse.$x")[0] ?? null) === $s->project->brand || $f('Bitte einen Anlass wählen.')],
            'kontakt' => "$need|string|max:120", 'email' => "$need|email|max:190", 'telefon' => 'nullable|string|max:40', 'termin' => 'nullable|date',
            'stil' => 'nullable|string|max:40', 'farben' => 'nullable|array|max:4', 'farben.*' => 'nullable|regex:/^#[0-9a-fA-F]{6}$/', 'farbwunsch' => 'nullable|string|max:500', 'schrift' => 'nullable|string|max:300',
            'links' => 'nullable|string|max:2000', 'texte' => 'nullable|string|max:20000', 'module' => 'nullable|array', 'module.*' => 'string|max:40', 'einladung' => 'nullable|string|max:300', 'wuensche' => 'nullable|string|max:4000',
            'fotos' => 'nullable|array|max:200', 'fotos.*' => 'string|max:40', 'titelbild' => 'nullable|string|max:40', 'rechte' => $final ? 'accepted' : 'nullable',
        ], ['rechte.accepted' => 'Bitte bestätigen Sie, dass Sie die Bilder und Texte verwenden dürfen.']);
        $ids = $s->project->media()->pluck('public_id')->all();
        $d['fotos'] = array_values(array_intersect($d['fotos'] ?? [], $ids));
        $d['titelbild'] = in_array($d['titelbild'] ?? null, $ids, true) ? $d['titelbild'] : ($d['fotos'][0] ?? null);
        $s->update(['briefing' => array_merge($s->briefing, $d, $final ? ['rechte_bestaetigt' => now()->toIso8601String()] : [])]);
        if (filled($d['titel'] ?? null)) {
            // Angaben direkt in den Entwurf übernehmen, damit die Gestaltung nicht bei null beginnt
            $c = $s->project->content;
            $c['cover'] = array_merge($c['cover'], ['titel' => $d['titel'], 'bild' => $d['titelbild'], 'datum' => $d['termin'] ?? null ? Carbon::parse($d['termin'])->translatedFormat('j. F Y') : $c['cover']['datum']]);
            foreach ($c['sections'] as &$x) {
                if (in_array($x['type'], ['text', 'leben'], true)) {
                    $x['data']['text'] = $d['texte'] ?? '';
                } elseif ($x['type'] === 'galerie') {
                    $x['data']['bilder'] = $d['fotos'];
                }
            }
            if (! $s->project->published_revision_id && $s->project->title !== $d['titel']) {
                $s->project->slug = Project::makeSlug($d['titel']); // Adresse passend zum Namen
            }
            $s->project->update(['title' => $d['titel'], 'occasion' => $d['anlass'] ?? $s->project->occasion, 'event_date' => $em ? null : ($d['termin'] ?? null), 'content' => $c, 'content_version' => $s->project->content_version + 1]);
        }
        if (! $final) {
            return $r->expectsJson() ? response()->json(['ok' => true]) : back()->with('ok', 'Gespeichert. Sie können jederzeit weitermachen.');
        }
        if ($s->status === 'angaben_fehlen') {
            $s->update(['status' => 'gestaltung']);
            $this->tellStaff($s, 'Fehlende Angaben sind ergänzt');
        }
        if ($s->status !== 'entwurf') {
            return redirect("/auftrag/$s->public_id")->with('ok', 'Ihre Angaben sind gespeichert.');
        }

        return Pricing::product($s->product)['typ'] === 'anfrage' ? redirect("/auftrag/$s->public_id/briefing?schritt=anfrage")->with('ok', 'Ihre Angaben sind vollständig.') : redirect()->route('checkout', $s->project);
    }

    public function requestQuote(Request $r, string $service)
    {
        $s = $this->find($service, 'billing');
        Report::firstOrCreate(['project_id' => $s->project_id, 'kind' => 'angebot'], ['name' => $r->user()->name, 'email' => $r->user()->email, 'message' => 'Angebotsanfrage individuelles Design, Auftrag '.$s->public_id]);
        $this->tellStaff($s, 'Neue Angebotsanfrage');

        return redirect('/konto')->with('ok', 'Danke. Sie erhalten ein Angebot, bevor etwas berechnet wird.');
    }

    private function tellStaff(ServiceOrder $s, string $what): void
    {
        $to = $s->designer ? collect([$s->designer]) : User::where('role', 'operator')->get();
        Notification::send($to, new ServiceMail($what, ["$what: Auftrag ".Str::limit($s->public_id, 8, '')], 'Auftrag öffnen', url('/admin/service-orders/'.$s->id.'/edit')));
    }

    public function show(string $service)
    {
        $s = $this->find($service, 'view');
        abort_if($s->status === 'entwurf', 404);

        return view('service.auftrag', ['s' => $s->load(['comments.user', 'reviewRevision', 'order']), 'produkt' => Pricing::product($s->product), 'doc' => $s->reviewRevision?->content]);
    }

    public function preview(string $service)
    {
        $s = $this->find($service, 'view');
        abort_unless((bool) $s->reviewRevision, 404);

        return view('besucher.seite', ['project' => $s->project, 'doc' => $s->reviewRevision->content, 'vorschau' => true, 'guest' => null]);
    }

    public function comment(Request $r, string $service)
    {
        $s = $this->find($service, 'view');
        $d = $r->validate(['text' => 'required|string|max:4000', 'abschnitt' => 'nullable|string|max:40']);
        $s->comments()->create(['user_id' => $r->user()->id, 'revision_id' => $s->review_revision_id, 'section_id' => $d['abschnitt'] ?? null, 'body' => $d['text']]);

        return back()->with('ok', 'Der Kommentar ist gespeichert.');
    }

    public function changes(Request $r, string $service)
    {
        $s = $this->find($service, 'publish');
        DB::transaction(function () use ($s) {
            $s = ServiceOrder::whereKey($s->id)->lockForUpdate()->first();
            if ($s->status !== 'vorschau') {
                throw new DomainException('Änderungen sind möglich, sobald eine Vorschau bereitliegt.');
            }
            if ($s->rounds_used >= $s->rounds_included) {
                throw new DomainException('Die enthaltenen Korrekturrunden sind genutzt. Schreiben Sie uns gern für ein Angebot zu weiteren Änderungen.');
            }
            if (! $s->comments()->where('revision_id', $s->review_revision_id)->where('internal', false)->exists()) {
                throw new DomainException('Bitte beschreiben Sie Ihre Wünsche zuerst in den Kommentaren.');
            }
            $s->update(['status' => 'aenderungen', 'rounds_used' => $s->rounds_used + 1]);
        });
        $this->tellStaff($s, 'Änderungswünsche eingegangen');

        return back()->with('ok', 'Ihre Änderungswünsche sind bei uns.');
    }

    /** Freigabe gilt für genau die gezeigte Fassung. */
    public function approve(Request $r, string $service)
    {
        $s = $this->find($service, 'publish');
        $r->validate(['fassung' => 'required|integer', 'sichtbarkeit' => 'required|in:private,link,public']);
        $rev = DB::transaction(function () use ($r, $s) {
            $x = ServiceOrder::whereKey($s->id)->lockForUpdate()->first();
            if ($x->status !== 'vorschau' || $x->review_revision_id !== $r->integer('fassung')) {
                throw new DomainException('Inzwischen gibt es eine andere Fassung. Bitte sehen Sie sich die aktuelle Vorschau an.');
            }
            $rev = Revision::findOrFail($x->review_revision_id);
            $rev->update(['approved_at' => now(), 'approved_by' => $r->user()->id]);
            $x->update(['status' => 'freigegeben', 'approved_revision_id' => $rev->id]);

            return $rev;
        });
        $s->project->update(['visibility' => $r->sichtbarkeit]);
        Publisher::publish($s->project->fresh(), $rev);
        $s->refresh()->update(['status' => 'ausgeliefert']);
        Service::withdraw($s);
        Audit::log('auftrag.freigegeben', $s->project, ['revision' => $rev->number]);
        $r->user()->notify(new ServiceMail('Ihre Seite ist online', ['Sie haben Fassung '.$rev->number.' freigegeben. Die Seite ist jetzt veröffentlicht.', 'QR-Codes und Druckdateien finden Sie in Ihrem Projekt.'], 'Zum Projekt', route('project', $s->project)));

        return redirect()->route('project', $s->project)->with('ok', 'Freigegeben und veröffentlicht.');
    }
}

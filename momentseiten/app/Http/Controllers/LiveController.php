<?php

namespace App\Http\Controllers;

use App\Jobs\BuildExport;
use App\Models\Export;
use App\Models\Project;
use App\Models\QrTarget;
use App\Services\Access;
use App\Services\Licht;
use App\Services\Mosaik;
use App\Services\Qr;
use App\Services\Zeitreise;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** Mosaik, Lichtermeer und Zeitreise: Ansichten für Gäste und das Schaltpult der Gastgebenden. */
class LiveController extends Controller
{
    private function need(Request $r, string $feature): Project
    {
        $p = $r->attributes->get('project');
        abort_unless($p->hasFeature($feature), 404);

        return $p;
    }

    // --- Gäste ---------------------------------------------------------------------------

    public function mosaic(Request $r)
    {
        $p = $this->need($r, 'mosaik');
        $beamer = $r->boolean('beamer');

        return view($beamer ? 'besucher.mosaikwand' : 'besucher.mosaik', ['ziel' => $beamer ? QrTarget::where('project_id', $p->id)->where('target', 'play')->whereNull('table_id')->whereNull('revoked_at')->first() : null, 'daten' => $this->mosaicState($r, $p)]);
    }

    public function mosaicData(Request $r) { return response()->json($this->mosaicState($r, $this->need($r, 'mosaik'))); }

    private function mosaicState(Request $r, Project $p): array
    {
        $ziel = Mosaik::ziel($p);
        ['spalten' => $s, 'zeilen' => $z, 'bilder' => $b] = Mosaik::belegen($p, $ziel);
        $ich = $r->attributes->get('guest')?->id;
        $belegt = $b->map(fn ($m) => $m->mosaic_slot % ($s * $z))->unique()->count();

        return ['spalten' => $s, 'zeilen' => $z, 'ziel' => $ziel?->url('lg'), 'fertig' => $b->isNotEmpty() && Mosaik::fertig($p, $belegt, $s * $z),
            'teile' => $b->map(fn ($m) => ['id' => $m->public_id, 'platz' => $m->mosaic_slot, 'url' => $m->url(isset($m->variants['xs']) ? 'xs' : 'sm'), 'gross' => $m->url($m->kind === 'video' ? 'poster' : 'md'), 'von' => $m->guest?->alias, 'mein' => $ich !== null && $m->guest_id === $ich])->values()->all()];
    }

    public function light(Request $r)
    {
        $p = $this->need($r, 'lichtermeer');

        return view('besucher.licht', ['stand' => Licht::stand($p), 'tische' => Licht::tische($p), 'tisch' => $r->session()->get('tisch.'.$p->id) ?? $r->attributes->get('guest')?->team?->table_id]);
    }

    public function lightData(Request $r)
    {
        $p = $this->need($r, 'lichtermeer');
        $r->boolean('da') && Licht::melden($r, $p);

        return response()->json(Licht::stand($p))->header('Cache-Control', 'no-store');
    }

    public function timeline(Request $r)
    {
        $p = $this->need($r, 'zeitreise');
        $a = Zeitreise::augenblicke($p);

        return view('besucher.zeitreise', ['augenblicke' => $a, 'mehrtaegig' => $a->isNotEmpty() && ! $a->first()['von']->copy()->subHours(5)->isSameDay($a->last()['bis']->copy()->subHours(5))]);
    }

    // --- Gastgebende -----------------------------------------------------------------------

    public function index(Project $project)
    {
        Access::authorize('moderate', $project);
        abort_if($project->isMemorial(), 404);
        $project->load('entitlements');
        $ziel = Mosaik::ziel($project);
        [$s, $z] = Mosaik::raster($project, $ziel);

        return view('projekt.live', ['project' => $project, 'ziel' => $ziel, 'teile' => $s * $z, 'anzahl' => Mosaik::bilder($project)->count(), 'stand' => Licht::stand($project), 'tische' => Licht::tische($project),
            'auswahl' => $project->media()->whereNull('guest_id')->where('kind', 'image')->where('status', 'ready')->latest('id')->limit(40)->get(), 'poster' => $project->exports()->where('kind', 'mosaik')->latest()->limit(3)->get(),
            'lichtcode' => $project->qrTargets()->where('target', 'light')->whereNull('revoked_at')->first(), 'zeiten' => $project->hasFeature('zeitreise') ? Zeitreise::augenblicke($project)->count() : 0]);
    }

    private function feature(Project $p, string $ability, string $feature): void
    {
        Access::authorize($ability, $p);
        if (! $p->load('entitlements')->hasFeature($feature)) {
            throw new \DomainException('„'.config("funktionen.$feature")[0].'“ gehört nicht zum gebuchten Paket.');
        }
    }

    public function saveMosaic(Request $r, Project $project)
    {
        $this->feature($project, 'edit', 'mosaik');
        $d = $r->validate(['bild' => 'nullable|string|max:32', 'raster' => 'required|in:'.implode(',', array_keys(Mosaik::RASTER)), 'ende' => 'nullable|date']);
        $bild = filled($d['bild'] ?? null) ? $project->media()->whereNull('guest_id')->where('kind', 'image')->where('public_id', $d['bild'])->firstOrFail()->public_id : null;
        $neu = $bild !== $project->setting('mosaik.bild') || $d['raster'] !== $project->setting('mosaik.raster', 'mittel');
        $project->putSettings(['mosaik' => ['bild' => $bild, 'raster' => $d['raster'], 'ende' => $d['ende'] ?? null, 'fertig' => false]]);
        $neu && $project->media()->toBase()->update(['mosaic_slot' => null]);

        return back()->with('ok', 'Das Mosaik ist eingerichtet.');
    }

    public function finishMosaic(Project $project)
    {
        $this->feature($project, 'moderate', 'mosaik');
        $an = ! $project->setting('mosaik.fertig', false);
        $project->putSettings(['mosaik' => ['fertig' => $an]]);

        return back()->with('ok', $an ? 'Der letzte Stein setzt sich jetzt ein.' : 'Das Mosaik wächst wieder weiter.');
    }

    public function poster(Request $r, Project $project)
    {
        $this->feature($project, 'export', 'mosaik');
        if ($project->exports()->whereIn('status', ['queued', 'running'])->exists()) {
            throw new \DomainException('Ein Export läuft bereits.');
        }
        if (! Mosaik::ziel($project) || ! Mosaik::bilder($project)->exists()) {
            throw new \DomainException('Für das Poster braucht ihr ein großes Bild und mindestens ein freigegebenes Gästebild.');
        }
        BuildExport::dispatch(Export::create(['public_id' => Str::lower(Str::random(26)), 'project_id' => $project->id, 'user_id' => $r->user()->id, 'kind' => 'mosaik'])->id);

        return back()->with('ok', 'Das Poster wird erstellt. Das dauert meist weniger als eine Minute.');
    }

    public function switchLight(Request $r, Project $project)
    {
        $this->feature($project, 'moderate', 'lichtermeer');
        $d = $r->validate(['aktion' => 'required|in:start,stopp', 'programm' => 'required_if:aktion,start|in:'.implode(',', array_keys(Licht::PROGRAMME)), 'minuten' => 'required_if:aktion,start|in:'.implode(',', array_keys(Licht::DAUER))]);
        if ($d['aktion'] === 'start') {
            if (! $project->isLive()) {
                throw new \DomainException('Die Seite ist noch nicht veröffentlicht, die Gäste könnten nicht mitleuchten.');
            }
            Licht::start($project, $d['programm'], (int) $d['minuten']);
        } else {
            Licht::stopp($project);
        }
        Audit::log('licht.'.$d['aktion'], $project);

        return $r->expectsJson() ? response()->json(Licht::stand($project->fresh())) : back()->with('ok', $d['aktion'] === 'start' ? 'Das Licht startet gleich.' : 'Das Licht geht aus.');
    }

    public function saveLight(Request $r, Project $project)
    {
        $this->feature($project, 'edit', 'lichtermeer');
        $d = $r->validate(['farbe' => 'required|array|min:1|max:4', 'farbe.*' => ['required', 'regex:/^#[0-9a-f]{6}$/i']]);
        $project->putSettings(['licht' => ['farben' => implode(',', $d['farbe'])]]);

        return back()->with('ok', 'Die Farben sind gespeichert.');
    }

    public function lightCode(Project $project)
    {
        $this->feature($project, 'qr', 'lichtermeer');
        $project->qrTargets()->where('target', 'light')->whereNull('revoked_at')->exists() || Qr::create($project, 'light', null, 'Lichtermeer');

        return back()->with('ok', 'Der Code ist angelegt.');
    }
}

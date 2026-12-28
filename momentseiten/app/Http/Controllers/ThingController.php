<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Project;
use App\Models\Thing;
use App\Services\Access;
use App\Services\MediaPipeline;
use App\Services\Qr;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** Dinge, die erzählen: ein Code am Gegenstand führt zu seiner Geschichte und zur Stimme dazu. */
class ThingController extends Controller
{
    // --- Besucher -----------------------------------------------------------------------------

    private function sichtbar(Request $r)
    {
        $p = $r->attributes->get('project');
        abort_unless($p->hasFeature('dinge'), 404);

        return $p->things()->with('media', 'audio')->where('visible', true);
    }

    public function all(Request $r) { return view('besucher.dinge', ['dinge' => $this->sichtbar($r)->get()]); }

    public function show(Request $r, string $thing)
    {
        $d = $this->sichtbar($r)->where('public_id', $thing)->firstOrFail();

        return view('besucher.ding', ['ding' => $d, 'weitere' => $this->sichtbar($r)->where('id', '!=', $d->id)->limit(6)->get()]);
    }

    // --- Verwaltung ------------------------------------------------------------------------------

    private function own(Project $p, ?Thing $t = null): void
    {
        Access::authorize('edit', $p);
        abort_unless($p->isMemorial(), 404);
        abort_if($t && $t->project_id !== $p->id, 404);
    }

    public function index(Project $project)
    {
        $this->own($project);

        return view('projekt.dinge', ['project' => $project->load('entitlements'), 'dinge' => $project->things()->with('media', 'audio', 'qr')->get()]);
    }

    public function save(Request $r, Project $project, ?Thing $thing = null)
    {
        $this->own($project, $thing);
        if (! $project->load('entitlements')->hasFeature('dinge')) {
            throw new \DomainException('Diese Funktion gehört nicht zum gebuchten Paket.');
        }
        $d = $r->validate(['titel' => 'required|string|max:120', 'ort' => 'nullable|string|max:120', 'geschichte' => 'nullable|string|max:8000', 'abschrift' => 'nullable|string|max:8000', 'bild' => 'nullable|string|max:32', 'ton' => 'nullable|string|max:32', 'sichtbar' => 'boolean']);
        $neu = ! $thing;
        if ($neu && $project->things()->count() >= 100) {
            throw new \DomainException('Mehr als 100 Gegenstände je Seite sind nicht vorgesehen.');
        }
        $medium = fn (?string $id, ?int $alt) => $id === 'weg' ? null : (filled($id) ? $project->media()->whereNull('guest_id')->where('public_id', $id)->firstOrFail()->id : $alt);
        $thing ??= new Thing(['project_id' => $project->id, 'public_id' => Str::lower(Str::random(26)), 'position' => $project->things()->count()]);
        $alt = array_filter([$thing->media_id, $thing->audio_id]);
        $thing->fill(['title' => $d['titel'], 'place' => $d['ort'] ?? null, 'story' => $d['geschichte'] ?? null, 'transcript' => $d['abschrift'] ?? null, 'visible' => $neu || $r->boolean('sichtbar'),
            'media_id' => $medium($d['bild'] ?? null, $thing->media_id), 'audio_id' => $medium($d['ton'] ?? null, $thing->audio_id)])->save();
        $this->aufraeumen($project, array_diff($alt, [$thing->media_id, $thing->audio_id]));
        if ($neu) {
            Qr::create($project, 'thing', null, Str::limit($d['titel'], 57), $thing);
        }

        return redirect("/projekt/$project->public_id/dinge#d$thing->public_id")->with('ok', $neu ? 'Angelegt. Der Code dazu ist fertig.' : 'Gespeichert.');
    }

    /** Aufnahmen, die nur zu einem Gegenstand gehörten, verschwinden mit ihm. */
    private function aufraeumen(Project $p, array $ids): void
    {
        $p->media()->whereIn('id', $ids)->where('purpose', 'thing')->whereNotIn('id', $p->things()->pluck('media_id')->merge($p->things()->pluck('audio_id'))->filter())->get()->each(fn (Media $m) => MediaPipeline::delete($m));
    }

    public function destroy(Project $project, Thing $thing)
    {
        $this->own($project, $thing);
        $ids = array_filter([$thing->media_id, $thing->audio_id]);
        $thing->qr()->update(['revoked_at' => now()]);
        $thing->delete();
        $this->aufraeumen($project, $ids);
        Audit::log('ding.geloescht', $project);

        return redirect("/projekt/$project->public_id/dinge")->with('ok', 'Gelöscht. Der Code zeigt nur noch einen Hinweis.');
    }

    public function labels(Request $r, Project $project)
    {
        Access::authorize('qr', $project);
        abort_unless($project->isMemorial(), 404);
        $dinge = $project->things()->with('qr')->when($r->filled('ding'), fn ($q) => $q->where('public_id', (string) $r->query('ding')))->get()->filter(fn ($d) => $d->qr && ! $d->qr->revoked_at);
        if ($dinge->isEmpty()) {
            throw new \DomainException('Es gibt noch keinen Gegenstand mit Code.');
        }
        // Ein einzelnes Etikett kommt gleich mehrfach auf den Bogen: eins zum Kleben, die anderen in Reserve
        $liste = $dinge->count() === 1 ? collect(array_fill(0, 4, $dinge->first())) : $dinge->values();
        $pdf = Qr::pdf('druck.etiketten', ['project' => $project, 'karten' => $liste->map(fn ($d) => ['name' => $d->title, 'url' => Qr::url($d->qr), 'bild' => Qr::dataUri(Qr::url($d->qr))])]);
        Qr::pruefen($pdf, 'pdf', $dinge->map(fn ($d) => Qr::url($d->qr))->values()->all());

        return response($pdf, 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="etiketten.pdf"']);
    }
}

<?php

namespace App\Http\Controllers;

use App\Jobs\BuildExport;
use App\Models\Export;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Services\Access;
use App\Services\MediaPipeline;
use App\Services\Qr;
use App\Support\Audit;
use App\Support\Loeschjournal;
use App\Support\Sections;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function show(Project $project)
    {
        Access::authorize('view', $project);
        $project->load('entitlements');

        return view('projekt.uebersicht', ['project' => $project, 'service' => ServiceOrder::where('project_id', $project->id)->whereNotIn('status', ['entwurf', 'storniert'])->latest('id')->first(),
            'offen' => $project->submissions()->where('status', 'pending')->count() + $project->entries()->where('moderation', 'pending')->count(),
            'qr' => $project->published_revision_id ? Qr::ensure($project) : null, 'exports' => $project->exports()->latest()->limit(6)->get(), 'revisions' => $project->revisions()->latest('number')->limit(10)->get()]);
    }

    public function privacy(Project $project)
    {
        Access::authorize('publish', $project);
        $doc = $project->content;

        return view('projekt.freigabe', ['project' => $project, 'sichtbar' => array_filter($doc['sections'], fn ($s) => ! $s['hidden']), 'medien' => count(Sections::mediaIds($doc))]);
    }

    public function savePrivacy(Request $r, Project $project)
    {
        Access::authorize('publish', $project);
        $d = $r->validate(['sichtbarkeit' => 'required|in:private,link,public', 'pin' => 'nullable|digits_between:4,8', 'pin_entfernen' => 'boolean', 'suchmaschinen' => 'boolean', 'branding' => 'boolean', 'fremdblick' => 'accepted_if:sichtbarkeit,link,public'],
            ['fremdblick.accepted_if' => 'Bitte bestätigen Sie, dass Sie die Ansicht für Fremde geprüft haben.']);
        $project->update(['visibility' => $d['sichtbarkeit'], 'searchable' => $d['sichtbarkeit'] === 'public' && $r->boolean('suchmaschinen'), 'show_branding' => $r->boolean('branding')]
            + ($r->boolean('pin_entfernen') ? ['pin_hash' => null] : (filled($d['pin'] ?? null) ? ['pin_hash' => Hash::make($d['pin'])] : [])));
        Audit::log('projekt.freigabe', $project, ['sichtbarkeit' => $d['sichtbarkeit']]);

        return back()->with('ok', 'Die Freigabe ist gespeichert.');
    }

    /** Alter Leselink wird ungültig. QR-Codes zeigen weiter auf die Seite. */
    public function rotate(Project $project)
    {
        Access::authorize('publish', $project);
        $project->update(['slug' => Str::beforeLast($project->slug, '-').'-'.Str::lower(Str::random(10))]);
        Audit::log('projekt.adresse_erneuert', $project);

        return back()->with('ok', 'Der bisherige Link funktioniert nicht mehr. Gedruckte QR-Codes bleiben gültig.');
    }

    public function export(Request $r, Project $project)
    {
        Access::authorize('export', $project);
        $r->validate(['art' => 'required|in:zip,archive']);
        if ($project->exports()->whereIn('status', ['queued', 'running'])->exists()) {
            throw new \DomainException('Ein Export läuft bereits.');
        }
        $e = Export::create(['public_id' => Str::lower(Str::random(26)), 'project_id' => $project->id, 'user_id' => $r->user()->id, 'kind' => $r->art]);
        BuildExport::dispatch($e->id);

        return back()->with('ok', 'Der Export wird vorbereitet. Wir schreiben Ihnen, sobald er bereitliegt.');
    }

    public function download(Project $project, string $export)
    {
        Access::authorize('export', $project);
        $e = $project->exports()->where('public_id', $export)->where('status', 'ready')->where('expires_at', '>', now())->firstOrFail();
        Audit::log('export.geladen', $project, ['art' => $e->kind]);
        $ext = ['film' => 'mp4', 'mosaik' => 'jpg'][$e->kind] ?? 'zip';

        return MediaPipeline::disk()->download($e->path, 'momentseiten-'.$e->kind.'-'.$e->created_at->format('Y-m-d').'.'.$ext);
    }

    public function film(Project $project)
    {
        Access::authorize('export', $project);

        return view('projekt.film', ['project' => $project->load('entitlements'), 'medien' => $project->media()->where('status', 'ready')->whereIn('kind', ['image', 'video'])->where('moderation', 'approved')->latest('id')->limit(300)->get()->filter->isVisibleToGuests(),
            'musik' => $project->media()->where('status', 'ready')->where('kind', 'audio')->whereNull('guest_id')->get(), 'filme' => $project->exports()->where('kind', 'film')->latest()->get()]);
    }

    public function makeFilm(Request $r, Project $project)
    {
        Access::authorize('export', $project);
        if (! $project->load('entitlements')->hasFeature('film')) {
            throw new \DomainException('Der Highlightfilm gehört nicht zum gebuchten Paket.');
        }
        $r->merge(['mit_musik' => $r->filled('musik') ? '1' : '0']);
        $d = $r->validate(['medien' => 'required|array|min:2|max:60', 'medien.*' => 'string', 'sekunden' => 'required|integer|between:2,6', 'musik' => 'nullable|string', 'musikrechte' => 'accepted_if:mit_musik,1']);
        $e = Export::create(['public_id' => Str::lower(Str::random(26)), 'project_id' => $project->id, 'user_id' => $r->user()->id, 'kind' => 'film', 'options' => ['medien' => $d['medien'], 'sekunden' => $d['sekunden'], 'musik' => $d['musik'] ?? null]]);
        BuildExport::dispatch($e->id);

        return back()->with('ok', 'Der Film wird erstellt.');
    }

    public function destroy(Request $r, Project $project)
    {
        Access::authorize('delete', $project);
        $r->validate(['bestaetigung' => 'required|in:LÖSCHEN'], ['bestaetigung.in' => 'Bitte geben Sie LÖSCHEN ein.']);
        self::erase($project);

        return redirect('/konto')->with('ok', 'Das Projekt und alle Medien sind gelöscht. Verschlüsselte Backups laufen nach 30 Tagen aus.');
    }

    /** Löscht Inhalte endgültig. QR-Codes bleiben als gesperrte Einträge reserviert, damit sie nie ein fremdes Projekt zeigen. */
    public static function erase(Project $p): void
    {
        MediaPipeline::disk()->deleteDirectory("projekte/$p->id");
        MediaPipeline::disk()->deleteDirectory("exporte/$p->id");
        foreach ($p->media()->where('original_path', 'like', 'quarantaene/%')->get() as $m) {
            MediaPipeline::disk()->delete($m->original_path);
        }
        $p->qrTargets()->update(['revoked_at' => now()]);
        $id = $p->public_id;
        $p->update(['published_revision_id' => null]);
        $p->delete();
        Loeschjournal::merke('projekt', $id);
        Audit::log('projekt.geloescht', null, ['projekt' => $id]);
    }
}

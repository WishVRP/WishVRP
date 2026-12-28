<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Revision;
use App\Models\ServiceOrder;
use App\Services\Access;
use App\Services\ConflictException;
use App\Services\Publisher;
use App\Support\Sections;
use App\Support\SiteRenderer;
use App\Support\Track;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EditorController extends Controller
{
    public function start(Request $r, string $brand)
    {
        return view('gestalten.start', ['brand' => $brand, 'gewaehlt' => $r->query('vorlage')]);
    }

    public function create(Request $r, string $brand)
    {
        $v = config('vorlagen');
        $data = $r->validate([
            'titel' => 'required|string|max:120',
            'anlass' => ['required', fn ($a, $x, $fail) => ($v['anlaesse'][$x][0] ?? null) === $brand || $fail('Bitte einen Anlass wählen.')],
            'vorlage' => ['required', fn ($a, $x, $fail) => ($v['vorlagen'][$x]['bereich'] ?? null) === $brand || $fail('Bitte eine Vorlage wählen.')],
            'datum' => 'nullable|date|after:1900-01-01|before:2100-01-01',
        ]);
        $p = self::draft($r, $brand, $data['anlass'], $data['vorlage'], $data['titel'], 'site', $data['datum'] ?? null);
        Track::event('editorstart', $brand);

        return redirect()->route('editor', $p);
    }

    public function createGame(Request $r)
    {
        $data = $r->validate(['titel' => 'nullable|string|max:120', 'datum' => 'nullable|date']);
        $p = self::draft($r, 'eventvault', 'hochzeit', 'editorial', $data['titel'] ?? 'Unser Fest', 'game', $data['datum'] ?? null);
        Track::event('editorstart', 'eventvault', 'partyspiel');

        return $r->user() ? redirect("/projekt/$p->public_id/spiel") : redirect()->route('editor', $p);
    }

    /** Entwurf ohne Konto: 14 Tage im Browser, danach automatische Löschung. */
    public static function draft(Request $r, string $brand, string $occasion, string $template, string $title, string $kind, ?string $date): Project
    {
        $token = Str::random(48);
        $content = Sections::default($brand, $occasion, $template, $title, $kind);
        if ($date) {
            $d = Carbon::parse($date);
            $content['cover']['datum'] = $brand === 'eventvault' ? $d->translatedFormat('j. F Y') : '';
            foreach ($content['sections'] as &$s) {
                if ($s['type'] === 'countdown') {
                    $s['data']['datum'] = $d->format('Y-m-d').'T14:00';
                }
            }
        }
        $p = Project::create(['brand' => $brand, 'kind' => $kind, 'occasion' => $occasion, 'title' => $title, 'content' => $content, 'event_date' => $date,
            'owner_id' => $r->user()?->id, 'draft_token_hash' => $r->user() ? null : hash('sha256', $token), 'delete_after' => $r->user() ? null : now()->addDays(14)]);
        if (! $r->user()) {
            $r->session()->put('entwuerfe.'.$p->public_id, $token);
        }

        return $p;
    }

    public function edit(Request $r, Project $project)
    {
        Access::authorize('edit', $project);

        return view('gestalten.editor', ['project' => $project, 'schema' => Sections::for($project->brand), 'service' => ServiceOrder::where('project_id', $project->id)->whereNotIn('status', ['ausgeliefert', 'storniert'])->latest('id')->first()]);
    }

    public function save(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $r->validate(['version' => 'required|integer', 'content' => 'required|array']);
        abort_if(strlen($r->getContent()) > 600_000, 413);
        try {
            $p = Publisher::save($project, $r->input('content'), $r->integer('version'));
        } catch (ConflictException) {
            return response()->json(['message' => 'In einem anderen Fenster wurde inzwischen gespeichert.', 'version' => $project->fresh()->content_version, 'content' => $project->fresh()->content], 409);
        }

        return response()->json(['version' => $p->content_version]);
    }

    /** Live-Vorschau: derselbe Renderer wie auf der veröffentlichten Seite. */
    public function fragment(Request $r, Project $project)
    {
        Access::authorize('view', $project);
        $doc = Sections::clean($r->input('content', []), $project);

        return response()->json(['html' => SiteRenderer::body($project, $doc, true), 'css' => SiteRenderer::css($doc['theme']), 'attr' => SiteRenderer::attributes($doc['theme']),
            'kontrast' => ['text' => round(Sections::contrast($doc['theme']['papier'], $doc['theme']['tinte']), 1), 'akzent' => round(Sections::contrast($doc['theme']['papier'], $doc['theme']['akzent']), 1)]]);
    }

    public function preview(Request $r, Project $project)
    {
        Access::authorize('view', $project);
        $r->boolean('voll') && Track::event('vorschau', $project->brand);

        return view('besucher.seite', ['project' => $project->load('entitlements'), 'doc' => Sections::clean($project->content, $project), 'vorschau' => true, 'guest' => null]);
    }

    public function claim(Project $project)
    {
        // Übernahme geschieht beim Anmelden; diese Route bestätigt nur den Zustand.
        Access::authorize('edit', $project);

        return redirect()->route('editor', $project);
    }

    public function publish(Request $r, Project $project)
    {
        Access::authorize('publish', $project);
        $r->validate(['sichtbarkeit' => 'required|in:private,link,public', 'geprueft' => 'accepted']);
        DB::transaction(function () use ($project, $r) {
            $project->update(['visibility' => $r->input('sichtbarkeit')]);
            Publisher::publish($project);
        });

        return redirect()->route('project', $project)->with('ok', 'Die Seite ist veröffentlicht.');
    }

    public function restore(Project $project, Revision $revision)
    {
        Access::authorize('edit', $project);
        abort_unless($revision->project_id === $project->id, 404);
        Publisher::snapshot($project, 'sicherung');
        Publisher::save($project, $revision->content, $project->content_version);

        return redirect()->route('editor', $project)->with('ok', "Fassung $revision->number ist jetzt euer Entwurf.");
    }
}

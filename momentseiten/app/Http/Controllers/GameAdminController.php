<?php

namespace App\Http\Controllers;

use App\Models\Challenge;
use App\Models\ChallengeSet;
use App\Models\Entry;
use App\Models\Guest;
use App\Models\Media;
use App\Models\Project;
use App\Models\Question;
use App\Models\Song;
use App\Models\Submission;
use App\Services\Access;
use App\Services\Game;
use App\Services\Qr;
use App\Support\Audit;
use Illuminate\Http\Request;

class GameAdminController extends Controller
{
    public function index(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $lib = Challenge::whereNull('project_id')->where('active', true)->orderBy('position');
        foreach (['kategorie' => 'category', 'medium' => 'medium', 'alter' => 'age', 'aufwand' => 'effort', 'zeitpunkt' => 'moment'] as $q => $col) {
            $r->filled($q) && $lib->where($col, $r->query($q));
        }
        $r->boolean('barrierearm') && $lib->where('accessible', true);

        return view('projekt.spiel', ['project' => $project->load('entitlements'), 'bibliothek' => $lib->get(), 'aufgaben' => $project->challenges, 'g' => Game::settings($project), 'fragen' => $project->questions,
            'filter' => $r->only('kategorie', 'medium', 'alter', 'aufwand', 'zeitpunkt', 'barrierearm'), 'sets' => ChallengeSet::where('project_id', $project->id)->orWhereNull('project_id')->get()]);
    }

    public function settings(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $d = $r->validate(['mode' => 'required|in:frei,einzel,teams', 'team_by' => 'required|in:tisch,zufall,eigen', 'starts_at' => 'nullable|date', 'ends_at' => 'nullable|date|after:starts_at', 'jokers' => 'required|integer|between:0,20', 'attempts' => 'required|integer|between:1,5', 'missions_per_guest' => 'required|integer|between:0,5']);
        $project->putSettings(['game' => $d + ['show_board' => $r->boolean('show_board')]]);

        return back()->with('ok', 'Die Spielregeln sind gespeichert.');
    }

    public function adopt(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $r->validate(['aufgaben' => 'array', 'aufgaben.*' => 'integer', 'set' => 'nullable|integer', 'set_name' => 'nullable|string|max:80']);
        $ids = $r->filled('set') ? ChallengeSet::where(fn ($q) => $q->whereNull('project_id')->orWhere('project_id', $project->id))->findOrFail($r->integer('set'))->challenge_ids : $r->input('aufgaben', []);
        if ($r->filled('set_name') && $ids) {
            ChallengeSet::create(['project_id' => $project->id, 'name' => $r->set_name, 'challenge_ids' => array_map('intval', $ids)]);
        }
        $n = Game::adopt($project, $ids);

        return back()->with('ok', $n === 1 ? 'Eine Aufgabe übernommen.' : "$n Aufgaben übernommen.");
    }

    private function rules(): array
    {
        return ['title' => 'required|string|max:200', 'hint' => 'nullable|string|max:400', 'medium' => 'required|in:foto,video,text,ohne', 'points' => 'required|integer|between:0,500', 'unlock_at' => 'nullable|date'];
    }

    public function store(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $d = $r->validate($this->rules());
        $project->challenges()->create($d + ['category' => 'Eigene', 'secret' => $r->boolean('secret'), 'position' => 1000]);

        return back()->with('ok', 'Eure Aufgabe ist dabei.');
    }

    public function update(Request $r, Project $project, Challenge $challenge)
    {
        Access::authorize('edit', $project);
        abort_unless($challenge->project_id === $project->id, 404);
        match ($r->input('aktion')) {
            'kopieren' => $challenge->replicate(['source_id'])->fill(['title' => mb_substr($challenge->title.' (Kopie)', 0, 200)])->save(),
            'schalten' => $challenge->update(['active' => ! $challenge->active]),
            default => $challenge->update($r->validate($this->rules()) + ['secret' => $r->boolean('secret')]),
        };

        return back()->with('ok', 'Gespeichert.');
    }

    public function teams(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $d = $r->validate(['namen' => 'nullable|string|max:1000', 'aus_tischen' => 'boolean']);
        if ($r->boolean('aus_tischen')) {
            foreach ($project->tables as $t) {
                $project->teams()->firstOrCreate(['table_id' => $t->id], ['name' => 'Team '.$t->name]);
            }
        }
        foreach (array_slice(array_filter(array_map('trim', explode("\n", $d['namen'] ?? ''))), 0, 60) as $n) {
            $project->teams()->firstOrCreate(['name' => mb_substr($n, 0, 60)]);
        }

        return back()->with('ok', 'Die Teams stehen.');
    }

    public function question(Request $r, Project $project)
    {
        Access::authorize('edit', $project);
        $d = $r->validate(['art' => 'required|in:quiz,poll,award', 'text' => 'required|string|max:300', 'optionen' => 'required_unless:art,award|nullable|string|max:1000', 'richtig' => 'nullable|integer|min:1']);
        $opt = array_values(array_filter(array_map('trim', explode("\n", $d['optionen'] ?? ''))));
        if ($d['art'] !== 'award' && (count($opt) < 2 || count($opt) > 8)) {
            throw new \DomainException('Bitte zwei bis acht Antworten angeben, eine je Zeile.');
        }
        if ($d['art'] === 'quiz' && (($d['richtig'] ?? 0) < 1 || $d['richtig'] > count($opt))) {
            throw new \DomainException('Bitte angeben, welche Antwort richtig ist.');
        }
        $project->questions()->create(['kind' => $d['art'], 'text' => $d['text'], 'options' => $opt, 'correct' => $d['art'] === 'quiz' ? $d['richtig'] - 1 : null, 'state' => 'hidden', 'position' => $project->questions()->count()]);

        return back()->with('ok', 'Die Frage ist angelegt und noch verdeckt.');
    }

    public function questionState(Request $r, Project $project, Question $question)
    {
        abort_unless(Access::can('edit', $project) || Access::can('moderate', $project), 404);
        abort_unless($question->project_id === $project->id, 404);
        $r->validate(['state' => 'required|in:hidden,open,closed,revealed,loeschen']);
        $r->state === 'loeschen' ? $question->delete() : $question->update(['state' => $r->state]);

        return back();
    }

    public function certificates(Project $project)
    {
        Access::authorize('moderate', $project);
        $top = array_filter(Game::board($project), fn ($x) => $x['rank'] <= 3 && $x['points'] > 0);
        if (! $top) {
            throw new \DomainException('Für Urkunden braucht es mindestens eine freigegebene Aufgabe.');
        }

        return response(Qr::pdf('druck.urkunden', ['project' => $project, 'plaetze' => array_slice($top, 0, 20)], 'landscape'), 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="urkunden.pdf"']);
    }

    public function moderation(Project $project)
    {
        Access::authorize('moderate', $project);

        return view('projekt.moderation', ['project' => $project->load('entitlements'),
            'offen' => $project->submissions()->with(['challenge', 'guest', 'media', 'team'])->where('status', 'pending')->oldest()->limit(60)->get(),
            'erledigt' => $project->submissions()->with(['challenge', 'guest', 'media'])->where('status', '!=', 'pending')->latest('updated_at')->limit(30)->get(),
            'medien' => $project->media()->with('guest')->whereNotNull('guest_id')->where('purpose', 'guest')->where('moderation', 'pending')->oldest()->limit(60)->get(),
            'eintraege' => $project->entries()->with('media')->where('moderation', 'pending')->oldest()->limit(60)->get(),
            'meldungen' => \App\Models\Report::where('project_id', $project->id)->where('kind', 'meldung')->where('status', 'open')->with('media')->get(),
            'gaeste' => $project->guests()->latest()->limit(200)->get(), 'songs' => $project->songs()->withCount('votes')->orderByDesc('votes_count')->get()]);
    }

    public function moderate(Request $r, Project $project, Submission $submission)
    {
        Access::authorize('moderate', $project);
        abort_unless($submission->project_id === $project->id, 404);
        $d = $r->validate(['status' => 'required|in:approved,rejected,revoked', 'grund' => 'nullable|string|max:200']);
        Game::moderate($submission, $d['status'], $d['grund'] ?? null);
        Audit::log('einreichung.'.$d['status'], $project, ['id' => $submission->id]);

        return back();
    }

    public function moderateMedia(Request $r, Project $project, string $media)
    {
        Access::authorize('moderate', $project);
        $m = Media::where('project_id', $project->id)->where('public_id', $media)->firstOrFail();
        $r->validate(['status' => 'required|in:approved,rejected']);
        $m->update(['moderation' => $r->status]);
        \App\Models\Report::where('media_id', $m->id)->update(['status' => 'done']);

        return back();
    }

    public function moderateEntry(Request $r, Project $project, Entry $entry)
    {
        Access::authorize('moderate', $project);
        abort_unless($entry->project_id === $project->id, 404);
        $r->validate(['status' => 'required|in:approved,rejected']);
        $entry->update(['moderation' => $r->status]);
        $entry->media?->update(['moderation' => $r->status]);

        return back();
    }

    public function blockGuest(Project $project, Guest $guest)
    {
        Access::authorize('moderate', $project);
        abort_unless($guest->project_id === $project->id, 404);
        $guest->update(['blocked_at' => $guest->blocked_at ? null : now()]);
        Audit::log('gast.gesperrt', $project, ['id' => $guest->id]);

        return back();
    }

    public function song(Request $r, Project $project, Song $song)
    {
        Access::authorize('moderate', $project);
        abort_unless($song->project_id === $project->id, 404);
        $song->update(['status' => $r->validate(['status' => 'required|in:wish,queued,played,declined'])['status']]);

        return back();
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\BingoCard;
use App\Models\Guest;
use App\Models\Project;
use App\Models\Question;
use App\Models\Song;
use App\Models\SongVote;
use App\Models\Vote;
use App\Services\Access;
use App\Services\Game;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PlayController extends Controller
{
    private function p(Request $r): Project { return $r->attributes->get('project'); }

    private function g(Request $r): Guest { return $r->attributes->get('guest') ?? abort(403, 'Bitte wählt zuerst einen Namen.'); }

    private function need(Request $r, string $feature): Project
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature($feature), 404);

        return $p;
    }

    public function index(Request $r)
    {
        $p = $this->p($r);
        abort_unless(collect(['fotoaufgaben', 'gastuploads', 'bingo', 'quiz', 'musikwuensche', 'gaestebuch'])->contains(fn ($f) => $p->hasFeature($f)), 404);
        $g = $r->attributes->get('guest');
        $tisch = $p->tables()->find($r->session()->get('tisch.'.$p->id));

        return view('besucher.mitmachen', ['tisch' => $tisch, 'vorschlag' => Game::teamFor($p, $tisch?->id), 'teams' => $p->teams, 'g' => Game::settings($p), 'spielstand' => Game::state($p),
            'aufgabe' => $g ? Assignment::with('challenge')->where('guest_id', $g->id)->whereIn('status', ['open', 'rejected'])->latest('id')->first() : null,
            'verlauf' => $g ? $g->submissions()->with('challenge')->latest()->limit(20)->get() : collect(), 'punkte' => $g ? (int) $g->points()->sum('points') : 0]);
    }

    public function join(Request $r)
    {
        $p = $this->p($r);
        $d = $r->validate(['alias' => 'required|string|min:2|max:40', 'team' => 'nullable|integer']);
        $team = filled($d['team'] ?? null) ? $p->teams()->findOrFail($d['team'])->id : null;
        if (Game::settings($p)['mode'] === 'teams') {
            $team ??= Game::teamFor($p, $r->session()->get('tisch.'.$p->id));
        } else {
            $team = null;
        }
        if ($g = $r->attributes->get('guest')) {
            $g->update(['alias' => $d['alias'], 'team_id' => $team]);
        } else {
            if ($p->guests()->count() >= $p->limit('gaeste')) {
                throw new \DomainException('Die maximale Zahl an Mitspielenden ist erreicht.');
            }
            Access::createGuest($p, $d['alias'], $team);
        }

        return redirect($p->siteUrl('mitmachen'));
    }

    public function draw(Request $r)
    {
        $p = $this->need($r, 'fotoaufgaben');
        $a = Game::draw($p, $this->g($r), $r->input('art'));

        return redirect($p->siteUrl('mitmachen').'#aufgabe')->with($a ? [] : ['ok' => $p->challenges()->where('active', true)->exists() ? 'Ihr habt alle passenden Aufgaben gesehen. Respekt!' : 'Die Aufgaben werden gerade noch vorbereitet. Schaut später wieder vorbei.']);
    }

    private function mine(Request $r, int $id): Assignment { return Assignment::with('challenge')->where('guest_id', $this->g($r)->id)->findOrFail($id); }

    public function skip(Request $r, int $assignment)
    {
        $p = $this->need($r, 'fotoaufgaben');
        Game::skip($p, $this->g($r), $this->mine($r, $assignment));
        $neu = Game::draw($p, $this->g($r));

        return redirect($p->siteUrl('mitmachen').'#aufgabe')->with($neu ? [] : ['ok' => 'Ihr habt alle passenden Aufgaben gesehen. Respekt!']);
    }

    public function submit(Request $r, int $assignment)
    {
        $p = $this->need($r, 'fotoaufgaben');
        $d = $r->validate(['schluessel' => 'required|string|max:80', 'medium' => 'nullable|string', 'text' => 'nullable|string|max:2000']);
        $m = filled($d['medium'] ?? null) ? $p->media()->where('public_id', $d['medium'])->where('guest_id', $this->g($r)->id)->firstOrFail() : null;
        $s = Game::submit($p, $this->g($r), $this->mine($r, $assignment), $d['schluessel'], $m, $d['text'] ?? null);

        return $r->expectsJson() ? response()->json(['id' => $s->id, 'status' => $s->status]) : redirect($p->siteUrl('mitmachen'))->with('ok', 'Eingereicht! Sobald die Moderation zustimmt, gibt es Punkte.');
    }

    public function board(Request $r)
    {
        $p = $this->need($r, 'rangliste');
        $g = Game::settings($p);
        $final = Game::state($p) === 'over';
        $rows = $g['mode'] !== 'frei' && ($g['show_board'] || $final || Access::can('moderate', $p, $r)) ? Game::board($p) : [];
        if ($r->expectsJson()) {
            return response()->json(['rows' => $rows, 'final' => $final]);
        }

        return view('besucher.rangliste', ['rows' => $rows, 'final' => $final, 'beamer' => $r->boolean('beamer'), 'modus' => $g['mode']]);
    }

    public function bingo(Request $r)
    {
        $p = $this->need($r, 'bingo');
        if (! $g = $r->attributes->get('guest')) {
            return redirect($p->siteUrl('mitmachen'));
        }
        $card = BingoCard::where('guest_id', $g->id)->first();
        if (! $card) {
            $felder = $p->setting('bingo.felder') ?: self::bingoWords();
            // 24 zufällige Felder rund um ein freies Mittelfeld – jede Karte ist anders gemischt
            $f = collect($felder)->shuffle()->take(24)->values()->all();
            array_splice($f, 12, 0, ['★ Frei']);
            $card = BingoCard::firstOrCreate(['project_id' => $p->id, 'guest_id' => $g->id], ['fields' => $f, 'marked' => [12]]);
        }

        return view('besucher.bingo', ['karte' => $card, 'reihen' => self::lines($card->marked)]);
    }

    public static function bingoWords(): array
    {
        return ['Jemand wischt sich eine Träne weg', 'Ein Kind schläft ein', 'Schuhe ausgezogen', 'Rede dauert länger als geplant', 'Zwei Gäste im gleichen Outfit', 'Jemand sucht sein Glas', 'Polonaise', 'Lieblingslied der Neunziger', 'Handy klingelt', 'Oma tanzt', 'Jemand sagt „Weißt du noch?“', 'Gruppenfoto mit geschlossenen Augen', 'Blumen im Haar', 'Nachschlag beim Dessert', 'Jemand fotografiert das Essen', 'Spontane Umarmung', 'Krawatte gelockert', 'Alle singen mit', 'Jemand erzählt vom Kennenlernen', 'Glas klirrt', 'Lachen am Nebentisch', 'Sternenhimmel', 'Geschenk wird geschüttelt', 'Kind auf der Tanzfläche', 'Zwei Menschen werden Freunde', 'Jemand hält eine Kerze', 'Selfie mit Trauzeugin oder Trauzeuge', 'Kuss auf die Wange', 'Jemand richtet eine Frisur', 'Applaus ohne Grund'];
    }

    /** @return list<list<int>> vollständige Reihen */
    public static function lines(array $m): array
    {
        $l = [[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]];
        for ($i = 0; $i < 5; $i++) {
            $l[] = range($i * 5, $i * 5 + 4);
            $l[] = range($i, $i + 20, 5);
        }

        return array_values(array_filter($l, fn ($x) => ! array_diff($x, $m)));
    }

    public function mark(Request $r)
    {
        $p = $this->need($r, 'bingo');
        $i = $r->validate(['feld' => 'required|integer|between:0,24'])['feld'];
        DB::transaction(function () use ($r, $i) {
            $c = BingoCard::where('guest_id', $this->g($r)->id)->lockForUpdate()->firstOrFail();
            $m = $c->marked;
            if ((int) $i !== 12) {
                $m = in_array((int) $i, $m) ? array_values(array_diff($m, [(int) $i])) : [...$m, (int) $i];
            }
            $c->update(['marked' => $m, 'bingo_at' => self::lines($m) ? ($c->bingo_at ?? now()) : null]);
        });

        return redirect($p->siteUrl('bingo').'#karte');
    }

    public function quiz(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('quiz') || $p->hasFeature('abstimmung') || $p->hasFeature('awards'), 404);
        $g = $r->attributes->get('guest');
        $q = $p->questions()->where('state', '!=', 'hidden')->withCount('votes')->with(['votes' => fn ($v) => $v->select('question_id', 'option', 'media_id', 'guest_id')])->get()->map(function (Question $x) use ($g) {
            $show = $x->state === 'revealed' || ($x->kind === 'poll' && $x->state !== 'hidden');
            $counts = $x->votes->countBy('option');

            // Lösung und Verteilung verlassen den Server erst nach dem Auflösen
            return ['id' => $x->id, 'kind' => $x->kind, 'text' => $x->text, 'options' => $x->options, 'state' => $x->state, 'mine' => $g ? $x->votes->firstWhere('guest_id', $g->id) : null, 'total' => $x->votes_count,
                'counts' => $show ? $counts->all() : null, 'correct' => $x->state === 'revealed' ? $x->correct : null, 'winner' => $x->kind === 'award' && $x->state === 'revealed' ? $x->votes->countBy('media_id')->sortDesc()->keys()->first() : null];
        });
        if ($r->expectsJson()) {
            return response()->json($q->map(fn ($x) => collect($x)->except('mine')));
        }
        $bilder = $p->media()->whereNotNull('guest_id')->where('purpose', 'guest')->where('status', 'ready')->where('moderation', 'approved')->where('public_consent', true)->where('kind', 'image')->latest('id')->limit(60)->get();

        return view('besucher.quiz', ['fragen' => $q, 'bilder' => $bilder]);
    }

    public function answer(Request $r, int $question)
    {
        $p = $this->p($r);
        $g = $this->g($r);
        $q = $p->questions()->findOrFail($question);
        abort_unless($p->hasFeature(['quiz' => 'quiz', 'poll' => 'abstimmung', 'award' => 'awards'][$q->kind]), 404);
        if ($q->state !== 'open') {
            throw new \DomainException('Diese Frage ist nicht mehr offen.');
        }
        if ($q->kind === 'award') {
            $m = $p->media()->where('public_id', $r->input('medium'))->firstOrFail();
            abort_unless($m->isVisibleToGuests(), 404);
            Vote::updateOrCreate(['question_id' => $q->id, 'guest_id' => $g->id], ['media_id' => $m->id]);
        } else {
            $o = $r->validate(['option' => 'required|integer|min:0'])['option'];
            abort_unless(isset($q->options[$o]), 422);
            if ($q->kind === 'quiz' && Vote::where(['question_id' => $q->id, 'guest_id' => $g->id])->exists()) {
                throw new \DomainException('Eure Antwort steht schon fest.');
            }
            Vote::updateOrCreate(['question_id' => $q->id, 'guest_id' => $g->id], ['option' => $o]);
        }

        return redirect($p->siteUrl('quiz').'#frage-'.$q->id);
    }

    private function songs(Project $p)
    {
        return $p->songs()->withCount('votes')->whereIn('status', ['wish', 'queued'])->orderByDesc('votes_count')->orderBy('id')->limit(200)->get();
    }

    public function music(Request $r)
    {
        $p = $this->need($r, 'musikwuensche');
        $g = $r->attributes->get('guest');

        return view('besucher.musik', ['songs' => $this->songs($p), 'meine' => $g ? SongVote::where('guest_id', $g->id)->pluck('song_id')->all() : []]);
    }

    public function wish(Request $r)
    {
        $p = $this->need($r, 'musikwuensche');
        $g = $this->g($r);
        $d = $r->validate(['titel' => 'required|string|max:150', 'interpret' => 'nullable|string|max:150']);
        $key = Str::slug($d['titel'].' '.($d['interpret'] ?? ''), ' ', 'de') ?: Str::lower($d['titel']);
        if ($p->songs()->where('guest_id', $g->id)->count() >= 5 && ! $p->songs()->where('key', $key)->exists()) {
            throw new \DomainException('Fünf eigene Wünsche je Gast. Stimmt gern noch für andere Titel ab.');
        }
        $s = Song::createOrFirst(['project_id' => $p->id, 'key' => $key], ['guest_id' => $g->id, 'title' => $d['titel'], 'artist' => $d['interpret'] ?? null]);
        SongVote::createOrFirst(['song_id' => $s->id, 'guest_id' => $g->id]);

        return redirect($p->siteUrl('musik'))->with('ok', $s->wasRecentlyCreated ? 'Der Wunsch steht auf der Liste.' : 'Den Titel gab es schon, eure Stimme zählt dazu.');
    }

    public function voteSong(Request $r, int $song)
    {
        $p = $this->need($r, 'musikwuensche');
        $s = $p->songs()->findOrFail($song);
        $v = SongVote::where(['song_id' => $s->id, 'guest_id' => $this->g($r)->id])->first();
        $v ? $v->delete() : SongVote::createOrFirst(['song_id' => $s->id, 'guest_id' => $this->g($r)->id]);

        return redirect($p->siteUrl('musik'));
    }

    public function dj(Request $r)
    {
        $p = $this->need($r, 'musikwuensche');
        abort_unless(Access::can('moderate', $p, $r), 404);

        return view('besucher.dj', ['songs' => $this->songs($p), 'gespielt' => $p->songs()->where('status', 'played')->latest('updated_at')->limit(20)->get()]);
    }

    public function wall(Request $r)
    {
        $this->need($r, 'fotowand');

        return view('besucher.wand', ['adresse' => preg_replace('~^https?://~', '', url('/'))]);
    }

    /** Nur freigegebene Bilder mit Zustimmung zur öffentlichen Anzeige. */
    public function wallData(Request $r)
    {
        $p = $this->need($r, 'fotowand');
        $m = $p->media()->with('guest')->whereNotNull('guest_id')->where('purpose', 'guest')->where('status', 'ready')->where('moderation', 'approved')->where('public_consent', true)->whereIn('kind', ['image', 'video'])->latest('updated_at')->limit(80)->get();

        return response()->json($m->map(fn ($x) => ['id' => $x->public_id, 'url' => $x->url($x->kind === 'video' ? 'poster' : 'lg'), 'von' => $x->guest?->alias]));
    }
}

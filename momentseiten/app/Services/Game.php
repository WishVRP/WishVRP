<?php

namespace App\Services;

use App\Models\Assignment;
use App\Models\Challenge;
use App\Models\Guest;
use App\Models\Media;
use App\Models\PointEntry;
use App\Models\Project;
use App\Models\Submission;
use DomainException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class Game
{
    /** Einstellungen: mode frei|einzel|teams, starts_at, ends_at, jokers, attempts, missions_per_guest, team_by tisch|zufall|eigen */
    public static function settings(Project $p): array
    {
        return array_replace(['mode' => 'einzel', 'team_by' => 'tisch', 'starts_at' => null, 'ends_at' => null, 'jokers' => 2, 'attempts' => 3, 'missions_per_guest' => 1, 'show_board' => true], $p->setting('game', []));
    }

    public static function state(Project $p): string
    {
        $s = self::settings($p);

        return match (true) {
            $s['starts_at'] && now()->lt($s['starts_at']) => 'soon',
            $s['ends_at'] && now()->gte($s['ends_at']) => 'over',
            default => 'open',
        };
    }

    public static function available(Project $p, Guest $g): Collection
    {
        $cats = array_filter(['fotoaufgaben' => false, 'missionen' => true], fn ($secret, $f) => $p->hasFeature($f), ARRAY_FILTER_USE_BOTH);

        return Challenge::where('project_id', $p->id)->where('active', true)->whereIn('secret', array_values($cats))
            ->where(fn ($q) => $q->whereNull('unlock_at')->orWhere('unlock_at', '<=', now()))
            ->whereNotIn('id', Assignment::where('guest_id', $g->id)->select('challenge_id'))->get();
    }

    /** Geheime Missionen werden zuerst verteilt, höchstens so viele wie eingestellt, möglichst jede nur einmal. */
    public static function draw(Project $p, Guest $g, ?string $medium = null): ?Assignment
    {
        self::assertOpen($p);

        return DB::transaction(function () use ($p, $g, $medium) {
            Guest::whereKey($g->id)->lockForUpdate()->first();
            if ($open = Assignment::where('guest_id', $g->id)->where('status', 'open')->latest('id')->first()) {
                return $open;
            }
            $pool = self::available($p, $g);
            if ($medium === 'ohne') {
                $pool = $pool->whereIn('medium', ['text', 'ohne']);
            }
            $mine = Assignment::where('guest_id', $g->id)->whereHas('challenge', fn ($q) => $q->where('secret', true))->count();
            $secret = $pool->where('secret', true);
            $useSecret = $secret->isNotEmpty() && $mine < self::settings($p)['missions_per_guest'];
            if ($useSecret) {
                $taken = Assignment::whereIn('challenge_id', $secret->pluck('id'))->pluck('challenge_id');
                $free = $secret->whereNotIn('id', $taken);
                $pool = $free->isNotEmpty() ? $free : $secret;
            } else {
                $pool = $pool->where('secret', false);
            }

            return $pool->isEmpty() ? null : Assignment::create(['guest_id' => $g->id, 'challenge_id' => $pool->random()->id]);
        });
    }

    public static function skip(Project $p, Guest $g, Assignment $a): void
    {
        self::assertOpen($p);
        DB::transaction(function () use ($p, $g, $a) {
            $g = Guest::whereKey($g->id)->lockForUpdate()->first();
            abort_unless($a->guest_id === $g->id, 404);
            if ($a->fresh()->status !== 'open') {
                return;
            }
            // Geheime Aufgaben dürfen immer kostenlos abgelehnt werden.
            if (! $a->challenge->secret) {
                if ($g->jokers_used >= self::settings($p)['jokers']) {
                    throw new DomainException('Eure Joker sind aufgebraucht. Ihr könnt die Aufgabe aber einfach offen lassen.');
                }
                $g->increment('jokers_used');
            }
            $a->update(['status' => 'skipped']);
        });
    }

    public static function submit(Project $p, Guest $g, Assignment $a, string $clientKey, ?Media $media, ?string $text): Submission
    {
        return DB::transaction(function () use ($p, $g, $a, $clientKey, $media, $text) {
            Guest::whereKey($g->id)->lockForUpdate()->first();
            if ($old = Submission::where('guest_id', $g->id)->where('client_key', $clientKey)->first()) {
                return $old; // erneute Übermittlung nach Netzabbruch
            }
            self::assertOpen($p);
            $a = $a->fresh('challenge');
            abort_unless($a->guest_id === $g->id && $a->challenge->project_id === $p->id, 404);
            if (! in_array($a->status, ['open', 'rejected'], true)) {
                throw new DomainException('Diese Aufgabe ist bereits eingereicht.');
            }
            if (Submission::where('guest_id', $g->id)->where('challenge_id', $a->challenge_id)->count() >= self::settings($p)['attempts']) {
                throw new DomainException('Für diese Aufgabe sind keine weiteren Versuche möglich.');
            }
            $needsMedia = in_array($a->challenge->medium, ['foto', 'video'], true);
            if ($needsMedia && ! $media || ! $needsMedia && blank($text) && ! $media) {
                throw new DomainException($needsMedia ? 'Bitte nehmt zuerst ein Foto oder Video auf.' : 'Bitte schreibt kurz auf, was ihr erlebt habt.');
            }
            if ($media && ($media->guest_id !== $g->id || $media->project_id !== $p->id)) {
                abort(404);
            }
            $s = Submission::create(['project_id' => $p->id, 'guest_id' => $g->id, 'team_id' => $g->team_id, 'challenge_id' => $a->challenge_id, 'media_id' => $media?->id, 'text' => $text, 'client_key' => $clientKey]);
            $a->update(['status' => 'submitted']);

            return $s;
        });
    }

    public static function moderate(Submission $s, string $to, ?string $reason = null): void
    {
        if (in_array($to, ['rejected', 'revoked'], true) && blank($reason)) {
            throw new DomainException('Bitte gebt eine kurze Begründung an.');
        }
        DB::transaction(function () use ($s, $to, $reason) {
            $s = Submission::whereKey($s->id)->lockForUpdate()->first();
            $allowed = ['pending' => ['approved', 'rejected'], 'approved' => ['revoked'], 'rejected' => ['approved'], 'revoked' => ['approved']];
            if (! in_array($to, $allowed[$s->status], true)) {
                return;
            }
            if ($to === 'approved' && $s->media && $s->media->status !== 'ready') {
                throw new DomainException('Das Medium wird noch geprüft.');
            }
            $s->update(['status' => $to, 'reason' => $reason, 'moderated_by' => auth()->id()]);
            $s->media?->update(['moderation' => $to === 'approved' ? 'approved' : 'rejected']);
            Assignment::where('guest_id', $s->guest_id)->where('challenge_id', $s->challenge_id)->update(['status' => $to === 'approved' ? 'approved' : 'rejected']);
            // Journal: Sollstand minus gebuchter Stand – parallel oder wiederholt entsteht nie eine zweite Gutschrift.
            $booked = (int) PointEntry::where('submission_id', $s->id)->sum('points');
            $due = $to === 'approved' ? $s->challenge->points : 0;
            if ($due !== $booked) {
                $n = PointEntry::where('submission_id', $s->id)->count() + 1;
                PointEntry::create(['project_id' => $s->project_id, 'guest_id' => $s->guest_id, 'team_id' => $s->team_id, 'submission_id' => $s->id, 'points' => $due - $booked,
                    'reason' => $to === 'approved' ? 'Aufgabe gelöst' : 'Zurückgenommen: '.$reason, 'idempotency_key' => "sub-$s->id-$n"]);
            }
        });
    }

    /** @return list<array{rank:int,name:string,points:int}> Gleichstände teilen sich den Rang (1, 1, 3). */
    public static function board(Project $p): array
    {
        $teams = self::settings($p)['mode'] === 'teams';
        $rows = $teams
            ? DB::select('select t.name, coalesce(sum(pe.points),0)::int points from teams t left join point_entries pe on pe.team_id = t.id where t.project_id = ? group by t.id order by points desc, t.name', [$p->id])
            : DB::select('select g.alias as name, coalesce(sum(pe.points),0)::int points from guests g left join point_entries pe on pe.guest_id = g.id where g.project_id = ? and g.blocked_at is null group by g.id order by points desc, g.alias limit 200', [$p->id]);
        $out = [];
        foreach ($rows as $i => $r) {
            $out[] = ['rank' => $i && $rows[$i - 1]->points === $r->points ? $out[$i - 1]['rank'] : $i + 1, 'name' => $r->name, 'points' => $r->points];
        }

        return $out;
    }

    public static function teamFor(Project $p, ?int $tableId): ?int
    {
        $s = self::settings($p);
        if ($s['mode'] !== 'teams') {
            return null;
        }
        if ($tableId && $s['team_by'] !== 'zufall' && $t = $p->teams()->where('table_id', $tableId)->first()) {
            return $t->id;
        }

        return $s['team_by'] === 'zufall' ? $p->teams()->withCount('guests')->orderBy('guests_count')->inRandomOrder()->first()?->id : null;
    }

    private static function assertOpen(Project $p): void
    {
        $st = self::state($p);
        if ($st !== 'open') {
            throw new DomainException($st === 'soon' ? 'Das Spiel hat noch nicht begonnen.' : 'Das Spiel ist beendet. Danke fürs Mitmachen!');
        }
    }

    /** Übernimmt Bibliotheksaufgaben als eigene Kopien ins Projekt. */
    public static function adopt(Project $p, iterable $ids): int
    {
        $n = 0;
        $have = $p->challenges()->pluck('source_id')->all();
        foreach (Challenge::whereNull('project_id')->whereIn('id', $ids)->whereNotIn('id', array_filter($have))->get() as $c) {
            Challenge::create(['project_id' => $p->id, 'source_id' => $c->id, 'position' => $c->position] + $c->only(['title', 'hint', 'category', 'medium', 'age', 'accessible', 'effort', 'moment', 'points', 'secret']));
            $n++;
        }

        return $n;
    }
}

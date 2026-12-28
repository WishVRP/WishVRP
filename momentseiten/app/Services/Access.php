<?php

namespace App\Services;

use App\Models\Guest;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;

/** Zentrale serverseitige Rechteprüfung für Projekte. */
class Access
{
    private const ROLES = [
        'owner' => ['view', 'edit', 'publish', 'moderate', 'guests', 'export', 'qr', 'team', 'billing', 'delete'],
        'manager' => ['view', 'edit', 'publish', 'moderate', 'guests', 'export', 'qr'],
        'moderator' => ['view', 'moderate'],
        'designer' => ['view', 'edit'],
        'family' => ['view', 'contribute'],
    ];

    public static function role(?User $user, Project $project): ?string
    {
        if ($user) {
            if ($project->owner_id === $user->id) {
                return 'owner';
            }

            return $project->memberships->firstWhere('user_id', $user->id)?->role;
        }

        return null;
    }

    /** Anonyme Entwürfe gehören dem Browser, in dem sie begonnen wurden. */
    public static function ownsDraft(Request $request, Project $project): bool
    {
        $token = $request->session()->get('entwuerfe.'.$project->public_id);

        return $project->owner_id === null && $project->draft_token_hash && is_string($token) && hash_equals($project->draft_token_hash, hash('sha256', $token));
    }

    public static function can(string $ability, Project $project, ?Request $request = null): bool
    {
        $request ??= request();
        if (in_array($ability, ['view', 'edit'], true) && self::ownsDraft($request, $project)) {
            return true;
        }
        $role = self::role($request->user(), $project);

        return $role !== null && in_array($ability, self::ROLES[$role] ?? [], true);
    }

    public static function authorize(string $ability, Project $project): void
    {
        // 404 statt 403: fremde Projekte geben ihre Existenz nicht preis.
        abort_unless(self::can($ability, $project), 404);
    }

    private static function pinKey(Project $p): string { return "pin.$p->id"; }

    public static function grantPin(Request $r, Project $p): void
    {
        $r->session()->put(self::pinKey($p), hash('sha256', (string) $p->pin_hash));
    }

    /** ok | private | pin | expired | blocked | draft */
    public static function visit(Request $request, Project $project): string
    {
        if ($project->status === 'blocked') {
            return 'blocked';
        }
        $member = self::can('view', $project, $request);
        if ($project->expires_at?->isPast() || $project->status === 'expired') {
            return 'expired';
        }
        if (! $project->isLive()) {
            return 'draft';
        }
        if ($member) {
            return 'ok';
        }
        if ($project->visibility === 'private') {
            return 'private';
        }
        if ($project->pin_hash && ! hash_equals(hash('sha256', $project->pin_hash), (string) $request->session()->get(self::pinKey($project)))) {
            return 'pin';
        }

        return 'ok';
    }

    public static function guest(Request $request, Project $project): ?Guest
    {
        $token = $request->cookie('gast_'.$project->public_id);
        if (! is_string($token) || $token === '') {
            return null;
        }

        return $project->guests()->where('token_hash', hash('sha256', $token))->whereNull('blocked_at')->first();
    }

    public static function createGuest(Project $project, string $alias, ?int $teamId = null): Guest
    {
        $token = Str::random(48);
        $guest = $project->guests()->create(['alias' => $alias, 'team_id' => $teamId, 'token_hash' => hash('sha256', $token)]);
        Cookie::queue(Cookie::make('gast_'.$project->public_id, $token, 60 * 24 * 90, '/', null, app()->isProduction(), true, false, 'lax'));

        return $guest;
    }
}

<?php

namespace App\Http\Middleware;

use App\Models\Project;
use App\Services\Access;
use Closure;
use Illuminate\Http\Request;

/** Prüft jeden Aufruf unter /s/ serverseitig auf Freigabe, PIN und Laufzeit. */
class ResolveVisitor
{
    public function handle(Request $request, Closure $next)
    {
        $project = Project::with(['entitlements', 'memberships', 'publishedRevision'])->where('slug', $request->route('slug'))->firstOrFail();
        $request->route()->forgetParameter('slug');
        $request->attributes->set('project', $project);
        $state = Access::visit($request, $project);
        if ($request->is('s/*/pin') && $state === 'pin') {
            return $next($request);
        }
        if ($state === 'pin' && $request->isMethod('GET') && ! $request->expectsJson()) {
            $request->session()->put('weiter.'.$project->id, $request->url());
        }
        if ($state !== 'ok') {
            if ($request->expectsJson()) {
                abort(403);
            }

            return response()->view('besucher.gesperrt', ['project' => $project, 'state' => $state], ['pin' => 200, 'expired' => 410][$state] ?? 404);
        }
        $guest = Access::guest($request, $project);
        $request->attributes->set('guest', $guest);
        view()->share(['project' => $project, 'guest' => $guest, 'doc' => $project->publishedRevision->content]);

        return $next($request);
    }
}

<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Öffentliche Seiten haben genau eine Adresse: mit Schrägstrich am Ende. */
class TrailingSlash
{
    public function handle(Request $request, Closure $next)
    {
        $path = $request->getPathInfo();
        $res = $next($request);
        if ($request->isMethod('GET') && $request->attributes->get('oeffentlich') && $path !== '/' && ! str_ends_with($path, '/') && ! str_contains(basename($path), '.')) {
            $q = $request->getQueryString();

            return redirect(url('/').$path.'/'.($q ? "?$q" : ''), 301);
        }

        return $res;
    }
}

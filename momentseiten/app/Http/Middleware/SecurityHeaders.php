<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next)
    {
        $nonce = Vite::useCspNonce();
        $res = $next($request);
        $admin = $request->is('admin*') || $request->is('livewire*') || $request->is('filament*');
        $s3 = config('filesystems.medien_disk') === 's3' ? ' '.config('filesystems.disks.s3.endpoint') : '';
        // Filament benötigt Inline-Skripte und Alpine-Ausdrücke; öffentliche Seiten kommen ohne aus.
        $csp = $admin
            ? "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'"
            : "default-src 'self'; script-src 'self' 'nonce-$nonce'; style-src 'self' 'nonce-$nonce'; img-src 'self' data: blob:$s3; media-src 'self' blob:$s3; font-src 'self'; connect-src 'self'; form-action 'self' https://checkout.stripe.com";
        $h = $res->headers;
        $h->set('Content-Security-Policy', $csp."; frame-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
        $h->set('X-Content-Type-Options', 'nosniff');
        $h->set('Referrer-Policy', $request->is('s/*', 'q/*', 'projekt/*', 'editor/*', 'auftrag/*', 'einladung/*') ? 'no-referrer' : 'strict-origin-when-cross-origin');
        $h->set('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(), browsing-topics=()');
        if ($request->isSecure()) {
            $h->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }
        // Alles außerhalb der Marketingseiten: weder indexieren noch zwischenspeichern.
        if (! $request->attributes->get('oeffentlich')) {
            $h->set('X-Robots-Tag', 'noindex, nofollow, noarchive');
            if (! $h->has('X-Medien')) {
                $h->set('Cache-Control', 'private, no-store');
            }
            $h->remove('X-Medien');
        }

        return $res;
    }
}

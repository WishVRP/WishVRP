<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession;

/** Merkt sich nur echte Seitenaufrufe als „vorherige Seite“, nicht Bilder, eingebettete Vorschauen oder Abfragen. */
class SitzungStarten extends StartSession
{
    protected function storeCurrentUrl(Request $request, $session)
    {
        if (in_array($request->headers->get('Sec-Fetch-Dest', 'document'), ['document', ''], true) && ! $request->is('m/*', '*.json')) {
            parent::storeCurrentUrl($request, $session);
        }
    }
}

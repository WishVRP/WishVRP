<?php

namespace App\Http\Controllers;

use App\Models\Project;

/** Lokale Hilfsseiten für werkzeug/bilder.mjs. In Produktion gibt es diese Routen nicht. */
class VorschaubildController extends Controller
{
    public function vorlage(string $key)
    {
        $t = config("vorlagen.vorlagen.$key") ?? abort(404);
        $em = $t['bereich'] === 'evermemory';
        $p = Project::with('entitlements')->where('slug', $em ? 'demo-gedenkseite' : 'demo-hochzeit')->firstOrFail();
        $doc = $p->publishedRevision->content;
        $doc['theme'] = ['template' => $key, 'abstand' => 'normal'] + array_intersect_key($t, array_flip(['papier', 'tinte', 'akzent', 'schrift', 'cover', 'layout']));
        $bild = $p->media()->where('original_name', $t['bild'].'.jpg')->value('public_id');
        $doc['cover']['bild'] = $bild ?? $doc['cover']['bild'];
        if ($key === 'disco') {
            $doc['cover'] = ['titel' => 'Tilda wird 40', 'unterzeile' => 'Bringt gute Schuhe mit', 'datum' => '9. Oktober', 'ort' => 'Alte Druckerei'] + $doc['cover'];
        }
        if ($key === 'zeitstrahl') {
            $doc['sections'] = array_values(array_filter($doc['sections'], fn ($s) => $s['type'] !== 'leben'));
        }

        return view('besucher.seite', ['project' => $p, 'doc' => $doc, 'vorschau' => true, 'guest' => null]);
    }

    public function teilen(string $bereich)
    {
        return view('seo.teilen', ['b' => config("marke.bereiche.$bereich"), 'bild' => ['eventvault' => 'fest', 'evermemory' => 'fenster'][$bereich] ?? 'album']);
    }
}

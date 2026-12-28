<?php

namespace App\Support;

use App\Models\Project;

/** Ein Renderer für Editor, Vorschau und veröffentlichte Seite. */
class SiteRenderer
{
    public static function css(array $t): string
    {
        $f = config('vorlagen.schriften.'.$t['schrift']);
        $dark = Sections::contrast($t['papier'], '#FFFFFF') > Sections::contrast($t['papier'], '#000000');
        $onAccent = Sections::contrast($t['akzent'], '#FFFFFF') >= Sections::contrast($t['akzent'], '#1A1A1A') ? '#FFFFFF' : '#1A1A1A';
        // Zu schwache Akzente werden für Text auf die Tintenfarbe zurückgesetzt.
        $accentText = Sections::contrast($t['akzent'], $t['papier']) >= 4.5 ? $t['akzent'] : $t['tinte'];

        return ":root:root{--papier:{$t['papier']};--tinte:{$t['tinte']};--akzent:{$t['akzent']};--auf-akzent:$onAccent;--akzent-text:$accentText;--kopf:{$f['kopf']};--text:{$f['text']};color-scheme:".($dark ? 'dark' : 'light').'}';
    }

    public static function attributes(array $t): array
    {
        return ['data-vorlage' => $t['template'], 'data-cover' => $t['cover'], 'data-layout' => $t['layout'], 'data-abstand' => $t['abstand'], 'data-grau' => empty(config("vorlagen.vorlagen.{$t['template']}.grau")) ? '0' : '1'];
    }

    public static function body(Project $project, array $doc, bool $vorschau, $guest = null): string
    {
        return view('besucher.inhalt', ['project' => $project, 'doc' => $doc, 'vorschau' => $vorschau, 'guest' => $guest, 'medien' => self::media($project, $doc)])->render();
    }

    public static function media(Project $project, array $doc)
    {
        return $project->media()->whereIn('public_id', Sections::mediaIds($doc))->where('status', 'ready')->where('moderation', 'approved')->get()->keyBy('public_id');
    }
}

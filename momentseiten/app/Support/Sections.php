<?php

namespace App\Support;

use App\Models\Project;
use Illuminate\Support\Str;

/** Bausteine des Editors: Feldschema, Vorgaben, Bereinigung. Editor und fertige Seite nutzen dieselben Definitionen. */
class Sections
{
    private const EV = 'eventvault';

    private const EM = 'evermemory';

    public static function all(): array
    {
        static $c;
        $f = fn (string $label, string $type = 'text', array $x = []) => ['label' => $label, 'type' => $type] + $x;
        $list = fn (string $label, array $fields, string $item) => ['label' => $label, 'type' => 'list', 'fields' => $fields, 'item' => $item];

        return $c ??= [
            'text' => ['name' => 'Text', 'fields' => ['text' => $f('Text', 'textarea'), 'bild' => $f('Bild', 'media')]],
            'galerie' => ['name' => 'Galerie', 'fields' => ['bilder' => $f('Bilder', 'medias'), 'gast' => $f('Freigegebene Gästebilder zeigen', 'bool')]],
            'zitat' => ['name' => 'Zitat', 'fields' => ['text' => $f('Zitat', 'textarea'), 'quelle' => $f('Von')]],
            'video' => ['name' => 'Video', 'fields' => ['medium' => $f('Video', 'media', ['kind' => 'video']), 'text' => $f('Beschreibung', 'textarea')]],
            'audio' => ['name' => 'Tonaufnahme', 'fields' => ['medium' => $f('Aufnahme', 'media', ['kind' => 'audio']), 'text' => $f('Abschrift oder Beschreibung', 'textarea')]],
            'countdown' => ['bereich' => self::EV, 'name' => 'Countdown', 'fields' => ['datum' => $f('Beginn', 'datetime')]],
            'ablauf' => ['bereich' => self::EV, 'name' => 'Ablauf', 'fields' => ['tage' => $list('Programmpunkte', ['tag' => $f('Tag', 'text'), 'zeit' => $f('Uhrzeit'), 'titel' => $f('Programmpunkt'), 'ort' => $f('Ort')], 'Punkt')]],
            'anreise' => ['bereich' => self::EV, 'name' => 'Anreise', 'fields' => ['adresse' => $f('Adresse', 'textarea'), 'karte' => $f('Link zur Karte', 'url'), 'hinweis' => $f('Parken, Bahn, Shuttle', 'textarea')]],
            'unterkunft' => ['bereich' => self::EV, 'name' => 'Unterkunft', 'fields' => ['orte' => $list('Unterkünfte', ['name' => $f('Name'), 'text' => $f('Hinweis'), 'link' => $f('Link', 'url')], 'Unterkunft')]],
            'dresscode' => ['bereich' => self::EV, 'name' => 'Dresscode', 'fields' => ['text' => $f('Hinweis', 'textarea'), 'farben' => $list('Farben', ['farbe' => $f('Farbe', 'color')], 'Farbe')]],
            'wunschliste' => ['bereich' => self::EV, 'name' => 'Wunschliste', 'fields' => ['text' => $f('Hinweis', 'textarea'), 'wuensche' => $list('Wünsche', ['titel' => $f('Wunsch'), 'link' => $f('Link', 'url')], 'Wunsch')]],
            'faq' => ['name' => 'Häufige Fragen', 'fields' => ['fragen' => $list('Fragen', ['frage' => $f('Frage'), 'antwort' => $f('Antwort', 'textarea')], 'Frage')]],
            'rueckmeldung' => ['bereich' => self::EV, 'name' => 'Rückmeldung', 'feature' => 'rsvp', 'fields' => ['text' => $f('Einleitung', 'textarea'), 'frist' => $f('Antwort bis', 'date')]],
            'mitmachen' => ['bereich' => self::EV, 'name' => 'Fotoaufgaben & Spiele', 'feature' => 'gastuploads', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'gaestebuch' => ['bereich' => self::EV, 'name' => 'Gästebuch', 'feature' => 'gaestebuch', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'danke' => ['bereich' => self::EV, 'name' => 'Danksagung', 'fields' => ['text' => $f('Text', 'textarea'), 'bild' => $f('Bild', 'media')]],
            'leben' => ['bereich' => self::EM, 'name' => 'Lebensgeschichte', 'fields' => ['text' => $f('Text', 'textarea'), 'bild' => $f('Bild', 'media')]],
            'zeitleiste' => ['bereich' => self::EM, 'name' => 'Zeitleiste', 'fields' => ['stationen' => $list('Stationen', ['jahr' => $f('Jahr oder Zeitraum'), 'titel' => $f('Station'), 'text' => $f('Text', 'textarea'), 'bild' => $f('Bild', 'media')], 'Station')]],
            'dinge' => ['bereich' => self::EM, 'name' => 'Dinge, die erzählen', 'feature' => 'dinge', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'kondolenz' => ['bereich' => self::EM, 'name' => 'Kondolenzbuch', 'feature' => 'kondolenzbuch', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'kerzen' => ['bereich' => self::EM, 'name' => 'Virtuelle Kerzen', 'feature' => 'kerzen', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'familie' => ['bereich' => self::EM, 'name' => 'Beiträge der Familie', 'feature' => 'familienbeitraege', 'fields' => ['text' => $f('Einleitung', 'textarea')]],
            'stammbaum' => ['bereich' => self::EM, 'name' => 'Stammbaum', 'feature' => 'stammbaum', 'fields' => ['personen' => $list('Personen', ['name' => $f('Name'), 'beziehung' => $f('Beziehung'), 'generation' => $f('Generation', 'select', ['options' => ['1' => 'Großeltern', '2' => 'Eltern', '3' => 'Geschwister & Partner', '4' => 'Kinder', '5' => 'Enkel']])], 'Person')]],
            'trauerfeier' => ['bereich' => self::EM, 'name' => 'Trauerfeier', 'fields' => ['termin' => $f('Termin', 'datetime'), 'ort' => $f('Ort', 'textarea'), 'hinweis' => $f('Hinweis', 'textarea')]],
            'grab' => ['bereich' => self::EM, 'name' => 'Grabstätte', 'fields' => ['text' => $f('Beschreibung', 'textarea'), 'karte' => $f('Kartenlink', 'url'), 'freigabe' => $f('Kartenlink für Besucher anzeigen', 'bool')]],
        ];
    }

    public static function for(string $brand): array
    {
        return array_filter(self::all(), fn ($s) => ($s['bereich'] ?? $brand) === $brand);
    }

    public static function default(string $brand, string $occasion, string $template, string $title, string $kind = 'site'): array
    {
        $t = config("vorlagen.vorlagen.$template");
        $s = fn (string $type, string $title, array $data = [], bool $hidden = false) => ['id' => Str::lower(Str::random(8)), 'type' => $type, 'title' => $title, 'hidden' => $hidden, 'data' => $data];
        $sections = match (true) {
            $kind === 'game' => [$s('mitmachen', 'Macht mit', ['text' => 'Wählt einen Namen, zieht eine Aufgabe und fotografiert los.']), $s('galerie', 'Unsere Bilder', ['gast' => true])],
            $brand === 'evermemory' => [
                $s('leben', $occasion === 'tier' ? 'Unser gemeinsamer Weg' : 'Ein Leben', ['text' => '']),
                $s('zeitleiste', 'Stationen', ['stationen' => []]), $s('galerie', 'Bilder', ['bilder' => []]),
                $s('zitat', 'Ein Satz, der bleibt', []), $s('kondolenz', 'Kondolenzbuch', ['text' => 'Hier ist Platz für eine Erinnerung oder einen Gruß.']), $s('kerzen', 'Eine Kerze anzünden'),
                ...($occasion === 'tier' ? [] : [$s('trauerfeier', 'Trauerfeier', [], true)]),
            ],
            default => [
                $s('text', ['hochzeit' => 'Wir sagen Ja', 'geburtstag' => 'Es wird gefeiert', 'taufe' => 'Willkommen, kleiner Mensch', 'jubilaeum' => 'So viele gemeinsame Jahre', 'jga' => 'Der Plan', 'abschluss' => 'Geschafft', 'firmenfest' => 'Zusammen feiern', 'weihnachtsfeier' => 'Zum Jahresende'][$occasion] ?? 'Schön, dass ihr dabei seid', ['text' => '']),
                $s('countdown', 'Noch', []),
                $s('ablauf', 'Ablauf', ['tage' => array_map(fn ($r) => ['tag' => '', 'zeit' => $r[0], 'titel' => $r[1], 'ort' => ''], self::program($occasion))]),
                $s('anreise', 'Anreise'), ...($occasion === 'hochzeit' ? [$s('unterkunft', 'Übernachten'), $s('dresscode', 'Dresscode'), $s('wunschliste', 'Wünsche')] : []),
                $s('rueckmeldung', 'Seid ihr dabei?', ['text' => 'Bitte gebt uns kurz Bescheid.']), $s('mitmachen', 'Macht mit', ['text' => 'Zieht eine Fotoaufgabe und zeigt uns den Tag mit euren Augen.']),
                $s('gaestebuch', 'Gästebuch'), $s('galerie', 'Bilder', ['gast' => true]), $s('faq', 'Gut zu wissen', ['fragen' => []]), $s('danke', 'Danke', [], true),
            ],
        };

        return ['theme' => ['template' => $template, 'papier' => $t['papier'], 'tinte' => $t['tinte'], 'akzent' => $t['akzent'], 'schrift' => $t['schrift'], 'cover' => $t['cover'], 'layout' => $t['layout'], 'abstand' => 'normal'],
            'cover' => ['titel' => $title, 'unterzeile' => '', 'datum' => '', 'ort' => '', 'bild' => null], 'sections' => $sections];
    }

    private static function program(string $occasion): array
    {
        return [
            'hochzeit' => [['14:00', 'Trauung'], ['15:00', 'Sektempfang'], ['18:00', 'Abendessen'], ['21:00', 'Eröffnungstanz']],
            'geburtstag' => [['18:00', 'Ankommen'], ['19:00', 'Essen'], ['21:00', 'Musik und Tanz']],
            'taufe' => [['10:30', 'Taufgottesdienst'], ['12:00', 'Mittagessen'], ['15:00', 'Kaffee und Kuchen']],
            'jubilaeum' => [['16:00', 'Empfang'], ['17:00', 'Rückblick in Bildern'], ['18:30', 'Abendessen']],
            'jga' => [['11:00', 'Treffpunkt'], ['12:00', 'Erster Programmpunkt'], ['19:00', 'Abendessen']],
            'abschluss' => [['17:00', 'Zeugnisübergabe'], ['18:30', 'Buffet'], ['20:30', 'Feier']],
            'firmenfest' => [['16:00', 'Begrüßung'], ['17:00', 'Teamaktion'], ['19:00', 'Abendessen']],
            'weihnachtsfeier' => [['17:30', 'Glühwein und Punsch'], ['18:30', 'Abendessen'], ['20:30', 'Wichteln']],
        ][$occasion] ?? [];
    }

    /** Entfernt alles, was nicht im Schema steht. Nutzertexte bleiben reiner Text und werden erst bei der Ausgabe maskiert. */
    public static function clean(array $doc, Project $p): array
    {
        $v = config('vorlagen');
        $t = $doc['theme'] ?? [];
        $tpl = $v['vorlagen'][$t['template'] ?? ''] ?? null;
        $tplKey = $tpl && $tpl['bereich'] === $p->brand ? $t['template'] : ($p->content['theme']['template'] ?? ($p->isMemorial() ? 'leinen' : 'editorial'));
        $tpl = $v['vorlagen'][$tplKey];
        $hex = fn ($x, $d) => is_string($x) && preg_match('/^#[0-9a-f]{6}$/i', $x) ? strtoupper($x) : $d;
        $layouts = array_unique(array_column($v['vorlagen'], 'layout'));
        $in = fn ($x, array $keys, $d) => in_array($x, $keys, true) ? $x : $d;
        $ids = $p->media()->pluck('public_id')->all();
        $media = fn ($x) => is_string($x) && in_array($x, $ids, true) ? $x : null;
        $c = $doc['cover'] ?? [];
        $out = [
            'theme' => ['template' => $tplKey, 'papier' => $hex($t['papier'] ?? null, $tpl['papier']), 'tinte' => $hex($t['tinte'] ?? null, $tpl['tinte']), 'akzent' => $hex($t['akzent'] ?? null, $tpl['akzent']),
                'schrift' => $in($t['schrift'] ?? null, array_keys($v['schriften']), $tpl['schrift']), 'cover' => $in($t['cover'] ?? null, array_keys($v['cover']), $tpl['cover']),
                'layout' => $in($t['layout'] ?? null, $layouts, $tpl['layout']), 'abstand' => $in($t['abstand'] ?? null, array_keys($v['abstand']), 'normal')],
            'cover' => ['titel' => self::str($c['titel'] ?? '', 120) ?: $p->title, 'unterzeile' => self::str($c['unterzeile'] ?? '', 200), 'datum' => self::str($c['datum'] ?? '', 80), 'ort' => self::str($c['ort'] ?? '', 120), 'bild' => $media($c['bild'] ?? null)],
            'sections' => [],
        ];
        $seen = [];
        foreach (array_slice(is_array($doc['sections'] ?? null) ? $doc['sections'] : [], 0, 40) as $s) {
            $def = is_array($s) ? (self::for($p->brand)[$s['type'] ?? ''] ?? null) : null;
            if (! $def) {
                continue;
            }
            $id = preg_replace('/[^a-z0-9]/', '', (string) ($s['id'] ?? '')) ?: Str::lower(Str::random(8));
            $id = substr(isset($seen[$id]) ? Str::lower(Str::random(8)) : $id, 0, 20);
            $seen[$id] = true;
            $out['sections'][] = ['id' => $id, 'type' => $s['type'], 'title' => self::str($s['title'] ?? '', 120), 'hidden' => (bool) ($s['hidden'] ?? false), 'data' => self::fields($def['fields'], $s['data'] ?? [], $media)];
        }

        return $out;
    }

    private static function str(mixed $x, int $max): string
    {
        return is_scalar($x) ? mb_substr(trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', (string) $x) ?? ''), 0, $max) : '';
    }

    private static function fields(array $defs, mixed $data, callable $media): array
    {
        $data = is_array($data) ? $data : [];
        $o = [];
        foreach ($defs as $k => $d) {
            $x = $data[$k] ?? null;
            $o[$k] = match ($d['type']) {
                'textarea' => self::str($x, 12000),
                'url' => ($u = self::str($x, 500)) && preg_match('~^https?://~i', $u) && filter_var($u, FILTER_VALIDATE_URL) ? $u : '',
                'bool' => (bool) $x,
                'color' => is_string($x) && preg_match('/^#[0-9a-f]{6}$/i', $x) ? $x : '#CCCCCC',
                'date', 'datetime' => is_string($x) && preg_match('/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/', $x) ? $x : '',
                'select' => isset($d['options'][self::str($x, 40)]) ? self::str($x, 40) : (string) array_key_first($d['options']),
                'media' => $media($x),
                'medias' => array_values(array_unique(array_filter(array_map($media, array_slice(is_array($x) ? $x : [], 0, 200))))),
                'list' => array_map(fn ($r) => self::fields($d['fields'], $r, $media), array_slice(array_values(is_array($x) ? $x : []), 0, 80)),
                default => self::str($x, 300),
            };
        }

        return $o;
    }

    public static function contrast(string $a, string $b): float
    {
        $l = function (string $h) {
            [$r, $g, $b] = array_map(fn ($x) => ($x = hexdec($x) / 255) <= 0.03928 ? $x / 12.92 : (($x + 0.055) / 1.055) ** 2.4, str_split(ltrim($h, '#'), 2));

            return 0.2126 * $r + 0.7152 * $g + 0.0722 * $b;
        };
        $x = $l($a);
        $y = $l($b);

        return (max($x, $y) + 0.05) / (min($x, $y) + 0.05);
    }

    /** Medien, die eine Fassung tatsächlich zeigt – nur diese dürfen Besucher abrufen. */
    public static function mediaIds(array $doc): array
    {
        $ids = [$doc['cover']['bild'] ?? null];
        foreach ($doc['sections'] ?? [] as $s) {
            if (! empty($s['hidden'])) {
                continue;
            }
            foreach (self::all()[$s['type']]['fields'] ?? [] as $k => $d) {
                $v = $s['data'][$k] ?? null;
                if ($d['type'] === 'media') {
                    $ids[] = $v;
                } elseif ($d['type'] === 'medias') {
                    array_push($ids, ...($v ?? []));
                } elseif ($d['type'] === 'list') {
                    foreach ($d['fields'] as $fk => $fd) {
                        if ($fd['type'] === 'media') {
                            array_push($ids, ...array_column($v ?? [], $fk));
                        }
                    }
                }
            }
        }

        return array_values(array_unique(array_filter($ids)));
    }
}

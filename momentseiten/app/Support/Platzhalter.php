<?php

namespace App\Support;

use App\Models\Challenge;

/** Preise und Grenzen in redaktionellen Texten kommen aus derselben Preisliste wie die Kasse: {preis:ev-basic}, {laufzeit:…}, {gaeste:…}, {speicher:…}, {werktage:…}, {aufgaben}. */
class Platzhalter
{
    public static function fill(?string $t): string
    {
        return preg_replace_callback('/\{(preis|laufzeit|gaeste|speicher|medien|werktage|provision|aufgaben)(?::([a-z\-]+))?\}/', function ($m) {
            if ($m[1] === 'provision') {
                return config('preise.kosten.provision_prozent').' Prozent';
            }
            if ($m[1] === 'aufgaben') {
                return (string) Challenge::whereNull('project_id')->count();
            }
            $p = Pricing::products()->get($m[2] ?? '') ?? throw new \RuntimeException("Unbekanntes Produkt in Text: $m[0]");

            return match ($m[1]) {
                'preis' => Money::eur($p['preis']),
                'laufzeit' => Pricing::term($p),
                'gaeste' => number_format($p['limits']['gaeste'], 0, ',', '.'),
                'speicher' => $p['limits']['speicher_mb'] < 1024 ? $p['limits']['speicher_mb'].' MB' : ($p['limits']['speicher_mb'] / 1024).' GB',
                'medien' => number_format($p['limits']['medien'], 0, ',', '.'),
                'werktage' => (string) $p['lieferung_werktage'],
            };
        }, (string) $t);
    }
}

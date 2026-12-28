<?php

namespace App\Support;

/**
 * Szenariorechnung für acht Wochen in Cent. Reine Funktion ohne Datenbankzugriff.
 * Arbeitszeit steht getrennt: Der Deckungsbeitrag zeigt Geld, das übrig bleibt, das Ergebnis nach Lohn den Wert der Arbeit.
 */
class Gewinn
{
    /**
     * @param  array<string, array{name: string, preis: int, anzahl: float, partner: float, erstattung: float, stunden: float, herstellung: int, versand: int, speicher_gb: float, monate: float, akquise: int}>  $mix
     * @param  array{ust: float, gebuehr_prozent: float, gebuehr_fix: int, provision: float, speicher_cent: float, speicher_nutzung: float, stundenlohn: int, fixkosten: int}  $a
     */
    public static function rechne(array $mix, array $a, array $ziele = [200000, 300000]): array
    {
        $zeilen = [];
        $sum = array_fill_keys(['anzahl', 'umsatz', 'ust', 'erstattung', 'gebuehren', 'provision', 'herstellung', 'speicher', 'akquise', 'beitrag', 'stunden', 'lohn'], 0.0);
        foreach ($mix as $k => $p) {
            $behalten = $p['preis'] * (1 - $p['erstattung'] / 100);
            $netto = $behalten / (1 + $a['ust'] / 100);
            $x = [
                'umsatz' => $p['preis'], 'erstattung' => $p['preis'] - $behalten, 'ust' => $behalten - $netto,
                'gebuehren' => $p['preis'] * $a['gebuehr_prozent'] / 100 + $a['gebuehr_fix'], // bleiben auch bei Erstattung bestehen
                'provision' => ($netto - $p['versand'] / (1 + $a['ust'] / 100)) * $p['partner'] / 100 * $a['provision'] / 100,
                'herstellung' => $p['herstellung'] + $p['versand'],
                'speicher' => $p['speicher_gb'] * $a['speicher_nutzung'] / 100 * $p['monate'] * $a['speicher_cent'],
                'akquise' => $p['akquise'], 'stunden' => $p['stunden'], 'lohn' => $p['stunden'] * $a['stundenlohn'],
            ];
            $x['beitrag'] = $x['umsatz'] - $x['erstattung'] - $x['ust'] - $x['gebuehren'] - $x['provision'] - $x['herstellung'] - $x['speicher'] - $x['akquise'];
            $zeilen[$k] = ['name' => $p['name'], 'anzahl' => $p['anzahl'], 'nach_lohn' => $x['beitrag'] - $x['lohn']] + $x;
            $sum['anzahl'] += $p['anzahl'];
            foreach ($x as $f => $v) {
                $sum[$f] += $v * $p['anzahl'];
            }
        }
        $n = $sum['anzahl'];
        $je = $n > 0 ? $sum['beitrag'] / $n : 0;
        $jeLohn = $n > 0 ? ($sum['beitrag'] - $sum['lohn']) / $n : 0;
        $brauche = fn (int $ziel, float $beitrag) => $beitrag > 0 ? (int) ceil(($ziel + $a['fixkosten']) / $beitrag - 1e-9) : null;

        return [
            'zeilen' => $zeilen, 'summe' => $sum, 'fixkosten' => $a['fixkosten'],
            'gewinn' => $sum['beitrag'] - $a['fixkosten'], 'gewinn_nach_lohn' => $sum['beitrag'] - $sum['lohn'] - $a['fixkosten'],
            'ziele' => array_map(fn ($z) => ['ziel' => $z, 'auftraege' => $brauche($z, $je), 'auftraege_nach_lohn' => $brauche($z, $jeLohn), 'je_woche' => ($b = $brauche($z, $je)) === null ? null : $b / 8,
                'stunden' => $n > 0 && $b !== null ? $b * $sum['stunden'] / $n : null], $ziele),
        ];
    }

    /** Startannahmen aus Preisliste und Kalkulation. Alle Mengen sind Szenario, keine Prognose. */
    public static function vorgabe(): array
    {
        $k = Pricing::current()['kosten'];
        $mix = [];
        $menge = ['ev-service' => 6, 'ev-deluxe' => 4, 'ev-premium' => 3, 'partyspiel' => 6, 'em-service' => 3, 'em-plus' => 2];
        foreach (Pricing::products()->filter(fn ($p) => $p['preis'] !== null && in_array($p['typ'], ['paket', 'service', 'spiel', 'anfrage'], true)) as $key => $p) {
            $service = isset($k['servicestunden'][$key]);
            $mix[$key] = ['name' => str_contains($p['name'], $b = config("marke.bereiche.{$p['bereich']}.name")) ? $p['name'] : "$b: {$p['name']}", 'preis' => $p['preis'] / 100, 'anzahl' => $menge[$key] ?? 0, 'partner' => $service ? 30 : 10, 'erstattung' => 3, 'stunden' => $k['servicestunden'][$key] ?? 0.25,
                'herstellung' => 0, 'versand' => 0, 'speicher_gb' => round(($p['limits']['speicher_mb'] ?? 0) / 1024, 1), 'monate' => $p['monate'] ?? round(($p['tage'] ?? 0) / 30, 1), 'akquise' => $service ? 15 : 5];
        }

        $komma = fn ($v) => is_float($v) ? str_replace('.', ',', (string) $v) : $v;
        $mix = array_map(fn ($m) => ['name' => $m['name']] + array_map($komma, $m), $mix);

        return ['mix' => $mix, 'annahmen' => array_map($komma, ['ust' => config('marke.betreiber.steuerstatus') === 'kleinunternehmer' ? 0 : Pricing::current()['ust_satz'], 'gebuehr_prozent' => $k['zahlung_prozent'], 'gebuehr_fix' => $k['zahlung_fix'] / 100, 'provision' => $k['provision_prozent'],
            'speicher_cent' => $k['speicher_cent_gb_monat'], 'speicher_nutzung' => 40, 'stundenlohn' => 35, 'fixkosten' => 150])];
    }

    /** Eingaben in Euro → Rechnung in Cent. */
    public static function ausEuro(array $mix, array $a): array
    {
        $z = fn ($v) => max(0, (float) str_replace(',', '.', (string) $v));
        foreach ($mix as &$m) {
            foreach (['anzahl', 'partner', 'erstattung', 'stunden', 'speicher_gb', 'monate'] as $f) {
                $m[$f] = $z($m[$f] ?? 0);
            }
            foreach (['preis', 'herstellung', 'versand', 'akquise'] as $f) {
                $m[$f] = (int) round($z($m[$f] ?? 0) * 100);
            }
        }
        unset($m);
        $a = array_map($z, $a);
        foreach (['gebuehr_fix', 'stundenlohn', 'fixkosten'] as $f) {
            $a[$f] = (int) round($a[$f] * 100);
        }

        return self::rechne($mix, $a);
    }
}

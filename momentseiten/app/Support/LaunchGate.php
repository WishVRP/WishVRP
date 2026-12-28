<?php

namespace App\Support;

/** Prüft, ob ein echter Verkauf stattfinden darf. Fehlende Angaben sperren den Livebetrieb – ohne Hintertür. */
class LaunchGate
{
    /** @return list<string> offene Punkte */
    public static function open(): array
    {
        $c = config('marke');
        $open = [];
        foreach (['name' => 'Name des Anbieters', 'strasse' => 'Straße', 'ort' => 'PLZ und Ort', 'email' => 'E-Mail', 'telefon' => 'Telefon', 'steuerstatus' => 'Steuerstatus (regel oder kleinunternehmer)'] as $k => $l) {
            if (blank($c['betreiber'][$k])) {
                $open[] = "Betreiberangabe fehlt: $l";
            }
        }
        foreach (['texte_geprueft_am' => 'AGB, Datenschutz und Widerruf rechtlich geprüft', 'marke_geprueft_am' => 'Markenprüfung', 'domain_geprueft_am' => 'Domainkontrolle, HTTPS und www-Weiterleitung', 'hosting_region' => 'Hostingregion', 'avv_geprueft_am' => 'Auftragsverarbeitung mit Hoster und Zahlungsdienst', 'backup_test_am' => 'Restore-Test des Backups'] as $k => $l) {
            if (blank($c['recht'][$k])) {
                $open[] = "Freigabe fehlt: $l";
            }
        }
        if ($c['zahlung']['gateway'] !== 'stripe') {
            $open[] = 'Zahlung läuft im lokalen Testmodus';
        } elseif (! str_starts_with((string) config('services.stripe.secret'), 'sk_live_') || blank(config('services.stripe.webhook_secret'))) {
            $open[] = 'Stripe-Liveschlüssel oder Webhook-Geheimnis fehlt';
        }
        if (! str_starts_with((string) config('app.url'), 'https://')) {
            $open[] = 'Basisadresse ist nicht per HTTPS konfiguriert';
        }
        if (! $c['medien']['scan_pflicht']) {
            $open[] = 'Malwareprüfung ist nicht verpflichtend aktiviert';
        }
        if (str_contains((string) $c['medien']['clamav_db'], 'fixtures')) {
            $open[] = 'Malwareprüfung nutzt nur die Testsignatur';
        }

        return $open;
    }

    /** In Produktion nur verkaufen, wenn nichts offen ist. Lokal läuft immer der Testmodus. */
    public static function canSell(): bool
    {
        return ! app()->isProduction() || self::open() === [];
    }

    public static function isTest(): bool
    {
        return ! app()->isProduction() || config('marke.zahlung.gateway') !== 'stripe' || ! str_starts_with((string) config('services.stripe.secret'), 'sk_live_');
    }
}

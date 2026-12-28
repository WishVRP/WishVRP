<?php

namespace App\Support;

/** Merkt gelöschte Kennungen außerhalb der Datenbank, damit eine Rücksicherung sie nicht wieder auferstehen lässt. Enthält keine Inhalte. */
class Loeschjournal
{
    public const TAGE = 60; // länger als die Aufbewahrung der Sicherungen (30 Tage)

    public static function pfad(): string { return storage_path('app/private/loeschjournal'.(app()->runningUnitTests() ? '-test' : '').'.csv'); }

    public static function merke(string $art, string $kennung): void
    {
        file_put_contents(self::pfad(), implode(',', [now()->toIso8601String(), $art, $kennung])."\n", FILE_APPEND | LOCK_EX);
    }

    /** @return list<array{0:string,1:string,2:string}> */
    public static function lesen(?string $datei = null): array
    {
        $datei ??= self::pfad();

        return is_file($datei) ? array_values(array_filter(array_map(str_getcsv(...), file($datei, FILE_IGNORE_NEW_LINES)), fn ($z) => count($z) === 3)) : [];
    }

    public static function kuerzen(): void
    {
        $neu = array_filter(self::lesen(), fn ($z) => $z[0] >= now()->subDays(self::TAGE)->toIso8601String());
        if (is_file(self::pfad())) {
            file_put_contents(self::pfad(), implode('', array_map(fn ($z) => implode(',', $z)."\n", $neu)), LOCK_EX);
        }
    }
}

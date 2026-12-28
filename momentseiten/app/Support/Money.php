<?php

namespace App\Support;

class Money
{
    public static function eur(?int $cent): string
    {
        return $cent === null ? '–' : number_format($cent / 100, 2, ',', '.')."\u{00A0}€";
    }
}

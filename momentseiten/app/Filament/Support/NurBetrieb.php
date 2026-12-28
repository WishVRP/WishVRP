<?php

namespace App\Filament\Support;

/** Nur Betreiberkonten. Gestaltung sieht ausschließlich zugewiesene Aufträge. */
trait NurBetrieb
{
    public static function canAccess(array $parameters = []): bool { return (bool) auth()->user()?->isOperator(); }
}

<?php

namespace App\Filament\Support;

use App\Support\Money;
use DomainException;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Tables\Columns\TextColumn;

class Feld
{
    /** Eingabe in Euro, gespeichert in Cent. */
    public static function euro(string $name, string $label): TextInput
    {
        return TextInput::make($name)->label($label)->suffix('€')->rule('regex:/^\\d{1,6}([.,]\\d{1,2})?$/')
            ->formatStateUsing(fn ($state) => $state === null ? null : number_format($state / 100, 2, ',', ''))
            ->dehydrateStateUsing(fn ($state) => self::cent($state));
    }

    public static function cent(mixed $v): ?int { return blank($v) ? null : (int) round((float) str_replace(',', '.', (string) $v) * 100); }

    public static function betrag(string $name, string $label): TextColumn { return TextColumn::make($name)->label($label)->alignEnd()->formatStateUsing(fn ($state) => Money::eur((int) $state)); }

    /** Fachliche Ablehnungen als verständlicher Hinweis statt Fehlerseite. */
    public static function versuch(callable $f, string $ok): void
    {
        try {
            $x = $f();
            Notification::make()->success()->title(is_string($x) ? $x : $ok)->send();
        } catch (DomainException $e) {
            Notification::make()->danger()->title($e->getMessage())->send();
        }
    }
}

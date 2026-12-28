<?php

namespace App\Filament\Pages;

use Filament\Pages\Dashboard;

class Start extends Dashboard
{
    protected static ?string $title = 'Heute';

    public static function getNavigationLabel(): string { return 'Heute'; }
}

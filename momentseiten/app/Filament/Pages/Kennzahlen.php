<?php

namespace App\Filament\Pages;

use App\Filament\Support\NurBetrieb;
use App\Support\Auswertung;
use Filament\Pages\Page;
use Livewire\Attributes\Url;

class Kennzahlen extends Page
{
    use NurBetrieb;

    protected string $view = 'filament.kennzahlen';

    protected static ?string $title = 'Kennzahlen';

    protected static string|\UnitEnum|null $navigationGroup = 'Auswertung';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-chart-bar';

    protected static ?int $navigationSort = 1;

    #[Url]
    public int $tage = 30;

    #[Url]
    public string $test = '0';

    protected function getViewData(): array { return Auswertung::fuer(in_array($this->tage, [7, 30, 90, 365], true) ? $this->tage : 30, $this->test === '1'); }
}

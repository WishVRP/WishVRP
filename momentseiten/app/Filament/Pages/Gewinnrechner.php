<?php

namespace App\Filament\Pages;

use App\Filament\Support\NurBetrieb;
use App\Models\Order;
use App\Support\Gewinn;
use Filament\Pages\Page;

class Gewinnrechner extends Page
{
    use NurBetrieb;

    protected string $view = 'filament.gewinnrechner';

    protected static ?string $title = 'Gewinnrechner für acht Wochen';

    protected static string|\UnitEnum|null $navigationGroup = 'Auswertung';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-calculator';

    protected static ?string $navigationLabel = 'Gewinnrechner';

    protected static ?int $navigationSort = 2;

    public array $mix = [];

    public array $annahmen = [];

    public function mount(): void { $this->zuruecksetzen(); }

    public function zuruecksetzen(): void { ['mix' => $this->mix, 'annahmen' => $this->annahmen] = Gewinn::vorgabe(); }

    protected function getViewData(): array
    {
        $ist = Order::where('is_test', false)->where('paid_at', '>=', now()->subWeeks(8));

        return ['e' => Gewinn::ausEuro($this->mix, $this->annahmen), 'ist' => ['anzahl' => (clone $ist)->count(), 'umsatz' => (int) (clone $ist)->sum('total'), 'erstattet' => (int) $ist->sum('refunded')]];
    }
}

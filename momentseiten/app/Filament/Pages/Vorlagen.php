<?php

namespace App\Filament\Pages;

use App\Filament\Support\NurBetrieb;
use Filament\Pages\Page;
use Illuminate\Support\Facades\DB;

class Vorlagen extends Page
{
    use NurBetrieb;

    protected string $view = 'filament.vorlagen';

    protected static ?string $title = 'Vorlagen';

    protected static string|\UnitEnum|null $navigationGroup = 'Angebot';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-swatch';

    protected static ?int $navigationSort = 4;

    protected function getViewData(): array
    {
        return ['vorlagen' => config('vorlagen.vorlagen'), 'nutzung' => DB::table('projects')->where('is_demo', false)->selectRaw("content->'theme'->>'template' as t, count(*) as n")->groupBy('t')->pluck('n', 't')];
    }
}

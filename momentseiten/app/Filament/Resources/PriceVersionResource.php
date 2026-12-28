<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PriceVersionResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\PriceVersion;
use App\Support\Audit;
use App\Support\Money;
use App\Support\Pricing;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\KeyValueEntry;
use Filament\Resources\Resource;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Facades\DB;

class PriceVersionResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = PriceVersion::class;

    protected static ?string $modelLabel = 'Preisversion';

    protected static ?string $pluralModelLabel = 'Preisversionen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Angebot';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-banknotes';

    protected static ?int $navigationSort = 1;

    public static function canCreate(): bool { return false; }

    public static function table(Table $table): Table
    {
        return $table->description('Bestehende Versionen bleiben unverändert. Bestellungen behalten Preis und Leistung ihrer Version.')->defaultSort('id', 'desc')->columns([
            TextColumn::make('version'), TextColumn::make('note')->label('Notiz')->wrap()->placeholder('–'), TextColumn::make('created_at')->label('Angelegt')->dateTime('d.m.Y H:i'), IconColumn::make('active')->label('Aktiv')->boolean(),
        ])->recordActions([ViewAction::make()->label('Preise ansehen')->schema([KeyValueEntry::make('liste')->hiddenLabel()->keyLabel('Produkt')->valueLabel('Preis')->state(fn (PriceVersion $record) => collect($record->data['produkte'])->mapWithKeys(fn ($p) => [$p['name'].' ('.config('marke.bereiche.'.$p['bereich'].'.name').')' => $p['preis'] === null ? 'gesperrt' : Money::eur($p['preis'])])->all())]),
            Action::make('aktivieren')->label('Aktivieren')->requiresConfirmation()->visible(fn (PriceVersion $record) => ! $record->active)->modalDescription('Ab sofort gelten diese Preise für neue Bestellungen und alle öffentlichen Seiten.')->action(function (PriceVersion $record) {
                DB::transaction(function () use ($record) {
                    PriceVersion::query()->update(['active' => false]);
                    $record->update(['active' => true]);
                });
                Pricing::flush();
                Audit::log('preise.aktiviert', null, ['version' => $record->version]);
            })]);
    }

    public static function getPages(): array { return ['index' => Pages\ManagePriceVersion::route('/')]; }
}

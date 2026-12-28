<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PlaqueResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Plaque;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PlaqueResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Plaque::class;

    protected static ?string $modelLabel = 'Plakette';

    protected static ?string $pluralModelLabel = 'Plaketten';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-qr-code';

    protected static ?int $navigationSort = 5;

    public static function canCreate(): bool { return false; }

    public const STATUS = ['entwurf' => 'Entwurf', 'freigegeben' => 'Druckfreigabe', 'bestellt' => 'In Fertigung', 'versandt' => 'Versandt', 'zugestellt' => 'Zugestellt'];

    public static function table(Table $table): Table
    {
        return $table->description(config('marke.plakette_verkaufbar') ? null : 'Verkauf gesperrt: Lieferant, Preis und Lieferzeit sind nicht geprüft. Entwürfe lassen sich ansehen, aber nicht in Fertigung geben.')->defaultSort('id', 'desc')->columns([
            TextColumn::make('created_at')->label('Angelegt')->date('d.m.Y'), TextColumn::make('material'), TextColumn::make('size')->label('Größe'), TextColumn::make('engraving')->label('Gravur')->placeholder('ohne'),
            TextColumn::make('status')->badge()->formatStateUsing(fn ($state) => self::STATUS[$state] ?? $state), TextColumn::make('tracking')->label('Sendung')->placeholder('–'),
        ])->recordActions([Action::make('status')->label('Status ändern')->visible(fn () => (bool) config('marke.plakette_verkaufbar'))->schema([Select::make('status')->options(self::STATUS)->required(), TextInput::make('tracking')->label('Sendungsnummer')->maxLength(80)])
            ->action(fn (Plaque $record, array $data) => $record->update($data + ($data['status'] === 'freigegeben' ? ['approved_at' => now()] : [])))]);
    }

    public static function getPages(): array { return ['index' => Pages\ManagePlaque::route('/')]; }
}

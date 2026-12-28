<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PayoutResource\Pages;
use App\Filament\Support\Feld;
use App\Filament\Support\NurBetrieb;
use App\Models\Payout;
use App\Support\Audit;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PayoutResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Payout::class;

    protected static ?string $modelLabel = 'Auszahlung';

    protected static ?string $pluralModelLabel = 'Auszahlungen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Partner';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-currency-euro';

    protected static ?int $navigationSort = 2;

    public static function canCreate(): bool { return false; }

    public static function table(Table $table): Table
    {
        return $table->description('Manuelle Liste. Überweisungen erfolgen außerhalb des Systems und werden hier nur vermerkt.')->defaultSort('id', 'desc')->columns([
            TextColumn::make('created_at')->label('Vorgemerkt')->date('d.m.Y'), TextColumn::make('partner.organization.name')->label('Partner'), Feld::betrag('amount', 'Betrag'), TextColumn::make('status')->badge()->formatStateUsing(fn ($state) => $state === 'paid' ? 'Überwiesen' : 'Offen'), TextColumn::make('paid_at')->label('Überwiesen am')->date('d.m.Y')->placeholder('–'), TextColumn::make('note')->label('Notiz')->placeholder('–'),
        ])->recordActions([Action::make('bezahlt')->label('Als überwiesen vermerken')->visible(fn (Payout $record) => $record->status !== 'paid')->schema([TextInput::make('note')->label('Notiz, z. B. Buchungsdatum')->maxLength(200)])->action(function (Payout $record, array $data) {
            $record->update(['status' => 'paid', 'paid_at' => now(), 'note' => $data['note']]);
            Audit::log('auszahlung.vermerkt', null, ['auszahlung' => $record->id]);
        })]);
    }

    public static function getPages(): array { return ['index' => Pages\ManagePayout::route('/')]; }
}

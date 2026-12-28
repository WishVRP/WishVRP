<?php

namespace App\Filament\Resources;

use App\Filament\Resources\OrderResource\Pages;
use App\Filament\Support\Feld;
use App\Filament\Support\NurBetrieb;
use App\Http\Controllers\CheckoutController;
use App\Models\Order;
use App\Services\Payments;
use App\Support\Money;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

class OrderResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Order::class;

    protected static ?string $modelLabel = 'Bestellung';

    protected static ?string $pluralModelLabel = 'Bestellungen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-shopping-bag';

    protected static ?int $navigationSort = 1;

    public static function canCreate(): bool { return false; }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([
            TextColumn::make('number')->label('Nummer')->searchable(),
            TextColumn::make('created_at')->label('Datum')->dateTime('d.m.Y H:i')->sortable(),
            TextColumn::make('user.email')->label('Konto')->searchable(),
            TextColumn::make('items.name')->label('Leistung')->wrap(),
            Feld::betrag('total', 'Betrag'), Feld::betrag('refunded', 'Erstattet'),
            TextColumn::make('status')->label('Status')->badge()->formatStateUsing(fn ($state) => CheckoutController::STATUS[$state] ?? $state)->color(fn ($state) => ['paid' => 'success', 'pending' => 'warning'][$state] ?? 'gray'),
            IconColumn::make('is_test')->label('Test')->boolean(),
        ])->filters([SelectFilter::make('status')->options(CheckoutController::STATUS), TernaryFilter::make('is_test')->label('Testbestellungen')])
            ->recordActions([ViewAction::make(),
                Action::make('erstatten')->label('Erstatten')->color('danger')->icon('heroicon-o-arrow-uturn-left')->visible(fn (Order $record) => $record->paid_at && $record->refunded < $record->total)
                    ->schema(fn (Order $record) => [Feld::euro('betrag', 'Betrag')->default($record->total - $record->refunded)->required()->helperText('Volle Erstattung beendet die Leistungen dieser Bestellung und korrigiert die Partnerprovision.')])
                    ->requiresConfirmation()->action(fn (Order $record, array $data) => Feld::versuch(fn () => Payments::refund($record, $data['betrag']), 'Erstattet')),
            ]);
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([Section::make('Eingefrorene Leistung')->schema([RepeatableEntry::make('items')->hiddenLabel()->columns(3)->schema([TextEntry::make('name')->hiddenLabel(), TextEntry::make('list_price')->label('Liste')->formatStateUsing(fn ($state) => Money::eur($state)), TextEntry::make('price')->label('Berechnet')->formatStateUsing(fn ($state) => Money::eur($state))])]),
            Section::make('Rechnungsdaten')->columns(2)->schema([TextEntry::make('billing.name')->label('Name'), TextEntry::make('billing.strasse')->label('Straße'), TextEntry::make('billing.plz')->label('PLZ'), TextEntry::make('billing.ort')->label('Ort'),
                TextEntry::make('price_version')->label('Preisversion'), TextEntry::make('vat_rate')->label('Umsatzsteuersatz')->suffix(' %'), TextEntry::make('partner.organization.name')->label('Vermittelt durch')->placeholder('direkt'), TextEntry::make('source')->label('Herkunft')->placeholder('unbekannt')])]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageOrder::route('/')]; }
}

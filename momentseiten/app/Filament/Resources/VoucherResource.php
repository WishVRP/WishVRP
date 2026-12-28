<?php

namespace App\Filament\Resources;

use App\Filament\Resources\VoucherResource\Pages;
use App\Filament\Support\Feld;
use App\Filament\Support\NurBetrieb;
use App\Models\Voucher;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class VoucherResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Voucher::class;

    protected static ?string $modelLabel = 'Gutschein';

    protected static ?string $pluralModelLabel = 'Gutscheine';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Angebot';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-ticket';

    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('code')->required()->maxLength(40)->unique(ignoreRecord: true)->dehydrateStateUsing(fn ($state) => mb_strtoupper(trim($state))),
            Select::make('kind')->label('Art')->required()->live()->options(['discount' => 'Rabatt', 'gift' => 'Geschenkgutschein mit Guthaben']),
            Feld::euro('balance', 'Guthaben')->visible(fn ($get) => $get('kind') === 'gift')->requiredIf('kind', 'gift'),
            Feld::euro('amount', 'Fester Rabatt')->visible(fn ($get) => $get('kind') === 'discount'),
            TextInput::make('percent_bp')->label('Prozentrabatt')->suffix('%')->numeric()->minValue(0)->maxValue(100)->visible(fn ($get) => $get('kind') === 'discount')->formatStateUsing(fn ($state) => $state === null ? null : $state / 100)->dehydrateStateUsing(fn ($state) => blank($state) ? null : (int) round($state * 100)),
            TextInput::make('max_uses')->label('Höchstens einlösbar')->numeric()->minValue(1)->visible(fn ($get) => $get('kind') === 'discount'),
            DateTimePicker::make('expires_at')->label('Gültig bis')->seconds(false), Toggle::make('active')->label('Aktiv')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([TextColumn::make('code')->searchable()->copyable(), TextColumn::make('kind')->label('Art')->formatStateUsing(fn ($state) => $state === 'gift' ? 'Geschenk' : 'Rabatt'), Feld::betrag('balance', 'Guthaben'), Feld::betrag('amount', 'Rabatt'),
            TextColumn::make('percent_bp')->label('Prozent')->formatStateUsing(fn ($state) => ($state / 100).' %'), TextColumn::make('uses')->label('Eingelöst'), TextColumn::make('expires_at')->label('Bis')->date('d.m.Y')->placeholder('unbegrenzt'), IconColumn::make('active')->label('Aktiv')->boolean()])->recordActions([EditAction::make()]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageVoucher::route('/')]; }
}

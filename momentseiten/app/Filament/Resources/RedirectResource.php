<?php

namespace App\Filament\Resources;

use App\Filament\Resources\RedirectResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Redirect;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class RedirectResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Redirect::class;

    protected static ?string $modelLabel = 'Weiterleitung';

    protected static ?string $pluralModelLabel = 'Weiterleitungen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Inhalte';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-arrow-right';

    protected static ?int $navigationSort = 2;

    public static function form(Schema $schema): Schema
    {
        $f = fn ($n, $l) => TextInput::make($n)->label($l)->required()->maxLength(160)->regex('~^/([a-z0-9-]+/)*$~');

        return $schema->components([$f('from', 'Alter Pfad')->unique(ignoreRecord: true), $f('to', 'Neuer Pfad (nur eigene Seiten)')->different('from')]);
    }

    public static function table(Table $table): Table { return $table->columns([TextColumn::make('from')->label('Von')->searchable(), TextColumn::make('to')->label('Nach')])->recordActions([EditAction::make(), DeleteAction::make()]); }

    public static function getPages(): array { return ['index' => Pages\ManageRedirect::route('/')]; }
}

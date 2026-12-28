<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ChallengeResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Challenge;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class ChallengeResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Challenge::class;

    protected static ?string $modelLabel = 'Aufgabe';

    protected static ?string $pluralModelLabel = 'Aufgabenbibliothek';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Angebot';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-sparkles';

    protected static ?int $navigationSort = 2;

    /** Nur die gemeinsame Bibliothek, keine eigenen Aufgaben von Kunden. */
    public static function getEloquentQuery(): Builder { return parent::getEloquentQuery()->whereNull('project_id'); }

    public static function form(Schema $schema): Schema
    {
        $o = fn (array $x) => array_combine($x, array_map(ucfirst(...), $x));

        return $schema->components([
            TextInput::make('title')->label('Aufgabe')->required()->maxLength(160)->columnSpanFull(), Textarea::make('hint')->label('Hinweis')->maxLength(400)->columnSpanFull(),
            Select::make('category')->label('Kategorie')->required()->options(fn () => Challenge::whereNull('project_id')->distinct()->orderBy('category')->pluck('category', 'category')), Select::make('medium')->required()->options($o(['foto', 'video', 'text', 'ohne'])),
            Select::make('age')->label('Alter')->required()->default('alle')->options($o(['alle', 'kinder', 'erwachsene'])), Select::make('effort')->label('Aufwand')->required()->default('leicht')->options($o(['leicht', 'mittel', 'aufwendig'])),
            Select::make('moment')->label('Zeitpunkt')->required()->default('jederzeit')->options($o(['jederzeit', 'empfang', 'trauung', 'nachmittag', 'essen', 'abend'])), TextInput::make('points')->label('Punkte')->numeric()->required()->default(10)->minValue(0)->maxValue(100),
            Toggle::make('accessible')->label('Barrierearm')->default(true), Toggle::make('secret')->label('Geheime Mission'), Toggle::make('active')->label('Aktiv')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('category')->columns([TextColumn::make('title')->label('Aufgabe')->searchable()->wrap(), TextColumn::make('category')->label('Kategorie')->sortable(), TextColumn::make('medium'), TextColumn::make('effort')->label('Aufwand'), TextColumn::make('points')->label('Punkte')->sortable(), IconColumn::make('accessible')->label('Barrierearm')->boolean(), IconColumn::make('active')->label('Aktiv')->boolean()])
            ->filters([SelectFilter::make('medium')->options(['foto' => 'Foto', 'video' => 'Video', 'text' => 'Text', 'ohne' => 'Ohne'])])->recordActions([EditAction::make()]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageChallenge::route('/')]; }
}

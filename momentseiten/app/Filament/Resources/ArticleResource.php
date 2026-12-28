<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ArticleResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Article;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\MarkdownEditor;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class ArticleResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Article::class;

    protected static ?string $modelLabel = 'Seite';

    protected static ?string $pluralModelLabel = 'Redaktion';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Inhalte';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-document-text';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema->components([Section::make('Seite')->columns(2)->columnSpanFull()->schema([
            TextInput::make('path')->label('Pfad')->required()->maxLength(160)->regex('~^/([a-z0-9-]+/)+$~')->unique(ignoreRecord: true)->helperText('Klein, ohne Umlaute, mit Schrägstrich am Ende. Bei geänderten Pfaden bitte eine Weiterleitung anlegen.'),
            Select::make('brand')->label('Bereich')->options(['eventvault' => 'EventVault', 'evermemory' => 'EverMemory'])->placeholder('Dachmarke'),
            TextInput::make('title')->label('Title')->required()->maxLength(65)->unique(ignoreRecord: true), TextInput::make('h1')->label('Überschrift')->required()->maxLength(120),
            Textarea::make('description')->label('Beschreibung für Suchergebnisse')->required()->minLength(120)->maxLength(160), Textarea::make('answer')->label('Direkte Antwort am Seitenanfang')->required()->maxLength(500),
            MarkdownEditor::make('body')->label('Inhalt')->required()->columnSpanFull()->toolbarButtons(['bold', 'italic', 'link', 'heading', 'bulletList', 'orderedList', 'table', 'undo', 'redo'])->helperText('Preise und Grenzen als Platzhalter schreiben, z. B. {preis:ev-basic}.'),
            Repeater::make('faq')->label('Häufige Fragen')->columnSpanFull()->default([])->schema([TextInput::make('q')->label('Frage')->required(), Textarea::make('a')->label('Antwort')->required()]),
        ]), Section::make('Nächster Schritt und Verweise')->columns(2)->columnSpanFull()->schema([
            TextInput::make('meta.cta')->label('Handlung')->maxLength(60), TextInput::make('meta.ziel')->label('Ziel (interner Pfad)')->startsWith('/')->maxLength(160), TagsInput::make('meta.links')->label('Verwandte Seiten (Pfade)'), TagsInput::make('meta.quellen')->label('Quellen (Adressen)'),
        ]), Section::make('Redaktion')->columns(2)->columnSpanFull()->schema([
            Select::make('status')->required()->default('draft')->options(['draft' => 'Entwurf', 'published' => 'Freigegeben und öffentlich']), TextInput::make('author')->label('Verantwortlich')->required(),
            DatePicker::make('reviewed_on')->label('Fachlich geprüft am')->requiredIf('status', 'published'), DatePicker::make('content_changed_on')->label('Inhalt wesentlich geändert am')->helperText('Steht in der Sitemap. Nur bei echten Änderungen setzen.'),
        ])]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('path')->columns([TextColumn::make('path')->label('Pfad')->searchable()->url(fn (Article $record) => $record->status === 'published' ? $record->path : null, true), TextColumn::make('h1')->label('Überschrift')->searchable()->wrap(), TextColumn::make('brand')->label('Bereich')->placeholder('Dachmarke'),
            TextColumn::make('status')->badge()->formatStateUsing(fn ($state) => $state === 'published' ? 'Öffentlich' : 'Entwurf')->color(fn ($state) => $state === 'published' ? 'success' : 'gray'), TextColumn::make('reviewed_on')->label('Geprüft')->date('d.m.Y')->placeholder('offen')->sortable()])
            ->filters([SelectFilter::make('status')->options(['draft' => 'Entwurf', 'published' => 'Öffentlich'])])->recordActions([EditAction::make()->modalWidth('7xl')->mutateDataUsing(fn (array $data) => $data + ['source_hash' => 'verwaltung'])]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageArticle::route('/')]; }
}

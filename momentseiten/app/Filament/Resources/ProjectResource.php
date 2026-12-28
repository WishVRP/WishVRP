<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProjectResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Project;
use App\Support\Audit;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class ProjectResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Project::class;

    protected static ?string $modelLabel = 'Projekt';

    protected static ?string $pluralModelLabel = 'Projekte';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-rectangle-stack';

    protected static ?int $navigationSort = 3;

    public static function canCreate(): bool { return false; }

    /** Bewusst nur Verwaltungsdaten: keine Titel, Texte, Bilder oder Gastdaten. */
    public static function table(Table $table): Table
    {
        return $table->modifyQueryUsing(fn (Builder $query) => $query->withSum('media', 'bytes')->withCount('media'))->defaultSort('id', 'desc')->columns([
            TextColumn::make('public_id')->label('Kennung')->limit(8)->searchable(),
            TextColumn::make('brand')->label('Bereich')->formatStateUsing(fn ($state) => config("marke.bereiche.$state.name")),
            TextColumn::make('owner.email')->label('Konto')->placeholder('anonymer Entwurf')->searchable(),
            TextColumn::make('status')->label('Status')->badge()->formatStateUsing(fn ($state) => self::STATUS[$state] ?? $state)->color(fn ($state) => ['published' => 'success', 'blocked' => 'danger', 'expired' => 'warning'][$state] ?? 'gray'),
            TextColumn::make('visibility')->label('Sichtbar für')->formatStateUsing(fn ($state) => ['private' => 'Eingeladene', 'link' => 'Link und QR', 'public' => 'Öffentlich'][$state]),
            TextColumn::make('expires_at')->label('Laufzeit bis')->date('d.m.Y')->placeholder('ohne Paket')->sortable(),
            TextColumn::make('delete_after')->label('Löschung ab')->date('d.m.Y')->placeholder('–')->sortable(),
            TextColumn::make('media_sum_bytes')->label('Speicher')->sortable()->formatStateUsing(fn ($state) => number_format($state / 1048576, 1, ',', '.').' MB')->placeholder('0 MB')->alignEnd(),
            TextColumn::make('media_count')->label('Medien')->alignEnd(),
        ])->filters([SelectFilter::make('status')->options(self::STATUS), SelectFilter::make('brand')->label('Bereich')->options(['eventvault' => 'EventVault', 'evermemory' => 'EverMemory']), TernaryFilter::make('is_demo')->label('Demos')])
            ->recordActions([Action::make('sperren')->label(fn (Project $record) => $record->status === 'blocked' ? 'Entsperren' : 'Sperren')->color('danger')->requiresConfirmation()
                ->modalDescription('Eine gesperrte Seite ist sofort für alle Besucher unerreichbar, auch ihre Medien. Die Daten bleiben erhalten.')
                ->schema([TextInput::make('grund')->label('Grund (im Protokoll)')->required()->maxLength(200)])
                ->action(function (Project $record, array $data) {
                    $neu = $record->status === 'blocked' ? ($record->published_revision_id ? 'published' : 'draft') : 'blocked';
                    $record->update(['status' => $neu]);
                    Audit::log('projekt.'.($neu === 'blocked' ? 'gesperrt' : 'entsperrt'), $record, ['grund' => $data['grund']]);
                })]);
    }

    public const STATUS = ['draft' => 'Entwurf', 'published' => 'Veröffentlicht', 'expired' => 'Abgelaufen', 'blocked' => 'Gesperrt'];

    public static function getPages(): array { return ['index' => Pages\ManageProject::route('/')]; }
}

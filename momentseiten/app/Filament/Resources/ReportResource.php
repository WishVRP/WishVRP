<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ReportResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Report;
use App\Services\MediaPipeline;
use App\Support\Audit;
use Filament\Actions\Action;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class ReportResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Report::class;

    protected static ?string $modelLabel = 'Anfrage';

    protected static ?string $pluralModelLabel = 'Support und Meldungen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-lifebuoy';

    protected static ?int $navigationSort = 4;

    public static function canCreate(): bool { return false; }

    public static function getNavigationBadge(): ?string { return (string) (Report::where('status', 'open')->count() ?: '') ?: null; }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([
            TextColumn::make('created_at')->label('Datum')->dateTime('d.m.Y H:i'), TextColumn::make('kind')->label('Art')->badge(),
            TextColumn::make('message')->label('Nachricht')->wrap()->limit(300), TextColumn::make('email')->label('Antwort an')->placeholder('keine Angabe')->copyable(),
            TextColumn::make('status')->label('Status')->badge()->formatStateUsing(fn ($state) => ['open' => 'Offen', 'done' => 'Erledigt'][$state] ?? $state)->color(fn ($state) => $state === 'open' ? 'warning' : 'success'),
        ])->filters([SelectFilter::make('status')->options(['open' => 'Offen', 'done' => 'Erledigt'])->default('open')])
            ->recordActions([
                Action::make('entfernen')->label('Bild entfernen')->color('danger')->requiresConfirmation()->visible(fn (Report $record) => $record->media !== null)->action(function (Report $record) {
                    MediaPipeline::delete($record->media);
                    $record->update(['status' => 'done']);
                    Audit::log('meldung.bild_entfernt', $record->project);
                }),
                Action::make('erledigt')->label('Erledigt')->visible(fn (Report $record) => $record->status === 'open')->action(fn (Report $record) => $record->update(['status' => 'done'])),
            ]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageReport::route('/')]; }
}

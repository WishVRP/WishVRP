<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ServiceOrderResource\Pages;
use App\Http\Controllers\ServiceController;
use App\Models\Inquiry;
use App\Models\Report;
use App\Models\ServiceOrder;
use App\Support\Pricing;
use Filament\Actions\EditAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class ServiceOrderResource extends Resource
{
    protected static ?string $model = ServiceOrder::class;

    protected static ?string $modelLabel = 'Gestaltungsauftrag';

    protected static ?string $pluralModelLabel = 'Gestaltungsaufträge';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-paint-brush';

    protected static ?int $navigationSort = 2;

    public static function canCreate(): bool { return false; }

    public static function canAccess(): bool { return (bool) auth()->user()?->isStaff(); }

    /** Betrieb sieht alles, Gestaltung nur zugewiesene Aufträge. Unfertige Briefings erscheinen erst mit Angebotsanfrage. */
    public static function getEloquentQuery(): Builder
    {
        $q = parent::getEloquentQuery()->where(fn ($q) => $q->where('status', '!=', 'entwurf')->orWhereHas('project', fn ($p) => $p->whereIn('id', Report::where('kind', 'angebot')->select('project_id')))->orWhereIn('id', Inquiry::where('kind', 'design')->whereNotNull('service_order_id')->select('service_order_id')));

        return auth()->user()?->isOperator() ? $q : $q->where('designer_id', auth()->id());
    }

    public static function canEdit(Model $record): bool { return self::getEloquentQuery()->whereKey($record->getKey())->exists(); }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([Section::make('Bearbeitung')->columns(3)->columnSpanFull()->schema([
            TextInput::make('minutes_spent')->label('Aufgewendete Minuten')->numeric()->minValue(0)->maxValue(100000)->required(), DatePicker::make('due_on')->label('Nächste Fassung bis'), TextInput::make('rounds_included')->label('Enthaltene Korrekturrunden')->numeric()->minValue(0)->maxValue(20)->required()->disabled(fn () => ! auth()->user()->isOperator()),
        ])]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('due_on')->columns([
            TextColumn::make('public_id')->label('Auftrag')->limit(8)->searchable(), TextColumn::make('product')->label('Leistung')->formatStateUsing(fn ($state) => Pricing::products()->get($state)['name'] ?? $state),
            TextColumn::make('status')->badge()->formatStateUsing(fn (ServiceOrder $record, $state) => $state === 'entwurf' ? ($record->quote_amount ? 'Angebot gesendet' : ($record->quote_amount === null && Pricing::products()->get($record->product)['typ'] === 'service' ? 'Designanfrage' : 'Angebot angefragt')) : ServiceController::STATUS[$state])->color(fn ($state) => ['eingang' => 'warning', 'aenderungen' => 'warning', 'ausgeliefert' => 'success'][$state] ?? 'gray'),
            TextColumn::make('due_on')->label('Fällig')->date('d.m.Y')->placeholder('–')->sortable()->color(fn (ServiceOrder $record) => $record->due_on?->isPast() && ! in_array($record->status, ['ausgeliefert', 'storniert', 'vorschau']) ? 'danger' : null),
            TextColumn::make('designer.name')->label('Gestaltung')->placeholder('nicht zugewiesen'), TextColumn::make('rounds_used')->label('Korrekturen')->formatStateUsing(fn (ServiceOrder $record) => "$record->rounds_used von $record->rounds_included"), TextColumn::make('minutes_spent')->label('Minuten')->alignEnd(),
        ])->filters([SelectFilter::make('status')->options(ServiceController::STATUS)])->recordActions([EditAction::make()->label('Öffnen')]);
    }

    public static function getRelations(): array { return [ServiceOrderResource\RelationManagers\Kommentare::class]; }

    public static function getPages(): array { return ['index' => Pages\ListServiceOrders::route('/'), 'edit' => Pages\EditServiceOrder::route('/{record}/edit')]; }
}

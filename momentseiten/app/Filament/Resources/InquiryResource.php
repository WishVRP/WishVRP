<?php

namespace App\Filament\Resources;

use App\Filament\Resources\InquiryResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\Inquiry;
use App\Support\Pricing;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

/** Alles, was über Planer, Kontaktformular und Rückrufbitte hereinkommt. */
class InquiryResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Inquiry::class;

    protected static ?string $modelLabel = 'Anfrage';

    protected static ?string $pluralModelLabel = 'Anfragen';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Aufträge';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-inbox-arrow-down';

    protected static ?int $navigationSort = 1;

    public static function canCreate(): bool { return false; }

    public static function getNavigationBadge(): ?string { return (string) (Inquiry::where('status', 'neu')->count() ?: '') ?: null; }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([
            TextColumn::make('created_at')->label('Eingang')->dateTime('d.m.Y H:i')->sortable(),
            TextColumn::make('kind')->label('Art')->badge()->formatStateUsing(fn ($state) => Inquiry::ARTEN[$state] ?? $state)->color(fn ($state) => ['design' => 'warning', 'beratung' => 'info', 'rueckruf' => 'info'][$state] ?? 'gray'),
            TextColumn::make('occasion')->label('Anlass')->formatStateUsing(fn ($state) => config("vorlagen.anlaesse.$state")[1] ?? $state)->description(fn (Inquiry $record) => $record->details['titel'] ?? null)->placeholder('–'),
            TextColumn::make('name')->label('Name')->placeholder('nicht angegeben')->searchable()->description(fn (Inquiry $record) => $record->email ?? $record->phone),
            TextColumn::make('details.datum')->label('Termin')->date('d.m.Y')->placeholder('–')->description(fn (Inquiry $record) => isset($record->details['gaeste']) ? $record->details['gaeste'].' Gäste' : null),
            TextColumn::make('details.paket')->label('Paket')->formatStateUsing(fn (Inquiry $record, $state) => $record->kind === 'design' ? 'Gestaltungsservice' : (Pricing::products()->get($state)['name'] ?? $state))->placeholder('–')->toggleable(isToggledHiddenByDefault: true),
            TextColumn::make('status')->label('Status')->badge()->formatStateUsing(fn ($state) => Inquiry::STATUS[$state] ?? $state)->color(fn ($state) => ['neu' => 'danger', 'in_arbeit' => 'warning', 'erledigt' => 'success'][$state] ?? 'gray'),
        ])->filters([SelectFilter::make('status')->options(Inquiry::STATUS), SelectFilter::make('brand')->label('Bereich')->options(['eventvault' => 'EventVault', 'evermemory' => 'EverMemory'])])
            ->recordAction('ansehen')->recordActions([
                Action::make('ansehen')->label('Ansehen')->icon('heroicon-o-eye')->iconButton()->slideOver()->modalHeading(fn (Inquiry $record) => Inquiry::ARTEN[$record->kind].($record->name ? ' von '.$record->name : ''))
                    ->modalContent(fn (Inquiry $record) => view('filament.anfrage', ['a' => $record, 'medien' => $record->project?->media()->whereIn('public_id', $record->details['fotos'] ?? [])->get()->keyBy('public_id') ?? collect()]))
                    ->fillForm(fn (Inquiry $record) => ['status' => $record->status, 'note' => $record->note])
                    ->schema([Select::make('status')->label('Status')->options(Inquiry::STATUS)->required()->selectablePlaceholder(false), Textarea::make('note')->label('Interne Notiz')->rows(3)->maxLength(4000)])
                    ->modalSubmitActionLabel('Speichern')->action(fn (Inquiry $record, array $data) => $record->update($data)),
                Action::make('auftrag')->label('Zum Designauftrag')->icon('heroicon-o-paint-brush')->iconButton()->visible(fn (Inquiry $record) => $record->service_order_id !== null)->url(fn (Inquiry $record) => '/admin/service-orders/'.$record->service_order_id.'/edit'),
            ]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageInquiry::route('/')]; }
}

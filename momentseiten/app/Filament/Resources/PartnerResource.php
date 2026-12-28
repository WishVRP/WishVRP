<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PartnerResource\Pages;
use App\Filament\Support\Feld;
use App\Filament\Support\NurBetrieb;
use App\Models\Partner;
use App\Services\Partnerverwaltung;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class PartnerResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = Partner::class;

    protected static ?string $modelLabel = 'Partner';

    protected static ?string $pluralModelLabel = 'Partner';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'Partner';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-user-group';

    protected static ?int $navigationSort = 1;

    public static function canCreate(): bool { return false; }

    public const STATUS = ['applied' => 'Beworben', 'approved' => 'Freigegeben', 'rejected' => 'Abgelehnt', 'paused' => 'Pausiert'];

    public static function form(Schema $schema): Schema
    {
        $p = fn ($n, $l, $max) => TextInput::make($n)->label($l)->suffix('%')->numeric()->required()->minValue(0)->maxValue($max)->formatStateUsing(fn ($state) => ($state ?? 0) / 100)->dehydrateStateUsing(fn ($state) => (int) round($state * 100));

        return $schema->components([$p('commission_bp', 'Provision auf Nettowarenwert', 50), $p('customer_discount_bp', 'Kundenvorteil bei Partnercode', 50), Select::make('status')->options(self::STATUS)->required()]);
    }

    public static function table(Table $table): Table
    {
        return $table->modifyQueryUsing(fn (Builder $query) => $query->withSum(['commissions as offen' => fn ($q) => $q->whereNull('payout_id')], 'amount')->withCount('orders'))->defaultSort('id', 'desc')->columns([
            TextColumn::make('organization.name')->label('Unternehmen')->searchable(), TextColumn::make('trade')->label('Gewerk'), TextColumn::make('organization.contact_email')->label('E-Mail'), TextColumn::make('message')->label('Bewerbung')->limit(80)->placeholder('–')->wrap(),
            TextColumn::make('status')->badge()->formatStateUsing(fn ($state) => self::STATUS[$state] ?? $state), TextColumn::make('code')->placeholder('–')->copyable(), TextColumn::make('commission_bp')->label('Provision')->formatStateUsing(fn ($state) => ($state / 100).' %'), TextColumn::make('orders_count')->label('Bestellungen'), Feld::betrag('offen', 'Offene Provision'),
        ])->recordActions([
            Action::make('freigeben')->label('Freigeben')->visible(fn (Partner $record) => ! $record->code)->schema([TextInput::make('code')->label('Partnercode')->required()->alphaNum()->maxLength(20)->unique('partners', 'code')->default(fn (Partner $record) => Str::upper(Str::substr(Str::slug($record->organization->name, ''), 0, 8)))])
                ->requiresConfirmation()->action(fn (Partner $record, array $data) => Feld::versuch(fn () => Partnerverwaltung::approve($record, $data['code']), 'Freigegeben')),
            Action::make('auszahlung')->label('Auszahlung vormerken')->visible(fn (Partner $record) => $record->getAttribute('offen') > 0)->requiresConfirmation()->modalDescription('Erfasst alle offenen Provisionen aus Bestellungen, deren Zahlung mindestens 14 Tage zurückliegt. Es wird kein Geld überwiesen.')
                ->action(fn (Partner $record) => Feld::versuch(fn () => Partnerverwaltung::payout($record), 'Vorgemerkt')),
            EditAction::make(),
        ]);
    }

    public static function getPages(): array { return ['index' => Pages\ManagePartner::route('/')]; }
}

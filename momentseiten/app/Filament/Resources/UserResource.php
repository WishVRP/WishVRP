<?php

namespace App\Filament\Resources;

use App\Filament\Resources\UserResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\User;
use App\Support\Audit;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Resources\Resource;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class UserResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = User::class;

    protected static ?string $modelLabel = 'Konto';

    protected static ?string $pluralModelLabel = 'Konten';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'System';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-users';

    protected static ?int $navigationSort = 2;

    public static function canCreate(): bool { return false; }

    public const ROLLEN = ['customer' => 'Kundschaft', 'partner' => 'Partner', 'designer' => 'Gestaltung', 'operator' => 'Betrieb'];

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([TextColumn::make('name')->searchable(), TextColumn::make('email')->label('E-Mail')->searchable(), TextColumn::make('role')->label('Rolle')->badge()->formatStateUsing(fn ($state) => self::ROLLEN[$state]), IconColumn::make('email_verified_at')->label('Bestätigt')->boolean()->state(fn (User $record) => (bool) $record->email_verified_at), TextColumn::make('created_at')->label('Seit')->date('d.m.Y')])
            ->filters([SelectFilter::make('role')->label('Rolle')->options(self::ROLLEN)])
            ->recordActions([Action::make('rolle')->label('Rolle ändern')->hidden(fn (User $record) => $record->is(auth()->user()) || $record->role === 'partner')->requiresConfirmation()->schema([Select::make('role')->label('Rolle')->options(array_diff_key(self::ROLLEN, ['partner' => 1]))->required()->default(fn (User $record) => $record->role)])
                ->action(function (User $record, array $data) {
                    $record->forceFill(['role' => $data['role']])->save();
                    Audit::log('konto.rolle', null, ['konto' => $record->id, 'rolle' => $data['role']]);
                })]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageUser::route('/')]; }
}

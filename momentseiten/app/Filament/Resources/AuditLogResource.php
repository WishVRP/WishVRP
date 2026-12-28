<?php

namespace App\Filament\Resources;

use App\Filament\Resources\AuditLogResource\Pages;
use App\Filament\Support\NurBetrieb;
use App\Models\AuditLog;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class AuditLogResource extends Resource
{
    use NurBetrieb;

    protected static ?string $model = AuditLog::class;

    protected static ?string $modelLabel = 'Protokolleintrag';

    protected static ?string $pluralModelLabel = 'Protokoll';

    protected static bool $hasTitleCaseModelLabel = false;

    protected static string|\UnitEnum|null $navigationGroup = 'System';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-shield-check';

    protected static ?int $navigationSort = 3;

    public static function canCreate(): bool { return false; }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('id', 'desc')->columns([TextColumn::make('created_at')->label('Zeit')->dateTime('d.m.Y H:i:s'), TextColumn::make('action')->label('Vorgang')->searchable(), TextColumn::make('user.email')->label('Konto')->placeholder('System'),
            TextColumn::make('project.public_id')->label('Projekt')->limit(8)->placeholder('–'), TextColumn::make('meta')->label('Angaben')->state(fn (AuditLog $record) => $record->meta ? json_encode($record->meta, JSON_UNESCAPED_UNICODE) : null)->placeholder('–')->wrap()]);
    }

    public static function getPages(): array { return ['index' => Pages\ManageAuditLog::route('/')]; }
}

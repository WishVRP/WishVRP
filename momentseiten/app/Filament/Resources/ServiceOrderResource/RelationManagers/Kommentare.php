<?php

namespace App\Filament\Resources\ServiceOrderResource\RelationManagers;

use App\Models\ServiceComment;
use App\Models\ServiceOrder;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

/** @method ServiceOrder getOwnerRecord() */
class Kommentare extends RelationManager
{
    protected static string $relationship = 'comments';

    protected static ?string $title = 'Kommentare';

    public function table(Table $table): Table
    {
        $titel = fn (ServiceComment $c) => $c->section_id === 'cover' ? 'Titelbild' : (collect($this->getOwnerRecord()->project->content['sections'])->firstWhere('id', $c->section_id)['title'] ?? null);

        return $table->emptyStateHeading('Noch keine Kommentare')->defaultSort('id', 'desc')->columns([
            TextColumn::make('created_at')->label('Zeit')->dateTime('d.m.Y H:i'), TextColumn::make('user.name')->label('Von'), TextColumn::make('abschnitt')->label('Betrifft')->state($titel)->placeholder('Ganze Seite'),
            TextColumn::make('body')->label('Text')->wrap(), TextColumn::make('internal')->label('')->badge()->formatStateUsing(fn ($state) => $state ? 'intern' : 'sichtbar')->color(fn ($state) => $state ? 'warning' : 'gray'), TextColumn::make('resolved_at')->label('Erledigt')->date('d.m.Y')->placeholder('offen'),
        ])->headerActions([Action::make('schreiben')->label('Kommentar schreiben')->schema([Textarea::make('body')->label('Text')->required()->maxLength(4000), Toggle::make('internal')->label('Nur intern sichtbar')])
            ->action(fn (array $data) => $this->getOwnerRecord()->comments()->create($data + ['user_id' => auth()->id(), 'revision_id' => $this->getOwnerRecord()->review_revision_id]))])
            ->recordActions([Action::make('erledigt')->label('Erledigt')->visible(fn (ServiceComment $record) => ! $record->resolved_at)->action(fn (ServiceComment $record) => $record->update(['resolved_at' => now()]))]);
    }
}

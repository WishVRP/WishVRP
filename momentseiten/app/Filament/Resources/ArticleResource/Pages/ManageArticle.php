<?php

namespace App\Filament\Resources\ArticleResource\Pages;

use App\Filament\Resources\ArticleResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageArticle extends ManageRecords
{
    protected static string $resource = ArticleResource::class;

    protected function getHeaderActions(): array { return [CreateAction::make()->mutateDataUsing(fn ($data) => $data + ['source_hash' => 'verwaltung'])]; }
}

<?php

namespace App\Filament\Resources\PlaqueResource\Pages;

use App\Filament\Resources\PlaqueResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManagePlaque extends ManageRecords
{
    protected static string $resource = PlaqueResource::class;

    protected function getHeaderActions(): array { return [CreateAction::make()]; }
}

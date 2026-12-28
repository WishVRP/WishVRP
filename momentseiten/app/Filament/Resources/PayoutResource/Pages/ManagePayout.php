<?php

namespace App\Filament\Resources\PayoutResource\Pages;

use App\Filament\Resources\PayoutResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManagePayout extends ManageRecords
{
    protected static string $resource = PayoutResource::class;

    protected function getHeaderActions(): array { return [CreateAction::make()]; }
}

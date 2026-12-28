<?php

namespace App\Filament\Resources\ReportResource\Pages;

use App\Filament\Resources\ReportResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageReport extends ManageRecords
{
    protected static string $resource = ReportResource::class;

    protected function getHeaderActions(): array { return [CreateAction::make()]; }
}

<?php

namespace App\Filament\Resources\ChallengeResource\Pages;

use App\Filament\Resources\ChallengeResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageChallenge extends ManageRecords
{
    protected static string $resource = ChallengeResource::class;

    protected function getHeaderActions(): array { return [CreateAction::make()]; }
}

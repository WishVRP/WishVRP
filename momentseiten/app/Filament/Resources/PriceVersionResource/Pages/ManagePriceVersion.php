<?php

namespace App\Filament\Resources\PriceVersionResource\Pages;

use App\Filament\Resources\PriceVersionResource;
use App\Filament\Support\Feld;
use App\Models\PriceVersion;
use App\Support\Audit;
use App\Support\Pricing;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Pages\ManageRecords;
use Filament\Schemas\Components\Section;

class ManagePriceVersion extends ManageRecords
{
    protected static string $resource = PriceVersionResource::class;

    protected function getHeaderActions(): array
    {
        $felder = Pricing::products()->filter(fn ($p) => $p['preis'] !== null);

        return [Action::make('neu')->label('Neue Version aus aktueller ableiten')->modalWidth('4xl')->schema([
            TextInput::make('version')->label('Bezeichnung')->required()->maxLength(40)->unique('price_versions', 'version'), TextInput::make('note')->label('Notiz')->maxLength(200),
            ...$felder->groupBy('bereich', true)->map(fn ($g, $b) => Section::make(config("marke.bereiche.$b.name"))->columns(3)->schema($g->map(fn ($p, $k) => Feld::euro("preis.$k", $p['name'])->default($p['preis'])->required())->values()->all()))->values()->all(),
        ])->action(function (array $data) {
            $neu = Pricing::current();
            $neu['version'] = $data['version'];
            foreach ($data['preis'] as $k => $cent) {
                $neu['produkte'][$k]['preis'] = $cent;
            }
            PriceVersion::create(['version' => $data['version'], 'note' => $data['note'], 'data' => $neu, 'active' => false]);
            Audit::log('preise.angelegt', null, ['version' => $data['version']]);
        })->successNotificationTitle('Angelegt. Die Version gilt erst nach dem Aktivieren.')];
    }
}

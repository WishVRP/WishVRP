<?php

namespace App\Filament\Resources\ServiceOrderResource\Pages;

use App\Filament\Resources\ServiceOrderResource;
use App\Filament\Support\Feld;
use App\Http\Controllers\ServiceController;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Services\Service;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Contracts\View\View;

/** @property ServiceOrder $record */
class EditServiceOrder extends EditRecord
{
    protected static string $resource = ServiceOrderResource::class;

    public function getTitle(): string { return 'Auftrag '.substr($this->record->public_id, 0, 8); }

    public function getSubheading(): string { return ServiceController::STATUS[$this->record->status].($this->record->designer ? ' · '.$this->record->designer->name : ' · nicht zugewiesen'); }

    public function getHeader(): ?View { return null; }

    public function getFooter(): ?View { return view('filament.briefing', ['s' => $this->record, 'b' => $this->record->briefing, 'medien' => $this->record->project->media()->whereNull('guest_id')->get()->keyBy('public_id')]); }

    protected function getHeaderActions(): array
    {
        $s = $this->record;
        $darf = fn () => $s->designer_id === auth()->id();

        return [
            Action::make('editor')->label('Im Editor gestalten')->icon('heroicon-o-pencil-square')->visible(fn () => $darf() && in_array($s->status, ['gestaltung', 'aenderungen', 'vorschau', 'angaben_fehlen']))->url(route('editor', $s->project), true),
            Action::make('vorschau')->label('Vorschau vorlegen')->icon('heroicon-o-eye')->requiresConfirmation()->modalDescription('Der aktuelle Stand im Editor wird als feste Fassung zur Freigabe vorgelegt. Spätere Änderungen sieht die Kundschaft erst mit der nächsten Fassung.')
                ->visible(fn () => $darf() && in_array($s->status, ['gestaltung', 'aenderungen', 'vorschau']))->action(fn () => $this->tue(fn () => 'Fassung '.Service::present($s)->number.' liegt zur Prüfung bereit.')),
            Action::make('rueckfrage')->label('Rückfrage stellen')->color('gray')->visible(fn () => ! in_array($s->status, ['entwurf', 'ausgeliefert', 'storniert']))->schema([Textarea::make('text')->label('Was fehlt?')->required()->maxLength(2000)])->action(fn (array $data) => $this->tue(fn () => Service::ask($s, $data['text']))),
            Action::make('zuweisen')->label('Zuweisen')->color('gray')->visible(fn () => auth()->user()->isOperator() && ! in_array($s->status, ['entwurf', 'ausgeliefert', 'storniert']))
                ->schema([Select::make('person')->label('Gestaltung')->options(fn () => User::whereIn('role', ['designer', 'operator'])->pluck('name', 'id'))->default($s->designer_id)->helperText('Zugewiesene Personen dürfen nur dieses Projekt bearbeiten, nicht veröffentlichen.')])->action(fn (array $data) => $this->tue(fn () => Service::assign($s, User::find($data['person'])))),
            Action::make('angebot')->label('Festpreis anbieten')->visible(fn () => auth()->user()->isOperator() && $s->status === 'entwurf')->schema([Feld::euro('betrag', 'Endpreis brutto')->default($s->quote_amount)->required()])->action(fn (array $data) => $this->tue(fn () => Service::offer($s, $data['betrag']))),
        ];
    }

    private function tue(callable $f): void
    {
        Feld::versuch($f, 'Erledigt');
        $this->record->refresh();
        $this->fillForm();
    }
}

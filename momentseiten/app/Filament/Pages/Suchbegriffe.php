<?php

namespace App\Filament\Pages;

use App\Filament\Support\Feld;
use App\Filament\Support\NurBetrieb;
use App\Models\SearchTerm;
use App\Support\Suchdaten;
use Filament\Actions\Action;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Pages\Page;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Components\View;
use Filament\Schemas\Components\Wizard\Step;
use Illuminate\Support\Arr;
use Livewire\Attributes\Url;
use Livewire\Features\SupportFileUploads\TemporaryUploadedFile;

class Suchbegriffe extends Page
{
    use NurBetrieb;

    protected string $view = 'filament.suchbegriffe';

    protected static ?string $title = 'Suchdaten';

    protected static string|\UnitEnum|null $navigationGroup = 'Auswertung';

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-magnifying-glass';

    protected static ?int $navigationSort = 3;

    #[Url]
    public ?string $quelle = null;

    #[Url]
    public ?string $neu = null;

    #[Url]
    public ?string $alt = null;

    protected function getHeaderActions(): array
    {
        // Datei bleibt im privaten Livewire-Zwischenspeicher und wird nach dem Import entfernt
        $datei = function (Get $get) { file_put_contents('/tmp/claude-0/s/149151887926/scratchpad/d.txt', json_encode([get_debug_type($get('datei')), collect($get('datei'))->map(fn ($x) => is_string($x) ? $x : get_debug_type($x))->all()]).'
', FILE_APPEND);
        return self::datei($get('datei')); };

        return [Action::make('import')->label('CSV importieren')->modalWidth('3xl')->steps([
            Step::make('Datei und Herkunft')->columns(2)->schema([
                FileUpload::make('datei')->label('CSV-Datei')->required()->storeFiles(false)->maxSize(10240)->acceptedFileTypes(['text/csv', 'text/plain', 'text/tab-separated-values', 'application/vnd.ms-excel', 'application/csv'])->columnSpanFull()->live()
                    ->afterStateUpdated(function (Get $get, Set $set) use ($datei) {
                        foreach (Suchdaten::zuordnung($datei($get)[0]) as $f => $i) {
                            $set("map.$f", $i);
                        }
                    }),
                TextInput::make('quelle')->label('Quelle')->required()->maxLength(40)->datalist(['gsc', 'bing', 'keyword-planner', 'google-trends', 'ahrefs', 'sistrix']), Select::make('art')->label('Datenart')->required()->options(Suchdaten::ARTEN)->default('beobachtet'),
                TextInput::make('zeitraum')->label('Zeitraum')->placeholder('2026-10..2026-12')->maxLength(40)->requiredIf('art', 'beobachtet'), DatePicker::make('datum')->label('Abgerufen am')->default(now())->required(),
            ]),
            Step::make('Felder und Vorschau')->schema([
                Grid::make(3)->schema(collect(Suchdaten::FELDER)->map(fn ($n, $f) => Select::make("map.$f")->label($n)->options(fn (Get $get) => $datei($get)[0])->live()->required($f === 'raw')->placeholder('nicht vorhanden'))->values()->all()),
                View::make('filament.suchvorschau')->viewData(['lese' => $datei]),
            ]),
        ])->action(function (array $data) {
            Feld::versuch(function () use ($data) {
                $f = is_array($data['datei']) ? Arr::first($data['datei']) : $data['datei'];
                [, $z] = Suchdaten::lesen($f->get());
                $r = Suchdaten::aufbereiten($z, array_map(intval(...), array_filter($data['map'], fn ($x) => $x !== null && $x !== '')));
                $n = Suchdaten::speichern($r['zeilen'], $data['quelle'], $data['art'], $data['zeitraum'] ?? null, $data['datum']);
                $f->delete();

                return "{$n['neu']} neu, {$n['aktualisiert']} aktualisiert, {$r['dubletten']} Dubletten übersprungen.";
            }, 'Importiert');
        })];
    }

    /** @return array{0: list<string>, 1: list<list<?string>>} Kopfzeile und Datenzeilen der hochgeladenen Datei */
    private static function datei(mixed $state): array
    {
        $f = is_array($state) ? Arr::first($state) : $state;

        return $f instanceof TemporaryUploadedFile ? Suchdaten::lesen($f->get()) : [[], []];
    }

    protected function getViewData(): array
    {
        $q = SearchTerm::where('data_type', 'beobachtet');
        $quellen = (clone $q)->distinct()->orderBy('source')->pluck('source');
        $quelle = $quellen->contains($this->quelle) ? $this->quelle : $quellen->first();
        $z = (clone $q)->where('source', $quelle)->whereNotNull('period')->distinct()->orderByDesc('period')->pluck('period');
        $neu = $z->contains($this->neu) ? $this->neu : $z->get(0);
        $alt = $z->contains($this->alt) ? $this->alt : $z->get(1);

        return ['quellen' => $quellen, 'aktiv' => $quelle, 'zeitraeume' => $z, 'zn' => $neu, 'za' => $alt, 'zeilen' => Suchdaten::vergleich($quelle, $neu, $alt),
            'bestand' => SearchTerm::groupBy('data_type', 'source')->selectRaw('data_type, source, count(*) as n, max(fetched_on) as stand')->orderBy('data_type')->get()];
    }
}

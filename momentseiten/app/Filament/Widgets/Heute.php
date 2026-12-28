<?php

namespace App\Filament\Widgets;

use App\Models\Inquiry;
use App\Models\Media;
use App\Models\Partner;
use App\Models\Report;
use App\Models\ServiceOrder;
use App\Support\LaunchGate;
use Filament\Widgets\Widget;
use Illuminate\Support\Facades\DB;

class Heute extends Widget
{
    protected string $view = 'filament.heute';

    protected int|string|array $columnSpan = 'full';

    protected function getViewData(): array
    {
        $betrieb = auth()->user()->isOperator();
        $s = ServiceOrder::query()->when(! $betrieb, fn ($q) => $q->where('designer_id', auth()->id()));

        return ['betrieb' => $betrieb, 'punkte' => array_filter([
            'Neue Designanfragen' => $betrieb ? [Inquiry::where('status', 'neu')->where('kind', 'design')->count(), '/admin/inquiries'] : null, 'Neue Anfragen und Rückrufe' => $betrieb ? [Inquiry::where('status', 'neu')->where('kind', '!=', 'design')->count(), '/admin/inquiries'] : null,
            'Neue Gestaltungsaufträge' => [(clone $s)->where('status', 'eingang')->count(), '/admin/service-orders'], 'Änderungswünsche' => [(clone $s)->where('status', 'aenderungen')->count(), '/admin/service-orders'],
            'Überfällige Aufträge' => [(clone $s)->whereIn('status', ['eingang', 'gestaltung', 'aenderungen'])->where('due_on', '<', today())->count(), '/admin/service-orders'],
            'Offene Meldungen' => $betrieb ? [Report::where('status', 'open')->count(), '/admin/reports'] : null, 'Partnerbewerbungen' => $betrieb ? [Partner::where('status', 'applied')->count(), '/admin/partners'] : null,
            'Hängende Uploads' => $betrieb ? [Media::where('status', 'quarantine')->where('created_at', '<', now()->subMinutes(15))->count(), '/admin/projects'] : null, 'Fehlgeschlagene Hintergrundaufträge' => $betrieb ? [DB::table('failed_jobs')->count(), '/admin'] : null,
        ]), 'offen' => $betrieb ? LaunchGate::open() : []];
    }
}

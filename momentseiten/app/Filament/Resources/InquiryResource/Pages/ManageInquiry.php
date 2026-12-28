<?php

namespace App\Filament\Resources\InquiryResource\Pages;

use App\Filament\Resources\InquiryResource;
use App\Models\Inquiry;
use Filament\Resources\Pages\ManageRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Database\Eloquent\Builder;

class ManageInquiry extends ManageRecords
{
    protected static string $resource = InquiryResource::class;

    public function getTabs(): array
    {
        $n = fn (string $k) => Inquiry::where('kind', $k)->where('status', 'neu')->count() ?: null;

        return ['alle' => Tab::make('Alle')] + collect(Inquiry::ARTEN)->map(fn ($name, $k) => Tab::make($name)->badge($n($k))->modifyQueryUsing(fn (Builder $query) => $query->where('kind', $k)))->all();
    }
}

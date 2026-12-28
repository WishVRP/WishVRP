<?php

namespace App\Support;

use App\Models\MarketingEvent;
use App\Models\Media;
use App\Models\Order;
use App\Models\ServiceOrder;
use Illuminate\Support\Facades\DB;

/** Kennzahlen je Produkt und Herkunft. Test- und Echtdaten werden nie gemischt. */
class Auswertung
{
    public static function fuer(int $tage, bool $test): array
    {
        $ab = now()->subDays($tage);
        $o = Order::with('items')->where('is_test', $test)->where('created_at', '>=', $ab)->get();
        $kosten = Pricing::current()['kosten'];
        $provision = DB::table('commissions')->whereIn('order_id', $o->pluck('id'))->groupBy('order_id')->selectRaw('order_id, sum(amount) as s')->pluck('s', 'order_id');
        $minuten = ServiceOrder::whereIn('order_id', $o->pluck('id'))->pluck('minutes_spent', 'order_id');
        $beitrag = fn (Order $x) => ($x->total - $x->refunded) * 100 / (100 + $x->vat_rate) - ($x->total * $kosten['zahlung_prozent'] / 100 + $kosten['zahlung_fix']) - ($provision[$x->id] ?? 0);
        $gruppe = function ($g) use ($beitrag, $minuten) {
            $bezahlt = $g->whereNotNull('paid_at');
            $n = $bezahlt->count();

            return ['begonnen' => $g->count(), 'bezahlt' => $n, 'quote' => $g->count() ? round($n / $g->count() * 100) : null, 'abgebrochen' => $g->whereIn('status', ['canceled', 'failed'])->count(), 'erstattet' => (int) $g->sum('refunded'),
                'wert' => $n ? (int) round($bezahlt->avg('total')) : null, 'beitrag' => (int) round($bezahlt->sum($beitrag)), 'minuten' => (int) $bezahlt->sum(fn ($x) => $minuten[$x->id] ?? 0)];
        };
        $ev = MarketingEvent::where('is_test', $test)->where('created_at', '>=', $ab)->groupBy('name', 'brand')->selectRaw('name, brand, count(*) as n')->get();

        return [
            'schritte' => collect(Track::NAMES)->mapWithKeys(fn ($n) => [$n => ['eventvault' => (int) $ev->where('name', $n)->where('brand', 'eventvault')->sum('n'), 'evermemory' => (int) $ev->where('name', $n)->where('brand', 'evermemory')->sum('n'), 'ohne' => (int) $ev->where('name', $n)->whereNull('brand')->sum('n')]])->all(),
            'produkte' => $o->groupBy(fn ($x) => $x->items->first()?->name ?? 'unbekannt')->map($gruppe)->sortByDesc('bezahlt')->all(),
            'quellen' => $o->groupBy(fn ($x) => $x->partner_id ? 'Partner' : ($x->source ?? 'direkt oder unbekannt'))->map($gruppe)->sortByDesc('bezahlt')->all(),
            'upgrades' => $o->whereNotNull('paid_at')->filter(fn ($x) => collect($x->snapshot['items'])->sum('credit') > 0)->count(),
            'speicher' => (int) Media::sum('bytes'), 'gesamt' => $gruppe($o),
        ];
    }
}

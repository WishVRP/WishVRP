<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Order;
use Illuminate\Support\Facades\DB;

/** Rechnungen werden mit der bestätigten Zahlung ausgestellt und nie geändert. Erstattungen erzeugen eine Rechnungskorrektur. */
class Invoices
{
    /** Muss innerhalb der Zahlungstransaktion laufen, damit die Nummern lückenlos bleiben. */
    public static function issue(Order $o, string $kind, int $gross): ?Invoice
    {
        if ($gross === 0) {
            return null;
        }
        $posten = $kind === 'rechnung'
            ? $o->items->map(fn ($i) => ['name' => $i->name, 'betrag' => $i->price])->when($o->discount > 0, fn ($c) => $c->push(['name' => 'Nachlass oder Gutschein', 'betrag' => -$o->discount]))->values()->all()
            : [['name' => 'Erstattung zur Rechnung '.Invoice::where(['order_id' => $o->id, 'kind' => 'rechnung'])->value('number'), 'betrag' => $gross]];
        // Kontolöschung entfernt Name und Adresse nicht aus ausgestellten Rechnungen: gesetzliche Aufbewahrung.
        $lauf = Invoice::where('order_id', $o->id)->count();
        if ($o->is_test) {
            $nr = 'MUSTER-'.$o->number.($lauf ? "-$lauf" : '');
        } else {
            DB::select('select pg_advisory_xact_lock(724001)');
            $jahr = now()->format('Y');
            $nr = sprintf('MS-%s-%05d', $jahr, 1 + (int) Invoice::where('number', 'like', "MS-$jahr-%")->max(DB::raw('substring(number from 9)::int')));
        }

        return Invoice::create(['order_id' => $o->id, 'number' => $nr, 'kind' => $kind, 'gross' => $gross, 'vat_rate' => $o->vat_rate, 'issued_on' => now(),
            'data' => ['anbieter' => config('marke.betreiber'), 'an' => $o->billing ?: ['name' => $o->user->name], 'posten' => $posten, 'bestellung' => $o->number, 'leistung' => $o->paid_at?->toDateString() ?? now()->toDateString()]]);
    }

    public static function pdf(Invoice $i): string { return Qr::pdf('druck.rechnung', ['i' => $i, 'd' => $i->data]); }
}

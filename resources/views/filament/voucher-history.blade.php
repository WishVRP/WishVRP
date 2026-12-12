{{-- Verlauf eines Gutscheins in der Verwaltung: Kauf, jede Einlösung und Rückbuchung mit Zeitpunkt (sekundengenau). --}}
@php $fmt = fn ($n) => number_format((float) $n, 2, ',', '.').' €'; @endphp
<div class="vh">
    <p>Wert <strong>{{ $fmt($v->value) }}</strong> · Restguthaben <strong>{{ $fmt($v->remaining()) }}</strong> · gültig bis {{ $v->valid_until?->format('d.m.Y') }}</p>
    <table class="vh__table">
        <thead>
            <tr><th>Zeitpunkt</th><th>Vorgang</th><th class="vh__num">Betrag</th><th class="vh__num">Rest danach</th></tr>
        </thead>
        <tbody>
            <tr>
                <td>{{ $v->created_at?->timezone('Europe/Berlin')->format('d.m.Y H:i:s') }}</td>
                <td>Gekauft{{ $v->order ? ' ('.$v->order->number.')' : '' }}</td>
                <td class="vh__num">+ {{ $fmt($v->value) }}</td>
                <td class="vh__num">{{ $fmt($v->value) }}</td>
            </tr>
            @foreach ($v->redemptions->sortBy('id') as $r)
                <tr>
                    <td>{{ $r->created_at->timezone('Europe/Berlin')->format('d.m.Y H:i:s') }}</td>
                    <td>
                        {{ $r->note }}
                        @if ($r->order)
                            · <a href="{{ \App\Filament\Resources\Orders\OrderResource::getUrl('edit', ['record' => $r->order_id]) }}">{{ $r->order->number }}</a> ({{ $r->order->summary() }})
                        @endif
                        @if ($r->user) · {{ $r->user->name }}@endif
                    </td>
                    <td class="vh__num">{{ (float) $r->amount >= 0 ? '− ' : '+ ' }}{{ $fmt(abs((float) $r->amount)) }}</td>
                    <td class="vh__num">{{ $fmt($r->balance_after) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
    @if ($v->redemptions->isEmpty())<p>Noch nicht eingelöst.</p>@endif
</div>

{{-- Upgrade-Angebot zu einer Kurs-Position: nächsthöherer Kurs am selben Tag mit Rabatt; Annehmen tauscht die Position aus. --}}
@php $offer = \App\Support\Cart::upgradeOffer($line, $lines); $fmt = fn ($n) => number_format($n, 2, ',', '.').' €'; @endphp
@if ($offer)
    <div class="upgrade-offer">
        <p class="upgrade-offer__kicker tech">Upgrade · {{ $offer['percent'] }} % Rabatt</p>
        <p class="upgrade-offer__title">Lieber gleich den <b>{{ $offer['course']->name }}</b>?</p>
        <p class="upgrade-offer__text">
            Am selben Tag ({{ $line['start']->locale('de')->isoFormat('D. MMMM') }}), {{ $offer['course']->duration_label }}:
            <s>{{ $fmt($offer['full']) }}</s> <strong>{{ $fmt($offer['unit']) }}</strong> pro Person –
            nur {{ $fmt($offer['extra']) }} mehr als dein {{ $line['name'] }}, du sparst {{ $fmt($offer['save']) }}.
        </p>
        <form method="post" action="{{ route('cart.upgrade') }}">
            @csrf
            <input type="hidden" name="key" value="{{ $line['key'] }}">
            <input type="hidden" name="zurueck" value="{{ $back ?? '/warenkorb/' }}">
            <button type="submit" class="btn btn--straw btn--sm">Upgrade auf {{ $offer['course']->name }}</button>
        </form>
        <p class="upgrade-offer__note tech muted">Ersetzt den {{ $line['name'] }} im Warenkorb. Nicht mit Rabattcodes kombinierbar.@if (($back ?? '') === '/kasse/') Bereits eingetragene Daten bitte danach erneut eingeben.@endif</p>
    </div>
@endif

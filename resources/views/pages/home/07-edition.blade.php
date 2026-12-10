<section class="block is-dark textured edition" aria-labelledby="edition-title">
    <div class="container edition__grid">
        <div>
            <div class="edition__big" aria-hidden="true">100</div>
            <x-ui.media foto="edition-messer" format="square" class="reveal" sizes="(min-width: 60rem) 40vw, 100vw" />
        </div>
        <div class="reveal reveal-delay-1">
            <x-ui.punze size="lg">Nº ___ / {{ $e['total'] }}</x-ui.punze>
            <h2 id="edition-title" class="h-section">{{ $e['name'] }}</h2>
            <p class="edition__lead">Eine Auflage von {{ $e['total'] }} Damast-Klappmessern, jedes mit eigener Nummer: {{ $e['regular'] }} reguläre Stücke und {{ $e['special'] }} Sonderstücke.</p>

            @include('pages.partials.edition-serials')

            <dl class="spec">
                <div class="spec__row"><dt>Preis</dt><dd>{{ number_format($e['price'], 0, ',', '.') }} € (reguläre Stücke)</dd></div>
                @if($e['steel'])<div class="spec__row"><dt>Stahl</dt><dd>{{ $e['steel'] }}</dd></div>@else<x-ui.missing silent>Stahlsorte/Lagen Edition 100</x-ui.missing>@endif
                @if($e['dimensions'])<div class="spec__row"><dt>Maße</dt><dd>{{ $e['dimensions'] }}</dd></div>@else<x-ui.missing silent>Klingen-/Gesamtlänge, Gewicht</x-ui.missing>@endif
                @if($e['handle'])<div class="spec__row"><dt>Griff</dt><dd>{{ $e['handle'] }}</dd></div>@else<x-ui.missing silent>Griffmaterial</x-ui.missing>@endif
            </dl>
            <div class="btn-row">
                <x-ui.button href="{{ $e['url'] }}" variant="straw" size="lg">Edition 100 ansehen</x-ui.button>
                <x-ui.button href="/shop/" variant="secondary" size="lg">Zum Shop</x-ui.button>
            </div>
        </div>
    </div>
</section>

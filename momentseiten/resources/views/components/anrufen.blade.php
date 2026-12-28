@php($t = config('marke.betreiber.telefon'))
@if ($t)<a {{ $attributes->merge(['class' => 'anruf']) }} href="tel:{{ preg_replace('/[^+\d]/', '', $t) }}"><x-symbol name="phone" /><span>{{ $t }}</span></a>@elseif (! app()->isProduction())<span {{ $attributes->merge(['class' => 'anruf']) }}><x-symbol name="phone" /><x-fehlt>Telefonnummer eintragen</x-fehlt></span>@endif

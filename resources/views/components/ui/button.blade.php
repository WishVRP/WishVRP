@props(['href', 'variant' => 'primary', 'arrow' => true, 'size' => null])
{{-- Varianten: primary (Anlassblau), secondary (Kontur), straw, violet, brown. Text sagt, was danach passiert. --}}
{{-- Interne Links mit Parametern (z. B. Buchung mit Vorauswahl) nicht als eigene Seiten werten lassen --}}
<a href="{{ $href }}" @if (str_starts_with($href, '/') && str_contains($href, '?')) rel="nofollow" @endif {{ $attributes->class(['btn', 'btn--'.$variant => $variant !== 'primary', 'btn--'.$size => $size]) }}>
    <span>{{ $slot }}</span>
    @if ($arrow)<span class="btn__arrow" aria-hidden="true">→</span>@endif
</a>

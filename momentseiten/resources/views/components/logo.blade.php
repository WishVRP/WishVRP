@props(['art' => 'voll'])
{{-- voll: Original mit Leitsatz · kurz/dunkel: Kurzform ohne Leitsatz für schmale Navigation und dunkle Flächen --}}
@if ($art === 'voll')
<picture><source srcset="/brand/momentseiten-logo-720.webp" type="image/webp"><img src="/brand/momentseiten-logo.png" width="1774" height="887" alt="{{ config('marke.logo_alt') }}" {{ $attributes }}></picture>
@else
<img src="/brand/momentseiten-kurz-{{ $art === 'dunkel' ? 'dunkel' : 'hell' }}.svg" width="410" height="54" alt="Momentseiten" {{ $attributes }}>
@endif

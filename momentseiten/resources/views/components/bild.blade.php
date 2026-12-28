@props(['m', 'variante' => 'md', 'sizes' => '100vw', 'eager' => false])
@if ($m && $m->kind === 'image')
@php($fx = $m->focus_x) @php($fy = $m->focus_y)
<img src="{{ $m->url($variante) }}" @if ($variante === 'lg') srcset="{{ $m->url('md') }} 1200w, {{ $m->url('lg') }} {{ min(2200, $m->width ?: 2200) }}w" sizes="{{ $sizes }}" @endif width="{{ $m->width ?: 1200 }}" height="{{ $m->height ?: 900 }}" alt="{{ $m->alt ?? $m->caption ?? '' }}" class="f{{ $m->public_id }}" @unless ($eager) loading="lazy" @endunless decoding="async">
@if ($fx !== 50 || $fy !== 50)<style nonce="{{ Vite::cspNonce() }}">.f{{ $m->public_id }}{object-position:{{ $fx }}% {{ $fy }}%}</style>@endif
@endif

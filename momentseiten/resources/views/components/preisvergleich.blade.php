@props(['pakete'])
@php($alle = $pakete->flatMap(fn ($p) => $p['features'])->unique()) @php($f = config('funktionen')) @php($gb = fn ($mb) => $mb < 1024 ? $mb.' MB' : ($mb / 1024).' GB')
<div class="rollen" tabindex="0" role="region" aria-label="Paketvergleich"><table class="vergleich"><caption>Alle Preise sind Endpreise und gelten einmalig für die genannte Laufzeit.</caption><thead><tr><th scope="col">Leistung</th>@foreach ($pakete as $p)<th scope="col">{{ str_replace(['EventVault ', 'EverMemory '], '', $p['name']) }}<br>{{ ! empty($p['ab']) ? 'ab ' : '' }}@eur($p['preis'])</th>@endforeach</tr></thead><tbody>
<tr><th scope="row">Laufzeit</th>@foreach ($pakete as $p)<td>{{ App\Support\Pricing::term($p) }}</td>@endforeach</tr>
<tr><th scope="row">Personen</th>@foreach ($pakete as $p)<td>{{ number_format($p['limits']['gaeste'], 0, ',', '.') }}</td>@endforeach</tr>
<tr><th scope="row">Speicher</th>@foreach ($pakete as $p)<td>{{ $gb($p['limits']['speicher_mb']) }}</td>@endforeach</tr>
<tr><th scope="row">Medien</th>@foreach ($pakete as $p)<td>{{ number_format($p['limits']['medien'], 0, ',', '.') }}</td>@endforeach</tr>
@foreach ($f as $k => $x) @continue(! $alle->contains($k))<tr><th scope="row">{{ $x[0] }}</th>@foreach ($pakete as $p)<td>{{ in_array($k, $p['features']) ? 'enthalten' : '–' }}</td>@endforeach</tr>@endforeach
@if ($pakete->contains(fn ($p) => isset($p['korrekturen'])))<tr><th scope="row">Gestaltung durch uns</th>@foreach ($pakete as $p)<td>{{ isset($p['korrekturen']) ? $p['korrekturen'].($p['korrekturen'] === 1 ? ' Korrekturrunde' : ' Korrekturrunden') : '–' }}</td>@endforeach</tr>@endif
</tbody></table></div>

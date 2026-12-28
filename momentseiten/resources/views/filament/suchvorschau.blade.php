@php([$kopf, $z] = $lese($get)) @php($map = array_map(intval(...), array_filter($get('map') ?? [], fn ($x) => $x !== null && $x !== '')))
@if ($kopf && isset($map['raw']))@php($r = App\Support\Suchdaten::aufbereiten($z, $map))<p class="mv-hinweis">{{ count($r['zeilen']) }} Zeilen, {{ $r['dubletten'] }} Dubletten in der Datei. Die ersten acht:</p>
<div class="mv-rollen"><table class="mv-tabelle"><thead><tr>@foreach (App\Support\Suchdaten::FELDER as $n)<th>{{ $n }}</th>@endforeach</tr></thead><tbody>@foreach (array_slice($r['zeilen'], 0, 8) as $x)<tr>@foreach (App\Support\Suchdaten::FELDER as $f => $n)<td>{{ $x[$f] ?? '–' }}</td>@endforeach</tr>@endforeach</tbody></table></div>
@else<p class="mv-hinweis">Bitte zuerst die Spalte mit dem Suchbegriff zuordnen.</p>@endif

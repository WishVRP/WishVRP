<x-gast :titel="$final ? 'Siegerehrung' : 'Rangliste'" :klasse="$beamer ? 'beamer' : ''" :nav="! $beamer">
@if ($modus === 'frei')<p>Hier wird ohne Punkte gespielt. Alle Beiträge zählen gleich.</p>
@elseif (! $rows)<p class="nochleer">Die Rangliste wird erst zum Schluss gezeigt.</p>
@else<ol class="rang" @if ($beamer || ! $final) data-rangliste="{{ $project->siteUrl('rangliste') }}" @endif aria-live="polite">@foreach ($rows as $r)<li class="{{ $r['rank'] === 1 && $r['points'] ? 'vorn' : '' }} platz{{ min($r['rank'], 4) }}"><b>{{ $r['rank'] }}</b><span>{{ $r['name'] }}</span><span>{{ $r['points'] }}</span></li>@endforeach</ol>
@if (collect($rows)->countBy('rank')->max() > 1)<p class="hinweis-klein">Gleiche Punktzahl, gleicher Platz.</p>@endif @endif
@unless ($beamer)<p class="taten"><a class="knopf leise klein" href="?beamer=1">Beamer-Ansicht</a></p>@endunless
</x-gast>

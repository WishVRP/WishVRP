<x-gast titel="Euer Mosaik" breit>
@if (! $daten['ziel'])<p class="nochleer">Das große Bild wird noch ausgesucht. Schaut später noch einmal vorbei.</p>
@else<p class="mosaiktext">Jedes freigegebene Foto wird ein Teil des großen Bildes. Tippt auf ein Teil, um das Foto zu sehen.</p>
<div data-mosaik="gast" data-quelle="{{ $project->siteUrl('mosaik.json') }}"><script type="application/json" data-stand>@json($daten)</script>
<div class="mosaikrahmen" data-rahmen><canvas role="img" aria-label="Mosaik aus den Bildern der Gäste"></canvas></div>
<p class="mosaikstand" role="status"><strong data-zahl></strong></p>
<div class="mosaiksuche"><button type="button" class="knopf" data-suchen aria-pressed="false" hidden><x-symbol name="magnifying-glass" /><b></b></button>
<div class="feld"><label for="mosaikname">Bilder von</label><select id="mosaikname" data-name><option value="">Alle Bilder</option></select></div></div>
<dialog class="schaubild" aria-label="Foto aus dem Mosaik"><img src="data:," alt=""><p></p><button type="button" class="knopf">Zurück zum Mosaik</button></dialog></div>
@if ($project->hasFeature('gastuploads'))<p class="kasten">Euer Bild fehlt noch? <a href="{{ $project->siteUrl('mitmachen') }}">Teilt eins</a>, dann setzt es sich nach der Freigabe ein.</p>@endif @endif
</x-gast>

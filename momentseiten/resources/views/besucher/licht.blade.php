<x-gast titel="Das Lichtermeer">
<div data-licht="{{ $project->siteUrl('licht.json') }}"><script type="application/json" data-stand>@json($stand)</script>
<p>Gleich wird euer Handy Teil eines großen Lichts. Alle Handys im Saal leuchten zusammen, in den Farben von {{ $project->title }}.</p>
<ol class="lichtschritte"><li><x-symbol name="sun" /><span>Stellt die Helligkeit am Handy ganz hoch.</span></li>@if ($tische)<li><x-symbol name="map-pin" /><span>Sagt uns, an welchem Tisch ihr sitzt. Dann läuft die Welle richtig durch den Saal.</span></li>@endif<li><x-symbol name="hand-raised" /><span>Tippt auf den Knopf und haltet das Handy hoch.</span></li></ol>
@if ($tische)<fieldset class="tischwahl"><legend>Euer Tisch</legend>@foreach ($tische as $t)<label><input type="radio" name="tisch" value="{{ $t['id'] }}" data-x="{{ $t['x'] }}" @checked($tisch === $t['id'])><span>{{ $t['name'] }}</span></label>@endforeach</fieldset>@endif
<p><button type="button" class="knopf gross" data-dabei><x-symbol name="light-bulb" />Ich leuchte mit</button></p>
<p class="hinweis-klein">Euer Handy fragt alle drei Sekunden nach, ob es losgeht. Das Licht wechselt langsam und blitzt nicht. Wir zählen nur, wie viele Handys dabei sind.</p>
<dialog class="lichtflaeche" data-flaeche aria-label="Euer Handy leuchtet"><p data-text aria-live="polite"></p><button type="button">Aufhören</button></dialog>
<noscript><p class="kasten">Für das Licht muss JavaScript im Browser eingeschaltet sein.</p></noscript></div>
</x-gast>

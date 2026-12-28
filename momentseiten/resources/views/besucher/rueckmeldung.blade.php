<x-gast titel="Rückmeldung" :nav="false">
<p><a href="{{ $project->siteUrl() }}">Zurück zur Seite</a></p>
@if (! $haushalt)
<p>Auf eurer Einladung steht ein Code mit zehn Zeichen. Damit seht nur ihr eure Angaben.</p>
@if (session('codefehler'))<p class="fehler" role="alert">Diesen Code kennen wir nicht. Bitte prüft die Schreibweise.</p>@endif
<form method="get"><div class="feld"><label for="code">Einladungscode</label><input id="code" name="code" required maxlength="20" autocomplete="off" autocapitalize="characters"></div><button class="knopf">Weiter</button></form>
@else
<p>Hallo {{ $haushalt->name }}. @if ($frist)Antwort möglich bis {{ $frist->translatedFormat('j. F Y') }}.@endif</p>
<form method="post">@csrf
@foreach ($haushalt->attendees as $a)
<fieldset class="kasten feld"><legend><h2>{{ $a->name }}</h2></legend>
    @foreach ($teile as $t)@php($r = $a->rsvps->firstWhere('event_part_id', $t->id))
    <fieldset class="feld"><legend>{{ $t->name }}@if ($t->starts_at), {{ $t->starts_at->translatedFormat('j. F, H:i') }} Uhr @endif</legend>
        @foreach (['ja' => 'Bin dabei', 'nein' => 'Kann leider nicht'] as $v => $n)<label class="wahl"><input type="radio" name="zusage[{{ $a->id }}][{{ $t->id }}]" value="{{ $v }}" @checked($r && $r->attending === ($v === 'ja'))><span>{{ $n }}</span></label>@endforeach
        @if ($t->asks_meal)<div class="feld"><label for="e{{ $a->id }}-{{ $t->id }}">Essen</label><select id="e{{ $a->id }}-{{ $t->id }}" name="essen[{{ $a->id }}][{{ $t->id }}]"><option value="">Bitte wählen</option>@foreach ($t->meals as $m)<option @selected($r?->meal === $m)>{{ $m }}</option>@endforeach</select></div>@endif
    </fieldset>@endforeach
    <div class="feld"><label for="u{{ $a->id }}">Allergien oder Unverträglichkeiten (freiwillig)</label><input id="u{{ $a->id }}" name="unvertraeglichkeit[{{ $a->id }}]" maxlength="300" value="{{ $a->dietary }}"></div>
</fieldset>
@endforeach
@if ($haushalt->attendees->count() < $haushalt->max_guests)<div class="feld"><label for="b">Begleitung hinzufügen (Name)</label><input id="b" name="begleitung" maxlength="120"></div>@endif
<div class="feld"><label for="n">Nachricht an die Gastgebenden</label><textarea id="n" name="nachricht" maxlength="1000">{{ $haushalt->message }}</textarea></div>
<label class="wahl"><input type="checkbox" name="einwilligung" value="1"><span>Falls ich Unverträglichkeiten angebe: Die Gastgebenden dürfen sie für die Planung des Essens nutzen. Die Angaben werden verschlüsselt gespeichert und 30 Tage nach der Feier gelöscht.</span></label>
<p class="taten"><button class="knopf">Antwort speichern</button></p></form>
@endif
</x-gast>

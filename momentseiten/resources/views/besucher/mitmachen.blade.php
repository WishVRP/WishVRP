@php($fa = $project->hasFeature('fotoaufgaben'))
<x-gast :titel="$guest ? 'Hallo '.$guest->alias : 'Schön, dass ihr mitmacht'">
@if (! $guest)
    <p>Wählt einen Namen, unter dem die anderen euch sehen. Ein Spitzname genügt, ein Konto braucht ihr nicht.</p>
    <form method="post" class="kasten">@csrf
        <div class="feld"><label for="alias">Name oder Spitzname</label><input id="alias" name="alias" required minlength="2" maxlength="40" value="{{ old('alias') }}" autocomplete="nickname"></div>
        @if ($g['mode'] === 'teams' && $g['team_by'] !== 'zufall' && $teams->isNotEmpty())<div class="feld"><label for="team">Team</label><select id="team" name="team">@foreach ($teams as $t)<option value="{{ $t->id }}" @selected($t->id === $vorschlag)>{{ $t->name }}</option>@endforeach</select>@if ($vorschlag)<small>Vorschlag nach eurem Tischcode{{ $tisch ? ' ('.$tisch->name.')' : '' }}</small>@endif</div>@endif
        <button class="knopf">Loslegen</button>
        <p class="hinweis-klein">Wir merken uns euch mit einem Cookie in diesem Browser, damit ihr später weitermachen könnt.</p>
    </form>
@else
    @if ($guest->team)<p>Ihr spielt für {{ $guest->team->name }}.</p>@endif
    @if ($fa)
    <div id="aufgabe">
    @if ($spielstand === 'soon')<p class="kasten">Das Spiel startet am {{ Illuminate\Support\Carbon::parse($g['starts_at'])->format('d.m. \u\m H:i') }} Uhr.</p>
    @elseif ($spielstand === 'over')<p class="kasten">Das Spiel ist beendet. Danke fürs Mitmachen!@if ($project->hasFeature('rangliste')) <a href="{{ $project->siteUrl('rangliste') }}">Zur Siegerehrung</a>@endif</p>
    @elseif ($aufgabe)
        @php($ch = $aufgabe->challenge) @php($mediumnoetig = in_array($ch->medium, ['foto', 'video'], true))
        <article class="aufgabe {{ $ch->secret ? 'geheim' : '' }}">
            <p class="kopfzeile"><span>{{ $ch->secret ? 'Geheime Mission' : $ch->category }}</span>@if ($g['mode'] !== 'frei')<span>{{ $ch->points }} Punkte</span>@endif</p>
            <h2>{{ $ch->title }}</h2><p>{{ $ch->hint }}</p>
            @if ($aufgabe->status === 'rejected')@php($l = $verlauf->firstWhere('challenge_id', $ch->id))<p><strong>Noch nicht ganz.</strong> {{ $l?->reason }} Ihr könnt es noch einmal versuchen.</p>@endif
        </article>
        <form method="post" action="{{ $project->siteUrl('aufgabe/'.$aufgabe->id.'/einreichen') }}" class="aufnahme" data-einreichung="{{ $project->siteUrl('upload') }}">@csrf
            <input type="hidden" name="schluessel" value="{{ (string) Str::uuid() }}"><input type="hidden" name="medium">
            @if ($mediumnoetig)
            <div class="dateiknopf"><x-symbol :name="$ch->medium === 'video' ? 'video-camera' : 'camera'" /><span data-dateitext>{{ $ch->medium === 'video' ? 'Video aufnehmen oder auswählen' : 'Foto aufnehmen oder auswählen' }}</span><input type="file" accept="{{ $ch->medium === 'video' ? 'video/*' : 'image/*,video/*' }}" aria-label="Datei auswählen" data-datei></div>
            <div class="vorschaubilder" data-vorschau></div>
            <fieldset class="feld"><legend>Wer darf das Bild sehen?</legend>
                <label class="wahl"><input type="radio" name="freigabe" value="1"><span>Alle Gäste, auch auf der Fotowand und in der Galerie</span></label>
                <label class="wahl"><input type="radio" name="freigabe" value="0" checked><span>Nur die Gastgebenden</span></label>
                <small>Punkte gibt es in beiden Fällen. Bitte fragt alle, die zu erkennen sind. Bei Kindern entscheiden die Eltern.</small></fieldset>
            <progress max="100" value="0" hidden aria-label="Fortschritt"></progress><p data-status role="status"></p>
            @else
            <div class="feld"><label for="text">Eure Antwort</label><textarea id="text" name="text" maxlength="2000" required></textarea></div>
            @endif
            <button class="knopf">Einreichen</button>
        </form>
        <form method="post" action="{{ $project->siteUrl('aufgabe/'.$aufgabe->id.'/ueberspringen') }}">@csrf<button class="textlink">{{ $ch->secret ? 'Diese Mission lieber nicht' : 'Joker einsetzen und andere Aufgabe ziehen ('.max(0, $g['jokers'] - $guest->jokers_used).' übrig)' }}</button></form>
    @else
        <form method="post" action="{{ $project->siteUrl('aufgabe') }}" class="kasten ziehen">@csrf<x-symbol name="sparkles" /><h2>Bereit für eine Aufgabe?</h2><p>Ihr zieht eine Karte. Wenn sie euch nicht gefällt, nehmt ihr einen Joker.</p><p class="taten"><button class="knopf" name="art" value="">Aufgabe ziehen</button><button class="knopf leise" name="art" value="ohne">Lieber ohne Kamera</button></p></form>
    @endif
    </div>
    @if ($verlauf->isNotEmpty())<section class="kasten"><h2>Eure Aufgaben @if ($g['mode'] !== 'frei')<span>· {{ $punkte }} Punkte</span>@endif</h2><ul class="verlauf">@foreach ($verlauf as $s)<li><b>{{ $s->challenge->title }}</b><span>{{ ['pending' => 'wird geprüft', 'approved' => 'freigegeben', 'rejected' => 'nicht angenommen', 'revoked' => 'zurückgenommen'][$s->status] }}</span></li>@endforeach</ul></section>@endif
    @endif
    @if ($project->hasFeature('lichtermeer'))<a class="kasten lichtkarte" href="{{ $project->siteUrl('licht') }}"><x-symbol name="light-bulb" /><span><b>Leuchtet mit beim Lichtermeer</b>Alle Handys im Saal werden zusammen ein großes Licht.</span></a>@endif
    @if ($project->hasFeature('gastuploads'))
    <section class="kasten"><h2>Eigene Bilder teilen</h2><form class="aufnahme" data-mehrfach="{{ $project->siteUrl('upload') }}">@csrf
        <div class="dateiknopf"><x-symbol name="photo" /><span data-dateitext>Fotos und Videos auswählen</span><input type="file" multiple accept="image/*,video/*" aria-label="Fotos und Videos auswählen" data-datei></div>
        <label class="wahl"><input type="checkbox" name="freigabe" value="1"><span>Alle Gäste dürfen die Bilder nach der Freigabe sehen</span></label>
        <progress max="100" value="0" hidden aria-label="Fortschritt"></progress><p data-status role="status"></p><button class="knopf leise">Hochladen</button></form></section>
    @endif
    <details class="kasten"><summary>Namen ändern</summary><form method="post" action="{{ $project->siteUrl('mitmachen') }}">@csrf<div class="feld"><label for="alias2">Name</label><input id="alias2" name="alias" value="{{ $guest->alias }}" required minlength="2" maxlength="40"></div>@if ($guest->team_id)<input type="hidden" name="team" value="{{ $guest->team_id }}">@endif<button class="knopf klein">Speichern</button></form></details>
@endif
</x-gast>

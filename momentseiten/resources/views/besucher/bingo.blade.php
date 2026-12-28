<x-gast titel="Bingo">
<p>Tippt an, was ihr gesehen habt. Fünf in einer Reihe sind ein Bingo.</p>
@if ($reihen)<p class="meldung" role="status">Bingo! {{ count($reihen) === 1 ? 'Eine Reihe ist voll.' : count($reihen).' Reihen sind voll.' }}</p>@endif
<form method="post" class="bingo" id="karte">@csrf @foreach ($karte->fields as $i => $f)<button name="feld" value="{{ $i }}" aria-pressed="{{ in_array($i, $karte->marked) ? 'true' : 'false' }}">{{ $f }}</button>@endforeach</form>
</x-gast>

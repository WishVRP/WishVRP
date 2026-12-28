<x-gast titel="Quiz und Abstimmungen">
@if ($fragen->isEmpty())<p class="nochleer">Gerade ist keine Frage offen.</p>@endif
@foreach ($fragen as $f)
<section class="kasten" id="frage-{{ $f['id'] }}"><h2>{{ $f['text'] }}</h2>
@if ($f['kind'] === 'award')
    @if ($f['winner'])@php($w = $bilder->firstWhere('id', $f['winner']))@if ($w)<figure class="einzelbild"><img src="{{ $w->url('md') }}" alt="Gewinnerbild von {{ $w->guest?->alias }}"><figcaption>Gewonnen hat {{ $w->guest?->alias }}</figcaption></figure>@endif
    @elseif ($f['state'] === 'open' && $guest)<form method="post" action="{{ $project->siteUrl('quiz/'.$f['id']) }}" class="awardwahl">@csrf @forelse ($bilder as $b)<button name="medium" value="{{ $b->public_id }}" aria-pressed="{{ $f['mine']?->media_id === $b->id ? 'true' : 'false' }}"><img src="{{ $b->url('sm') }}" alt="Bild von {{ $b->guest?->alias }}" loading="lazy"></button>@empty<p>Noch keine Bilder zur Wahl.</p>@endforelse</form>
    @else<p>Die Abstimmung ist geschlossen.</p>@endif
@elseif ($f['state'] === 'open' && $guest && (! $f['mine'] || $f['kind'] === 'poll'))
    <form method="post" action="{{ $project->siteUrl('quiz/'.$f['id']) }}" class="optionen">@csrf @foreach ($f['options'] as $i => $o)<button name="option" value="{{ $i }}" class="{{ $f['mine']?->option === $i ? 'gewaehlt' : '' }}"><span>{{ $o }}</span>@if ($f['counts'] !== null)<span>{{ $f['counts'][$i] ?? 0 }}</span>@endif</button>@endforeach</form>
@else
    <div class="optionen">@foreach ($f['options'] as $i => $o)<div class="antwort {{ $f['mine']?->option === $i ? 'gewaehlt' : '' }} {{ $f['correct'] === $i ? 'richtig' : '' }}"><span>{{ $o }}{{ $f['correct'] === $i ? ' (richtig)' : '' }}</span>@if ($f['counts'] !== null)<span>{{ $f['counts'][$i] ?? 0 }}</span>@endif</div>@endforeach</div>
    @if ($f['kind'] === 'quiz' && $f['state'] !== 'revealed')<p>{{ $f['mine'] ? 'Eure Antwort steht fest.' : 'Noch keine Antwort von euch.' }} Die Lösung kommt später.</p>@endif
    @if (! $guest)<p><a href="{{ $project->siteUrl('mitmachen') }}">Namen wählen und mitraten</a></p>@endif
@endif
<p class="hinweis-klein">{{ $f['total'] }} {{ $f['total'] === 1 ? 'Stimme' : 'Stimmen' }}</p></section>
@endforeach
</x-gast>

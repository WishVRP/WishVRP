<x-gast titel="DJ-Ansicht" breit :nav="false">
@if ($project->hasFeature('lichtermeer'))<section class="djlicht"><h2>Lichtermeer</h2>@include('teile.lichtpult')</section>@endif
<h2>Musikwünsche</h2>
<ul class="verlauf" data-wuensche>@forelse ($songs as $s)<li><span><b>{{ $s->votes_count }} · {{ $s->title }}</b><br>{{ $s->artist }}{{ $s->status === 'queued' ? ' · vorgemerkt' : '' }}</span><form method="post" action="/projekt/{{ $project->public_id }}/musik/{{ $s->id }}" class="taten">@csrf<button class="knopf klein leise" name="status" value="queued">Vormerken</button><button class="knopf klein" name="status" value="played">Gespielt</button><button class="knopf klein warn" name="status" value="declined">Nicht passend</button></form></li>@empty<li>Noch keine Wünsche.</li>@endforelse</ul>
<h2>Schon gespielt</h2><ul>@foreach ($gespielt as $s)<li>{{ $s->title }} {{ $s->artist ? '– '.$s->artist : '' }}</li>@endforeach</ul>
</x-gast>

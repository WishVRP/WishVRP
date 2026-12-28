@php($ton = $ding->audio?->status === 'ready' ? $ding->audio : null)
<x-gast :titel="$ding->title" :nav="false" klasse="dingseite">
<x-slot:kopf><p class="zurueck"><a href="{{ $project->siteUrl() }}">{{ $project->title }}</a></p>
@if ($ding->media?->status === 'ready')<figure class="dingbild"><img src="{{ $ding->media->url('lg') }}" width="{{ $ding->media->width }}" height="{{ $ding->media->height }}" alt="{{ $ding->media->alt ?? $ding->title }}"></figure>@endif</x-slot:kopf>
@if ($ding->place)<p class="dingort">{{ $ding->place }}</p>@endif
<div class="hoeren" data-hoeren data-dauer="{{ $ton?->duration }}">
@if ($ton)<div class="hoerknopf"><button type="button" data-abspielen aria-pressed="false" hidden><svg viewBox="0 0 100 100" aria-hidden="true" data-kreis><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="46" pathLength="1" class="stand" /></svg><i aria-hidden="true"></i><span>Anhören</span></button><audio controls preload="metadata" src="{{ $ton->url('audio', 180) }}"></audio><p data-zeit>{{ $ton->duration ? intdiv($ton->duration, 60).':'.str_pad((string) ($ton->duration % 60), 2, '0', STR_PAD_LEFT) : '' }}</p></div>
@if ($ding->transcript)<details><summary>Das ist zu hören</summary><p class="prosa">{!! nl2br(e($ding->transcript)) !!}</p></details>@endif @endif
@if ($ding->story)<div class="prosa gross" id="geschichte">@foreach (preg_split('/\n\s*\n/', $ding->story) as $abs)<p>{!! nl2br(e(trim($abs))) !!}</p>@endforeach</div>
<p><button type="button" class="knopf leise" data-vorlesen="#geschichte" aria-pressed="false" hidden><x-symbol name="speaker-wave" /><span>Text vorlesen lassen (Computerstimme)</span></button></p>@endif</div>
<p class="taten"><a class="knopf" href="{{ $project->siteUrl() }}">Mehr über {{ $project->title }}</a>@if ($project->hasFeature('kondolenzbuch'))<a class="knopf leise" href="{{ $project->siteUrl() }}#kondolenz">Eigene Erinnerung schreiben</a>@endif</p>
@if ($weitere->isNotEmpty())<section class="weitere"><h2>Diese Dinge erzählen auch</h2>@include('besucher.dingliste', ['dinge' => $weitere])</section>@endif
</x-gast>

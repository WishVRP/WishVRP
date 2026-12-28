@php($n = $augenblicke->sum(fn ($a) => $a['bilder']->count()))
<x-gast titel="Der Abend aus allen Augen" breit>
@if ($augenblicke->isEmpty())<p class="nochleer">Hier erscheinen die freigegebenen Bilder nach Uhrzeit. Noch gibt es keine.</p>@else
<p>{{ $n }} {{ $n === 1 ? 'Bild' : 'Bilder' }} aus {{ $augenblicke->count() }} Augenblicken. Schiebt den Regler durch den Abend.</p>
<div class="zeitreise" data-zeitreise>
<div class="zeitkopf"><p class="uhr"><strong data-uhr></strong><span data-blicke></span></p><p class="zeitprogramm" data-programm></p></div>
<div class="zeitbuehne">@foreach ($augenblicke as $a)<section data-augenblick data-von="{{ $a['von']->timestamp }}" data-uhr="{{ $a['von']->translatedFormat($mehrtaegig ? 'D H:i' : 'H:i') }}" data-anzahl="{{ $a['bilder']->count() }}" data-programm="{{ App\Services\Zeitreise::programm($project, $a['von']) }}">
<h2 class="ohnejs">{{ $a['von']->translatedFormat($mehrtaegig ? 'l, H:i' : 'H:i') }} Uhr</h2>
<div class="blickwinkel n{{ min(9, $a['bilder']->count()) }}">@foreach ($a['bilder'] as $m)<button type="button" data-gross="{{ $m->url($m->kind === 'video' ? 'poster' : 'lg') }}"><img src="{{ $loop->parent->first ? $m->url('md') : 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E' }}" @if (! $loop->parent->first) data-src="{{ $m->url($m->kind === 'video' ? 'poster' : 'md') }}" @endif width="{{ $m->width }}" height="{{ $m->height }}" alt="{{ $m->zeit()->format('H:i') }} Uhr, gesehen von {{ $m->guest?->alias ?? 'einem Gast' }}"><span>{{ $m->guest?->alias }} <small>{{ $m->zeit()->format('H:i') }}</small></span></button>@endforeach</div></section>@endforeach</div>
<div class="zeitregler"><button type="button" data-zurueck aria-label="Ein Augenblick früher"><x-symbol name="chevron-left" /></button><div><div class="zeitbalken" data-balken aria-hidden="true"></div><input type="range" aria-label="Uhrzeit" step="1"></div><button type="button" data-vor aria-label="Ein Augenblick später"><x-symbol name="chevron-right" /></button></div>
<p class="zeitspiel"><button type="button" class="knopf leise" data-abspielen aria-pressed="false"><x-symbol name="play" /><span>Abend abspielen</span></button></p>
<dialog class="schaubild" aria-label="Foto groß"><img src="data:," alt=""><p></p><button type="button" class="knopf">Zurück</button></dialog></div>
<p class="hinweis-klein">Wir nutzen die Uhrzeit, die euer Handy im Foto gespeichert hat. Fehlt sie, gilt die Zeit des Hochladens.</p>@endif
</x-gast>

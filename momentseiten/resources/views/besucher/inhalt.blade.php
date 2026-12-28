@php($em = $project->isMemorial()) @php($c = $doc['cover'])
@php($tpl = config('vorlagen.vorlagen.'.$doc['theme']['template'])) @php($bild = $medien[$c['bild']] ?? null)
<main>
<header class="cover">
    <figure>@if ($bild)<x-bild :m="$bild" variante="lg" eager />@else<x-motiv :name="$tpl['bild']" eager />@endif</figure>
    <div class="worte innen"><h1>{{ $c['titel'] }}</h1>
        @if ($c['unterzeile'])<p class="unterzeile">{{ $c['unterzeile'] }}</p>@endif
        @if ($c['datum'] || $c['ort'])<p class="eck">@if ($c['datum'])<span>{{ $c['datum'] }}</span>@endif @if ($c['ort'])<span>{{ $c['ort'] }}</span>@endif</p>@endif
    </div>
</header>
<div class="abschnitte">
@if (session('ok') || (isset($errors) && $errors->any()))<div class="innen"><x-meldungen /></div>@endif
@foreach ($doc['sections'] as $s)
@continue($s['hidden'])
@php($d = $s['data']) @php($def = App\Support\Sections::all()[$s['type']]) @php($an = empty($def['feature']) || $project->hasFeature($def['feature']))
@continue(! $vorschau && ! $an)
@php($weit = in_array($s['type'], ['galerie', 'stammbaum', 'zeitleiste', 'dinge'], true))
@php($leer = collect($d)->flatten()->filter(fn ($x) => is_string($x) ? $x !== '' : (bool) $x)->isEmpty() && empty($def['feature']))
@continue($leer && ! $vorschau)
<section class="abschnitt {{ $s['type'] === 'zitat' ? 'zitat' : '' }}" id="{{ $s['type'] }}" data-abschnitt="{{ $s['id'] }}">
<div class="innen {{ $weit ? 'weit' : 'zwei' }}">
@if ($s['title'])<h2>{{ $s['title'] }}</h2>@endif
<div>
@if ($leer)<p class="nochleer">Noch leer. Dieser Abschnitt erscheint erst, wenn er Inhalt hat.</p>
@elseif (! $an)<p class="nochleer">„{{ $def['name'] }}“ gehört nicht zum aktuellen Paket und ist auf der fertigen Seite erst nach Buchung sichtbar.</p>
@else
@switch($s['type'])
@case('text') @case('leben') @case('danke')
    <div class="prosa {{ $s['type'] === 'leben' ? 'gross' : '' }}">@foreach (preg_split('/\n\s*\n/', $d['text']) as $abs)<p>{!! nl2br(e(trim($abs))) !!}</p>@endforeach</div>
    @if ($m = $medien[$d['bild']] ?? null)<figure class="einzelbild"><x-bild :m="$m" variante="lg" />@if ($m->caption)<figcaption>{{ $m->caption }}</figcaption>@endif</figure>@endif
    @break
@case('galerie')
    @php($gast = $d['gast'] && $project->hasFeature('galerie') && ! $vorschau ? $project->media()->whereNotNull('guest_id')->where('purpose', 'guest')->where('kind', 'image')->where('status', 'ready')->where('moderation', 'approved')->where('public_consent', true)->latest('id')->limit(12)->get() : collect())
    <div class="bilder">@foreach (collect($d['bilder'])->map(fn ($i) => $medien[$i] ?? null)->filter()->merge($gast) as $m)<figure><x-bild :m="$m" />@if ($m->caption)<figcaption>{{ $m->caption }}</figcaption>@endif</figure>@endforeach</div>
    @if ($d['gast'] && $project->hasFeature('galerie'))<p class="taten mitte-flex"><a class="knopf leise" href="{{ $project->siteUrl('galerie') }}">Alle Bilder ansehen</a></p>@endif
    @break
@case('zitat')<blockquote>{{ $d['text'] }}@if ($d['quelle'])<cite>{{ $d['quelle'] }}</cite>@endif</blockquote>@break
@case('video') @case('audio')
    @if ($m = $medien[$d['medium']] ?? null)
        @if ($m->kind === 'video')<video controls preload="none" poster="{{ $m->url('poster') }}" src="{{ $m->url('video', 180) }}"></video>@else<audio controls preload="none" src="{{ $m->url('audio', 180) }}"></audio>@endif
    @endif
    @if ($d['text'])<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@endif
    @break
@case('countdown')
    @php($bis = $d['datum'] ? Illuminate\Support\Carbon::parse($d['datum']) : null)
    @if ($bis && $bis->isFuture())<div class="zahlen mitte-flex" data-countdown="{{ $bis->toIso8601String() }}"><div><strong data-t>{{ (int) now()->diffInDays($bis) }}</strong>Tage</div><div><strong data-h>{{ now()->diff($bis)->h }}</strong>Stunden</div><div><strong data-m>{{ now()->diff($bis)->i }}</strong>Minuten</div></div>@else<p>{{ $bis?->isToday() ? 'Heute ist es so weit.' : 'Der Tag liegt hinter uns. Schön war es.' }}</p>@endif
    @break
@case('ablauf')
    <ul class="programm">@php($tag = null)@foreach ($d['tage'] as $x)<li>@if ($x['tag'] && $x['tag'] !== $tag)<span class="tag">{{ $tag = $x['tag'] }}</span>@endif<b>{{ $x['zeit'] }}</b><span>{{ $x['titel'] }}@if ($x['ort'])<small>{{ $x['ort'] }}</small>@endif</span></li>@endforeach</ul>
    @break
@case('anreise')
    <p class="prosa">{!! nl2br(e($d['adresse'])) !!}</p>@if ($d['hinweis'])<p class="prosa">{!! nl2br(e($d['hinweis'])) !!}</p>@endif
    @if ($d['karte'])<p class="taten mitte-flex"><a class="knopf leise" href="{{ $d['karte'] }}" rel="noopener noreferrer nofollow" target="_blank">Karte öffnen (externe Seite)</a></p>@endif
    @break
@case('unterkunft')<ul class="links-liste">@foreach ($d['orte'] as $x)<li><strong>{{ $x['name'] }}</strong><br>{{ $x['text'] }} @if ($x['link'])<a href="{{ $x['link'] }}" rel="noopener noreferrer nofollow" target="_blank">Zur Website</a>@endif</li>@endforeach</ul>@break
@case('wunschliste')<p class="prosa">{!! nl2br(e($d['text'])) !!}</p><ul class="links-liste">@foreach ($d['wuensche'] as $x)<li>@if ($x['link'])<a href="{{ $x['link'] }}" rel="noopener noreferrer nofollow" target="_blank">{{ $x['titel'] }}</a>@else{{ $x['titel'] }}@endif</li>@endforeach</ul>@break
@case('dresscode')<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@if ($d['farben'])<div class="farbreihe mitte-flex">@foreach ($d['farben'] as $f)<svg viewBox="0 0 1 1" role="img" aria-label="Farbe {{ $f['farbe'] }}"><rect width="1" height="1" fill="{{ $f['farbe'] }}"/></svg>@endforeach</div>@endif @break
@case('faq')@foreach ($d['fragen'] as $f)<details><summary>{{ $f['frage'] }}</summary><p>{!! nl2br(e($f['antwort'])) !!}</p></details>@endforeach @break
@case('rueckmeldung')<p class="prosa">{!! nl2br(e($d['text'])) !!}@if ($d['frist']) Antwort bitte bis {{ Illuminate\Support\Carbon::parse($d['frist'])->translatedFormat('j. F Y') }}.@endif</p><p class="taten mitte-flex"><a class="knopf" href="{{ $project->siteUrl('rueckmeldung') }}">Rückmeldung geben</a></p>@break
@case('mitmachen')<p class="prosa">{!! nl2br(e($d['text'])) !!}</p><p class="taten mitte-flex"><a class="knopf" href="{{ $project->siteUrl('mitmachen') }}">Mitmachen</a></p>@break
@case('dinge')<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@php($dl = $project->things()->with('media', 'audio')->where('visible', true)->limit(12)->get())@if ($dl->isNotEmpty())@include('besucher.dingliste', ['dinge' => $dl])@else<p class="nochleer">Gegenstände legen Sie unter „Dinge, die erzählen“ an.</p>@endif @break
@case('gaestebuch') @case('kondolenz') @case('familie')
    @php($art = ['gaestebuch' => 'guestbook', 'kondolenz' => 'condolence', 'familie' => 'family'][$s['type']])
    @if ($d['text'])<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@endif
    @include('besucher.teile.eintraege', ['art' => $art])
    @break
@case('kerzen')
    @if ($d['text'])<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@endif
    <ul class="kerzen mitte-flex">@foreach ($project->entries()->where('kind', 'candle')->where('moderation', 'approved')->latest()->limit(40)->get() as $k)<li><svg viewBox="0 0 30 66" aria-hidden="true"><path class="flamme" d="M15 2c5 8 7 12 7 16a7 7 0 0 1-14 0c0-4 2-8 7-16z" fill="#F0B95A"/><path d="M15 24v7" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="30" width="16" height="34" rx="2" fill="#F3EAD7" stroke="currentColor" stroke-opacity=".3"/></svg>{{ $k->name }}</li>@endforeach</ul>
    @unless ($vorschau)<form method="post" action="{{ $project->siteUrl('eintrag') }}" class="prosa">@csrf<input type="hidden" name="art" value="candle"><input class="honig" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="feld"><label for="kn">Ihr Name</label><input id="kn" name="name" required maxlength="80" autocomplete="name"></div><button class="knopf">Kerze anzünden</button></form>@endunless
    @break
@case('zeitleiste')<ol class="stationen">@foreach ($d['stationen'] as $x)<li><span class="jahr">{{ $x['jahr'] ?: 'ohne Datum' }}</span><div><h3>{{ $x['titel'] }}</h3><p>{!! nl2br(e($x['text'])) !!}</p>@if ($m = $medien[$x['bild']] ?? null)<x-bild :m="$m" />@endif</div></li>@endforeach</ol>@break
@case('stammbaum')@foreach (collect($d['personen'])->groupBy('generation')->sortKeys() as $g => $ps)<div class="generation"><b>{{ $def['fields']['personen']['fields']['generation']['options'][$g] ?? '' }}</b>@foreach ($ps as $x)<div class="person">{{ $x['name'] }}<small>{{ $x['beziehung'] }}</small></div>@endforeach</div>@endforeach @break
@case('trauerfeier')@if ($d['termin'])<p class="prosa gross">{{ Illuminate\Support\Carbon::parse($d['termin'])->translatedFormat('l, j. F Y, H:i') }} Uhr</p>@endif<p class="prosa">{!! nl2br(e($d['ort'])) !!}</p><p class="prosa">{!! nl2br(e($d['hinweis'])) !!}</p>@break
@case('grab')<p class="prosa">{!! nl2br(e($d['text'])) !!}</p>@if ($d['freigabe'] && $d['karte'])<p class="taten mitte-flex"><a class="knopf leise" href="{{ $d['karte'] }}" rel="noopener noreferrer nofollow" target="_blank">Karte öffnen (externe Seite)</a></p>@endif @break
@endswitch
@endif
</div></div>
</section>
@endforeach
@if (! $vorschau && $project->hasFeature('zeitkapsel'))
<section class="abschnitt" id="zeitkapsel"><div class="innen zwei"><h2>Zeitkapsel</h2><div><p class="prosa">Schreibt eine Nachricht, die erst später geöffnet wird, zum Beispiel am ersten Hochzeitstag. Möglich bis {{ $project->expires_at->format('d.m.Y') }}.</p>
<details><summary>Nachricht schreiben</summary><form method="post" action="{{ $project->siteUrl('zeitkapsel') }}">@csrf<div class="feld"><label for="zn">Euer Name</label><input id="zn" name="name" required maxlength="80" value="{{ $guest?->alias }}"></div><div class="feld"><label for="zt">Nachricht</label><textarea id="zt" name="text" required maxlength="4000"></textarea></div><div class="feld"><label for="zo">Öffnen am</label><input id="zo" type="date" name="oeffnen" required min="{{ now()->addDays(2)->toDateString() }}" max="{{ $project->expires_at->toDateString() }}"></div><button class="knopf">In die Zeitkapsel legen</button></form></details></div></div></section>
@endif
</div>
</main>
<footer class="seitenfuss">
    @if ($project->show_branding)<span>Eine Seite von <a href="/{{ $project->brand }}/">{{ config("marke.bereiche.$project->brand.absender") }}</a></span>@endif
    <a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a>
    @unless ($vorschau)<details><summary>Inhalt melden oder Löschung anfragen</summary><form method="post" action="{{ $project->siteUrl('melden') }}" class="prosa">@csrf<div class="feld"><label for="ma">Anliegen</label><select id="ma" name="art"><option value="meldung">Inhalt melden</option><option value="loeschanfrage">Löschung oder Rechte</option></select></div><div class="feld"><label for="mt">Beschreibung</label><textarea id="mt" name="nachricht" required maxlength="2000"></textarea></div><div class="feld"><label for="me">E-Mail für Rückfragen (freiwillig)</label><input id="me" type="email" name="email"></div><button class="knopf leise">Absenden</button></form></details>@endunless
</footer>

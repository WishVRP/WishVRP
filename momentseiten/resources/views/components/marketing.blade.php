@php($brand ??= null) @php($b = $brand ? config("marke.bereiche.$brand") : null)
<!doctype html>
<html lang="de">
<head>
<x-kopfdaten :seo="$seo" />
@vite(['resources/css/marketing.css', 'resources/js/marketing.js'])
</head>
<body class="{{ $brand ?? 'allgemein' }}">
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
<x-testband />
<header class="kopf"><div class="zeile">
    <a class="wortmarke" href="/" aria-label="Momentseiten – zurück zur Auswahl"><x-logo art="kurz" /></a>
    @if ($b)<a class="absender" href="{{ $b['pfad'] }}">{{ $b['absender'] }}</a>@endif
    <button class="menue" type="button" aria-expanded="false" aria-controls="navigation">Menü</button>
    <nav id="navigation" aria-label="Hauptnavigation"><ul>
        @foreach ($b['nav'] ?? ['/eventvault/' => 'EventVault', '/evermemory/' => 'EverMemory', '/tools/' => 'Werkzeuge', '/partner/' => 'Partner', '/kontakt/' => 'Kontakt'] as $u => $n)
        <li><a href="{{ $u }}" @if ($seo->path === $u) aria-current="page" @endif>{{ $n }}</a></li>
        @endforeach
        <li><a href="{{ auth()->check() ? '/konto' : '/anmelden' }}" rel="nofollow">{{ auth()->check() ? 'Konto' : 'Anmelden' }}</a></li>
    </ul></nav>
</div></header>
@if (count($seo->crumbs()) > 2)
<nav class="krumen" aria-label="Pfad"><ol>@foreach ($seo->crumbs() as $i => $c)<li>@if ($loop->last)<span aria-current="page">{{ $c[0] }}</span>@else<a href="{{ $c[1] }}">{{ $c[0] }}</a>@endif</li>@endforeach</ol></nav>
@endif
<main id="inhalt" tabindex="-1">{{ $slot }}</main>
@if ($b && ($festaktion ?? true))<aside class="festaktion" aria-label="Schnellstart"><a class="knopf" href="/{{ $brand }}/planen/" data-planer rel="nofollow">{{ $b['aktion'] }}</a></aside>@endif
<footer class="fuss">
    <div class="spalten">
        <div><x-logo art="dunkel" loading="lazy" /><p>{{ config('marke.claim') }}</p>@if ($b)<p>{{ $b['absender'] }}</p>@endif</div>
        @if ($brand === 'eventvault')
        <div><h2>Feiern</h2><ul><li><a href="/hochzeit/">Hochzeit</a></li><li><a href="/hochzeit/fotos/">Hochzeitsfotos sammeln</a></li><li><a href="/hochzeit/spiele/">Hochzeitsspiele</a></li><li><a href="/events/">Weitere Feiern</a></li></ul></div>
        <div><h2>Angebot</h2><ul><li><a href="/eventvault/beispiele/">Beispielseiten</a></li><li><a href="/eventvault/mosaik/">Lebendes Mosaik</a></li><li><a href="/eventvault/lichtermeer/">Lichtermeer</a></li><li><a href="/eventvault/zeitreise/">Abend aus allen Augen</a></li><li><a href="/eventvault/preise/">Preise</a></li><li><a href="/eventvault/gestaltungsservice/">Gestalten lassen</a></li><li><a href="/tools/">Kostenlose Werkzeuge</a></li><li><a href="/eventvault/hilfe/">Hilfe</a></li></ul></div>
        @elseif ($brand === 'evermemory')
        <div><h2>Erinnern</h2><ul><li><a href="/gedenkseite/">Gedenkseite</a></li><li><a href="/qr-code-grabstein/">QR-Code am Grab</a></li><li><a href="/tools/lebensgeschichte-vorlage/">Lebensgeschichte schreiben</a></li></ul></div>
        <div><h2>Angebot</h2><ul><li><a href="/evermemory/beispiele/">Beispielseiten</a></li><li><a href="/evermemory/dinge-die-erzaehlen/">Dinge, die erzählen</a></li><li><a href="/evermemory/preise/">Preise</a></li><li><a href="/evermemory/gestaltungsservice/">Gestalten lassen</a></li><li><a href="/evermemory/hilfe/">Hilfe</a></li></ul></div>
        @else
        <div><h2>Bereiche</h2><ul><li><a href="/eventvault/">EventVault</a></li><li><a href="/evermemory/">EverMemory</a></li></ul></div>
        <div><h2>Mehr</h2><ul><li><a href="/tools/">Kostenlose Werkzeuge</a></li><li><a href="/partner/">Für Partner</a></li></ul></div>
        @endif
        <div><h2>Momentseiten</h2><ul><li><a href="/kontakt/{{ $brand ? '?bereich='.$brand : '' }}" @if ($brand) rel="nofollow" @endif>Kontakt</a></li><li><a href="/impressum/">Impressum</a></li><li><a href="/datenschutz/">Datenschutz</a></li><li><a href="/agb/">Vertragsbedingungen</a></li><li><a href="/widerruf/#erklaeren">Vertrag widerrufen</a></li><li><a href="/barrierefreiheit/">Barrierefreiheit</a></li><li><a href="/bildnachweise/">Bildnachweise</a></li></ul></div>
    </div>
    <p class="klein">Alle Preise sind Endpreise in Euro. Kein Abo, keine automatische Verlängerung.</p>
</footer>
</body>
</html>

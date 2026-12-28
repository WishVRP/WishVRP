<!doctype html>
<html lang="de">
<head>
<x-kopfdaten :seo="$seo" />
<link rel="preload" as="image" type="image/webp" imagesrcset="/motive/paar-800.webp 800w, /motive/paar-1600.webp 1600w, /motive/paar-2300.webp 2300w" imagesizes="(max-width: 899px) 100vw, 75vw" fetchpriority="high">
@vite(['resources/css/marketing.css', 'resources/js/marketing.js'])
</head>
<body class="allgemein nurwahl">
<x-testband />
<header class="wahlkopf">
    <details class="wahlmenue"><summary><x-symbol name="bars-3" /><span>Menü</span></summary>
        <nav aria-label="Hauptnavigation">
            <ul>@foreach (['/eventvault/' => ['EventVault', 'Hochzeiten & Feiern'], '/evermemory/' => ['EverMemory', 'Gedenkseiten']] as $u => [$n, $x])<li><a href="{{ $u }}"><b>{{ $n }}</b><small>{{ $x }}</small></a></li>@endforeach</ul>
            <ul class="mehr">@foreach (['/eventvault/beispiele/' => 'Beispiele für Feiern', '/evermemory/beispiele/' => 'Beispiele für Gedenkseiten', '/eventvault/preise/' => 'Preise für Feiern', '/evermemory/preise/' => 'Preise für Gedenkseiten', '/tools/' => 'Kostenlose Werkzeuge', '/partner/' => 'Für Partner', '/kontakt/' => 'Kontakt', '/impressum/' => 'Impressum', '/datenschutz/' => 'Datenschutz', '/barrierefreiheit/' => 'Barrierefreiheit', '/bildnachweise/' => 'Bildnachweise'] as $u => $n)<li><a href="{{ $u }}">{{ $n }}</a></li>@endforeach</ul>
        </nav>
    </details>
    <x-logo />
    <a class="wahlkonto" href="{{ auth()->check() ? '/konto' : '/anmelden' }}" rel="nofollow"><x-symbol name="user" /><span>{{ auth()->check() ? 'Konto' : 'Anmelden' }}</span></a>
</header>
<main class="split">
    <h1 class="nur-sr">Momentseiten: Hochzeitswebsites und digitale Gedenkseiten</h1>
    @foreach (['eventvault' => ['links', 'paar', 'Hochzeiten & Feiern', 'Euer Tag aus hundert Blickwinkeln.', 'Eure eigene Internetseite: Gäste sagen zu, laden Fotos hoch und spielen mit.', 'Feier gestalten'], 'evermemory' => ['rechts', 'kerze', 'Gedenkseiten', 'Ein Ort für bleibende Erinnerungen.', 'Bilder, Geschichten und Stimmen an einem Ort, auf Wunsch per QR-Code am Grab.', 'Gedenkseite gestalten']] as $k => [$seite, $bild, $art, $satz, $text, $los])
    @php($b = config("marke.bereiche.$k"))
    <a class="haelfte {{ $seite }}" href="{{ $b['pfad'] }}">
        <x-motiv :name="$bild" sizes="(max-width: 899px) 100vw, 75vw" eager gross />
        <span class="inhalt"><span class="art">{{ $art }}</span><strong>{{ $b['name'] }}</strong><span class="leitsatz">{{ $satz }}</span><span class="kurztext"><span>{{ $text }}</span></span><span class="los">{{ $los }}<x-symbol name="arrow-right" /></span></span>
    </a>
    @endforeach
    <div class="falz" aria-hidden="true"></div>
    <nav class="kleinlinks" aria-label="Rechtliches"><a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a></nav>
</main>
</body></html>

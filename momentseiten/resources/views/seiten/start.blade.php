<!doctype html>
<html lang="de">
<head>
<x-kopfdaten :seo="$seo" />
<link rel="preload" as="image" type="image/webp" imagesrcset="/motive/fest-800.webp 800w, /motive/fest-1600.webp 1600w" imagesizes="(max-width: 899px) 100vw, 75vw" fetchpriority="high">
@vite(['resources/css/marketing.css', 'resources/js/marketing.js'])
</head>
<body class="allgemein nurwahl">
<x-testband />
<main class="split">
    <h1 class="nur-sr">Momentseiten: Hochzeitswebsites und digitale Gedenkseiten</h1>
    <div class="dach"><x-logo /></div>
    @foreach (['eventvault' => ['links', 'fest', 'Eine eigene Internetseite für Hochzeit, Geburtstag oder Firmenfest. Gäste sagen dort zu, laden ihre Fotos hoch und spielen mit.', 'Feier planen'], 'evermemory' => ['rechts', 'fenster', 'Eine Gedenkseite für einen Menschen oder ein Tier. Bilder, Geschichten und Stimmen an einem Ort, erreichbar über einen QR-Code.', 'Erinnerung bewahren']] as $k => [$seite, $bild, $text, $los])
    @php($b = config("marke.bereiche.$k"))
    <a class="haelfte {{ $seite }}" href="{{ $b['pfad'] }}">
        <x-motiv :name="$bild" sizes="(max-width: 899px) 100vw, 75vw" eager />
        <span class="inhalt"><span class="marke">{{ $b['name'] }}</span><strong>{{ $b['untertitel'] }}</strong><span class="kurztext"><span><span class="satz">{{ $text }}</span><span class="los">{{ $los }}<x-symbol name="arrow-right" /></span></span></span></span>
    </a>
    @endforeach
    <div class="falz" aria-hidden="true"></div>
    <nav class="kleinlinks" aria-label="Rechtliches"><a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a><a href="/barrierefreiheit/">Barrierefreiheit</a><a href="/kontakt/">Kontakt</a></nav>
</main>
</body></html>

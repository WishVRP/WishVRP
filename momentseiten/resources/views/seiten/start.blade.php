<!doctype html>
<html lang="de">
<head>
<x-kopfdaten :seo="$seo" /><meta name="csrf-token" content="{{ csrf_token() }}">
<link rel="preload" as="image" type="image/webp" imagesrcset="/motive/fest-800.webp 800w, /motive/fest-1600.webp 1600w" imagesizes="(max-width: 899px) 100vw, 70vw" fetchpriority="high">
@vite(['resources/css/marketing.css', 'resources/js/marketing.js'])
</head>
<body class="allgemein">
<a class="sprung" href="#mehr">Zum Inhalt springen</a>
<x-testband />
<main>
<div class="split">
    <div class="dach"><x-logo /></div>
    <h1 class="nur-sr">Momentseiten: Hochzeitswebsites und digitale Gedenkseiten</h1>
    @foreach (['eventvault' => ['links', 'fest'], 'evermemory' => ['rechts', 'fenster']] as $k => [$seite, $bild])
    @php($b = config("marke.bereiche.$k"))
    <section class="haelfte {{ $seite }}" aria-labelledby="t-{{ $k }}">
        <x-motiv :name="$bild" sizes="(max-width: 899px) 100vw, 70vw" eager />
        <div class="inhalt">
            <p class="marke">{{ $b['name'] }} <span>{{ $b['untertitel'] }}</span></p>
            <h2 id="t-{{ $k }}">{{ $b['satz'] }}</h2>
            <div class="taten"><a class="knopf" href="{{ $b['pfad'] }}">{{ $b['aktion'] }}</a><a href="{{ $b['demo'] }}" data-demo="{{ $k }}" rel="nofollow">Live-Demo ansehen</a></div>
        </div>
    </section>
    @endforeach
    <div class="falz" aria-hidden="true"></div>
</div>
<div id="mehr" tabindex="-1">
<section class="block"><div class="zweier">
    <h2>Eine Seite, die Menschen zusammenbringt</h2>
    <div class="fluss satz">
        <p class="vorspann">Momentseiten baut persönliche Webseiten für zwei Anlässe, die man nicht wiederholen kann: das Fest und den Abschied. Beide funktionieren über einen gedruckten QR-Code, ohne App und ohne Konto für die Gäste.</p>
        <p>Sie können jede Vorlage ausprobieren, bevor Sie sich anmelden. Ein Konto brauchen Sie erst zum Sichern, bezahlt wird erst zum Veröffentlichen. Es gibt Einmalpreise mit fester Laufzeit und kein Abo.</p>
    </div>
</div></section>
<section class="block hell"><div class="zweier">
    <h2>Beispiele zum Anfassen</h2>
    <ul class="liste">
        <li><a href="/s/demo-hochzeit" data-demo="eventvault" rel="nofollow"><strong>Lena &amp; Jonas</strong><span>Hochzeitsseite mit Ablauf, Rückmeldung, Gästebuch und Fotoaufgaben. Die Personen sind erfunden.</span></a></li>
        <li><a href="/s/demo-partyspiel" data-demo="eventvault" rel="nofollow"><strong>Partyspiel an Tisch 4</strong><span>So sehen Gäste die Aufgaben nach dem Scannen. Eigene Eingaben sind möglich.</span></a></li>
        <li><a href="/s/demo-gedenkseite" data-demo="evermemory" rel="nofollow"><strong>Margarete Sommer</strong><span>Gedenkseite mit Lebensgeschichte, Zeitleiste und Kondolenzbuch. Die Person ist erfunden.</span></a></li>
        <li><a href="/tools/"><strong>Kostenlose Werkzeuge</strong><span>Fotoaufgaben, Bingo, QR-Tischkarten und eine Schreibhilfe für Lebensgeschichten.</span></a></li>
    </ul>
</div></section>
<section class="block"><div class="zweier">
    <h2>Fragen vorab</h2>
    <div>
        <details><summary>Müssen Gäste eine App installieren?</summary><p>Nein. Der QR-Code öffnet die Seite im Browser des Smartphones. Zum Mitspielen genügt ein Vorname oder Spitzname.</p></details>
        <details><summary>Wer kann meine Seite sehen?</summary><p>Zunächst nur Sie. Jede Seite ist privat, bis Sie einen Leselink oder die öffentliche Ansicht ausdrücklich freigeben. Zusätzlich ist eine PIN möglich.</p></details>
        <details><summary>Was passiert nach der Laufzeit?</summary><p>Sie erhalten vorher Hinweise per E-Mail. Danach ist die Seite nicht mehr erreichbar, die Daten bleiben noch 90 Tage für Export oder Verlängerung gespeichert. Nach einer Verlängerung funktionieren gedruckte QR-Codes unverändert.</p></details>
        <p class="taten"><a class="knopf leise" href="/kontakt/">Frage stellen</a></p>
    </div>
</div></section>
</div>
</main>
<footer class="fuss"><div class="spalten">
    <div><x-logo art="dunkel" loading="lazy" /><p>{{ config('marke.claim') }}</p></div>
    <div><h2>Bereiche</h2><ul><li><a href="/eventvault/">EventVault</a></li><li><a href="/evermemory/">EverMemory</a></li><li><a href="/anmelden" rel="nofollow">Anmelden</a></li></ul></div>
    <div><h2>Mehr</h2><ul><li><a href="/tools/">Kostenlose Werkzeuge</a></li><li><a href="/partner/">Für Partner</a></li><li><a href="/kontakt/">Kontakt</a></li></ul></div>
    <div><h2>Rechtliches</h2><ul><li><a href="/impressum/">Impressum</a></li><li><a href="/datenschutz/">Datenschutz</a></li><li><a href="/agb/">Vertragsbedingungen</a></li><li><a href="/widerruf/#erklaeren">Vertrag widerrufen</a></li><li><a href="/barrierefreiheit/">Barrierefreiheit</a></li><li><a href="/bildnachweise/">Bildnachweise</a></li></ul></div>
</div></footer>
</body></html>

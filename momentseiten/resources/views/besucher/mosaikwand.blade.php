<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mosaik – {{ $project->title }}</title><meta name="robots" content="noindex"><x-icons /><x-stil :doc="$doc" />@vite(['resources/css/seite.css', 'resources/css/schriften-vorlagen.css', 'resources/js/gast.js'])</head>
<body class="wand mosaikwand">
<main data-mosaik="wand" data-quelle="{{ $project->siteUrl('mosaik.json') }}"><h1>{{ $project->title }}</h1><script type="application/json" data-stand>@json($daten)</script>
<div class="mosaikrahmen" data-rahmen><canvas role="img" aria-label="Mosaik aus den Bildern der Gäste"></canvas><p class="mosaikansage" data-ansage aria-live="polite"></p></div>
<footer><p><strong data-zahl></strong><span data-von></span></p>@if ($ziel)<div class="mosaikcode"><span>Euer Bild fehlt noch?<br><b>Code scannen, Foto teilen</b></span>{!! App\Services\Qr::svg(App\Services\Qr::url($ziel)) !!}</div>@endif</footer>
<button class="knopf klein wandstart" data-vollbild>Vollbild</button></main>
</body></html>

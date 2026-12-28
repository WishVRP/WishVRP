@php($ziel = $project->qrTargets()->where('target', 'play')->whereNull('table_id')->whereNull('revoked_at')->first() ?? App\Services\Qr::create($project, 'play', null, 'Fotowand'))
<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fotowand – {{ $project->title }}</title><meta name="robots" content="noindex"><x-icons /><x-stil :doc="$doc" />@vite(['resources/css/seite.css', 'resources/css/schriften-vorlagen.css', 'resources/js/wand.js'])</head>
<body class="wand" data-daten="{{ $project->siteUrl('wand.json') }}">
<p class="wandleer" data-leer>{{ $project->title }}<br>Die ersten Bilder kommen gleich</p>
<div data-buehne></div>
<div class="wandecke">{!! App\Services\Qr::svg(App\Services\Qr::url($ziel)) !!}<strong>Mitmachen</strong></div>
<button class="knopf klein wandstart" data-vollbild>Vollbild</button>
</body></html>

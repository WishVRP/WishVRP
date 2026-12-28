@php($t = $doc['theme']) @php($index = ! $vorschau && $project->visibility === 'public' && $project->searchable && ! $project->pin_hash)
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $doc['cover']['titel'] }}</title>
<meta name="robots" content="{{ $index ? 'index, noarchive' : 'noindex, nofollow, noarchive' }}">
<x-icons /><x-stil :doc="$doc" />
@vite(['resources/css/seite.css', 'resources/css/schriften-vorlagen.css', 'resources/js/gast.js'])
</head>
<body>
@if ($project->is_demo && ! $vorschau)<aside class="vorschauband" aria-label="Hinweis">Demo mit erfundenen Personen. <a href="/{{ $project->brand }}/">Zurück zu {{ config("marke.bereiche.$project->brand.name") }}</a></aside>@endif
<div id="seite" data-schrift="{{ $t['schrift'] }}" @foreach (App\Support\SiteRenderer::attributes($t) as $k => $v) {{ $k }}="{{ $v }}" @endforeach>{!! App\Support\SiteRenderer::body($project, $doc, $vorschau, $guest) !!}</div>
</body></html>

@props(['titel', 'breit' => false, 'klasse' => '', 'nav' => true])
@php($project = request()->attributes->get('project')) @php($doc = $project->publishedRevision->content) @php($g = request()->attributes->get('guest'))
<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{{ $titel }} – {{ $project->title }}</title><meta name="robots" content="noindex, nofollow"><meta name="csrf-token" content="{{ csrf_token() }}"><x-icons /><x-stil :doc="$doc" />
@vite(['resources/css/seite.css', 'resources/css/schriften-vorlagen.css', 'resources/js/gast.js'])</head>
<body class="{{ $klasse }}" data-schrift="{{ $doc['theme']['schrift'] }}"><div class="gast {{ $breit ? 'breit' : '' }}">
@if ($nav)<header class="gastkopf"><a href="{{ $project->siteUrl() }}">{{ $project->title }}</a>@if ($g)<span class="ich"><x-symbol name="user-circle" />{{ $g->alias }}</span>@endif</header>
<nav aria-label="Bereiche"><ul class="gastnav">@foreach ([['mitmachen', 'Mitmachen', true, 'camera'], ['bingo', 'Bingo', $project->hasFeature('bingo'), 'squares-2x2'], ['quiz', 'Quiz', $project->hasFeature('quiz') || $project->hasFeature('awards'), 'question-mark-circle'], ['musik', 'Musik', $project->hasFeature('musikwuensche'), 'musical-note'], ['rangliste', 'Rangliste', $project->hasFeature('rangliste'), 'trophy'], ['galerie', 'Bilder', $project->hasFeature('galerie'), 'photo']] as [$u, $n, $an, $s]) @if ($an)<li><a href="{{ $project->siteUrl($u) }}" @if (request()->is('s/*/'.$u)) aria-current="page" @endif><x-symbol :name="$s" /><span>{{ $n }}</span></a></li>@endif @endforeach</ul></nav>@endif
<main>{{ $kopf ?? '' }}<h1>{{ $titel }}</h1><x-meldungen />{{ $slot }}</main></div></body></html>

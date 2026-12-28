@props(['titel', 'project'])
@php($can = fn ($a) => App\Services\Access::can($a, $project)) @php($u = '/projekt/'.$project->public_id) @php($em = $project->isMemorial())
<x-app :titel="$titel" :brand="$project->brand" klasse="projekt">
<nav aria-label="Projekt"><b>{{ $project->title }}</b><ul>
@foreach (array_filter([['', 'Übersicht', 'view'], ['editor', $em ? 'Gestalten' : 'Gestalten', 'edit'], ['/freigabe', 'Freigabe', 'publish'], ['/qr', 'QR und Druck', 'qr'], ['/moderation', 'Moderation', 'moderate'], $em ? null : ['/live', 'Am Abend', 'moderate'], $em ? ['/dinge', 'Dinge, die erzählen', 'edit'] : null, $em ? null : ['/spiel', 'Spiele', 'edit'], $em ? null : ['/gaeste', 'Gäste', 'guests'], $em ? null : ['/tische', 'Tische', 'guests'], ['/film', 'Film', 'export'], ['/team', $em ? 'Zugänge' : 'Zugänge', 'team']]) as [$p, $n, $a])
@if ($can($a))<li><a href="{{ $p === 'editor' ? route('editor', $project) : $u.$p }}" @if ($p !== 'editor' && url()->current() === url($u.$p)) aria-current="page" @endif>{{ $n }}</a></li>@endif @endforeach
</ul></nav>
<div><h1>{{ $titel }}</h1><x-meldungen />{{ $slot }}</div></x-app>

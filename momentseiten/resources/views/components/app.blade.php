@props(['titel', 'brand' => null, 'klasse' => 'seite', 'kopf' => true])
<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{{ $titel }} – Momentseiten</title><meta name="robots" content="noindex, nofollow"><meta name="csrf-token" content="{{ csrf_token() }}"><x-icons />@vite(['resources/css/app.css', 'resources/js/konto.js'])</head>
<body class="{{ $brand }}"><a class="sprung" href="#inhalt">Zum Inhalt springen</a><x-testband />
<header class="appkopf"><a href="/" aria-label="Momentseiten – zurück zur Auswahl"><x-logo art="kurz" /></a>@if ($brand)<span>{{ config("marke.bereiche.$brand.absender") }}</span>@endif
<nav aria-label="Konto">@auth<a href="/konto">Meine Seiten</a>@if (auth()->user()->isStaff())<a href="/admin">Verwaltung</a>@endif @if (auth()->user()->role === 'partner')<a href="/partnerportal">Partnerportal</a>@endif<form method="post" action="/abmelden">@csrf<button class="textlink">Abmelden</button></form>@else<a href="/anmelden">Anmelden</a>@endauth</nav></header>
<main id="inhalt" class="{{ $klasse }}">{{ $slot }}</main></body></html>

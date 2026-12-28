@props(['seo'])
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $seo->title }}</title>
<meta name="description" content="{{ $seo->description }}">
@if ($seo->index && app()->isProduction())
<link rel="canonical" href="{{ $seo->url() }}">
@else
<meta name="robots" content="noindex{{ app()->isProduction() ? ', follow' : ', nofollow' }}">
<link rel="canonical" href="{{ $seo->url() }}">
@endif
<meta property="og:type" content="{{ $seo->article ? 'article' : 'website' }}">
<meta property="og:site_name" content="Momentseiten"><meta property="og:locale" content="de_DE">
<meta property="og:title" content="{{ $seo->title }}"><meta property="og:description" content="{{ $seo->description }}">
<meta property="og:url" content="{{ $seo->url() }}"><meta property="og:image" content="{{ url('/bilder/teilen-'.($seo->brand ?? 'allgemein').'.jpg') }}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<x-icons />
<script type="application/ld+json" nonce="{{ Vite::cspNonce() }}">{!! json_encode($seo->jsonLd(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>

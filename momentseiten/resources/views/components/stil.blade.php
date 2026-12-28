@props(['doc'])
<style nonce="{{ Vite::cspNonce() }}" id="stil">{!! App\Support\SiteRenderer::css($doc['theme']) !!}</style>

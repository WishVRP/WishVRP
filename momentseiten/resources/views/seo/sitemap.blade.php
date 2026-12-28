{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">@foreach ($rows as [$p, $d])<url><loc>{{ url('/').$p }}</loc>@if ($d)<lastmod>{{ $d }}</lastmod>@endif</url>@endforeach</urlset>

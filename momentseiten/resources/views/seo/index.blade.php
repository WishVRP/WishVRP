{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">@foreach ($namen as $n)<sitemap><loc>{{ url("/sitemaps/$n.xml") }}</loc></sitemap>@endforeach</sitemapindex>

<html lang="de"><head><meta charset="utf-8">@include('druck.kopf')</head><body>
@foreach ($karten->chunk(15) as $seite)<div style="position:relative;width:210mm;height:296mm;@unless ($loop->last)page-break-after:always;@endunless">
@foreach ($seite->values() as $i => $k)@php($x = 15 + ($i % 3) * 62) @php($y = 14 + intdiv($i, 3) * 54)
@include('druck.marken', ['x' => $x, 'y' => $y, 'w' => 56, 'h' => 48])
<div class="karte" style="left:{{ $x }}mm;top:{{ $y }}mm;width:56mm;height:48mm"><img src="{{ $k['bild'] }}" style="width:30mm;height:30mm;margin-top:1.5mm"><div class="n" style="font-size:10.5pt;line-height:1.05;margin-top:.5mm">{{ Str::limit($k['name'], 44) }}</div><div style="font-size:7pt;margin-top:.8mm">Mit der Handykamera ansehen und zuhören</div></div>
@endforeach @unless (app()->isProduction())<div class="muster" style="top:291mm">MUSTER · zeigt auf eine Testadresse · nicht dauerhaft drucken</div>@endunless</div>@endforeach</body></html>

<!doctype html><html lang="de"><head><meta charset="utf-8">@include('druck.kopf')<style>.seite{position:relative;width:210mm;height:296mm}td,th{padding:2.2mm 0;border-bottom:.2mm solid #ccc;text-align:left;font-weight:normal}.r{text-align:right}</style></head><body><div class="seite">
@php($a = $d['anbieter']) @php($an = $d['an']) @php($eur = fn ($c) => App\Support\Money::eur($c))
@if ($i->order->is_test)<div class="muster" style="top:8mm;font-size:11pt">MUSTER AUS DER TESTUMGEBUNG · KEINE RECHNUNG IM SINNE DES UMSATZSTEUERGESETZES</div>@endif
<div style="position:absolute;left:25mm;top:22mm" class="n"><span style="font-size:18pt">Momentseiten</span></div>
<div style="position:absolute;left:25mm;top:45mm;font-size:7.5pt;color:#555">{{ collect([$a['name'], $a['strasse'], $a['ort']])->filter()->implode(' · ') ?: 'Anbieterangaben fehlen' }}</div>
<div style="position:absolute;left:25mm;top:51mm;line-height:1.5">{{ $an['name'] ?? '' }}<br>{{ $an['strasse'] ?? '' }}<br>{{ trim(($an['plz'] ?? '').' '.($an['ort'] ?? '')) }}</div>
<div style="position:absolute;left:125mm;top:51mm;width:60mm;line-height:1.6;font-size:9pt">Nummer: {{ $i->number }}<br>Datum: {{ $i->issued_on->format('d.m.Y') }}<br>Bestellung: {{ $d['bestellung'] }}<br>Leistungsbeginn: {{ Illuminate\Support\Carbon::parse($d['leistung'])->format('d.m.Y') }}</div>
<div style="position:absolute;left:25mm;top:95mm;width:160mm"><div class="n" style="font-size:20pt;margin-bottom:6mm">{{ $i->kind === 'rechnung' ? 'Rechnung' : 'Rechnungskorrektur' }}</div>
<table style="width:160mm;border-collapse:collapse"><tr><th>Leistung</th><th class="r">Betrag</th></tr>@foreach ($d['posten'] as $p)<tr><td>{{ $p['name'] }}</td><td class="r">{{ $eur($p['betrag']) }}</td></tr>@endforeach
@if ($i->vat_rate)<tr><td>Nettobetrag</td><td class="r">{{ $eur($i->net()) }}</td></tr><tr><td>Umsatzsteuer {{ $i->vat_rate }} %</td><td class="r">{{ $eur($i->gross - $i->net()) }}</td></tr>@endif
<tr><td><b>Gesamt</b></td><td class="r"><b>{{ $eur($i->gross) }}</b></td></tr></table>
<p style="margin-top:7mm">{{ $i->kind === 'rechnung' ? 'Der Betrag ist bezahlt.' : 'Der Betrag geht über das ursprüngliche Zahlungsmittel zurück.' }}@if (! $i->vat_rate && ($a['steuerstatus'] ?? null) === 'kleinunternehmer') Kein Ausweis von Umsatzsteuer nach § 19 UStG.@endif</p></div>
<div style="position:absolute;left:25mm;top:272mm;width:160mm;font-size:8pt;color:#555">{{ collect([$a['email'], $a['telefon'], $a['ust_id'] ? 'USt-ID '.$a['ust_id'] : null])->filter()->implode(' · ') }}</div>
</div></body></html>

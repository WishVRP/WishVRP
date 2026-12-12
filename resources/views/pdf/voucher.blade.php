<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Gutschein {{ $v->code }}</title>
<style>
    @page { margin: 12mm; }
    body { font-family: 'DejaVu Sans', sans-serif; color: #1d1f23; margin: 0; }
    .card { border: 2.4pt solid #b8892f; padding: 4mm; height: 168mm; }
    .inner { border: 0.6pt solid #b8892f; height: 146mm; padding: 9mm 16mm; text-align: center; }
    .logo { width: 16mm; height: 16mm; }
    .brand { font-family: 'DejaVu Serif', serif; font-size: 12pt; letter-spacing: 1.5pt; margin-top: 2mm; }
    .kicker { font-size: 8.5pt; letter-spacing: 3pt; text-transform: uppercase; color: #8a6420; margin-top: 4mm; }
    h1 { font-family: 'DejaVu Serif', serif; font-size: 34pt; font-weight: normal; margin: 0 0 1mm; }
    .for { font-family: 'DejaVu Serif', serif; font-size: 16pt; margin: 1mm 0 3mm; }
    .what { font-size: 13pt; margin: 0 0 1mm; }
    .value { font-family: 'DejaVu Serif', serif; font-size: 18pt; color: #8a6420; margin: 1mm 0 0; }
    .msg { font-family: 'DejaVu Serif', serif; font-style: italic; font-size: 12.5pt; color: #3a3d43; margin: 3mm auto 0; width: 75%; }
    .code { display: inline-block; margin-top: 5mm; border: 1pt dashed #1d1f23; padding: 2.5mm 7mm; font-size: 15pt; letter-spacing: 2pt; font-weight: bold; }
    .small { font-size: 8.5pt; color: #5b6069; margin-top: 3mm; line-height: 1.5; }
</style>
</head>
<body>
<div class="card"><div class="inner">
    @if ($logo)<img class="logo" src="{{ $logo }}" alt="">@endif
    <div class="brand">{{ strtoupper($c['name']) }}</div>
    <div class="kicker">Schmiedehandwerk seit 1934</div>
    <h1>Gutschein</h1>
    @if ($v->recipient)<p class="for">für {{ $v->recipient }}</p>@endif
    <p class="what">{{ $v->course?->name ?? 'Schmiedekurs nach Wahl' }}</p>
    @if ($v->isFreeChoice())
        <p class="value">Wert {{ number_format((float) $v->value, (float) $v->value == floor((float) $v->value) ? 0 : 2, ',', '.') }} €</p>
        <p class="small">einlösbar für Schmiedekurse und im Shop · Werkstatt in {{ $c['address']['district'] }}</p>
    @else
        <p class="small">{{ $v->detailLine() }} · in der Werkstatt in {{ $c['address']['district'] }}</p>
    @endif
    @if ($v->gift_message)<p class="msg">„{{ $v->gift_message }}“</p>@endif
    <div class="code">{{ $v->code }}</div>
    <p class="small">
        Gültig bis {{ $v->valid_until->format('d.m.Y') }} · Einlösen: auf messermanufaktur-ulbrich.de bei der Kursbuchung oder an der Kasse den Code eintragen – ein Restguthaben bleibt erhalten.<br>
        {{ $c['name'] }} · {{ $c['address']['street'] }} · {{ $c['address']['postal_code'] }} {{ $c['address']['locality'] }} · Tel. {{ $c['phone']['display'] }} · {{ $c['email'] }}
    </p>
</div></div>
</body>
</html>

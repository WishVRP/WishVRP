@extends('pdf.layout')
{{-- Unverbindliche Kostenschätzung für eine Firmen-/Gruppenanfrage (kein Angebot, keine Rechnung). Preise aus der Kursdatenbank. --}}
@section('content')
@php
    $fmt = fn ($n) => number_format((float) $n, 2, ',', '.').' €';
    $mode = config('ulbrich.tax_mode');
@endphp
<table width="100%" class="top"><tr>
    <td>
        <span class="small muted">Für</span><br>
        <b>{{ $firma }}</b><br>
        {{ $o->name }}<br>{{ $o->email }}@if ($o->phone)<br>{{ $o->phone }}@endif
    </td>
    <td class="r">
        <span class="small muted">Anfrage</span> {{ $o->number }}<br>
        <span class="small muted">Datum</span> {{ now('Europe/Berlin')->format('d.m.Y') }}
    </td>
</tr></table>

<h1>Unverbindliche Kostenschätzung</h1>
<p>Vielen Dank für eure Anfrage. Diese Übersicht beruht auf den Preisen, die auf unserer Website für das gewählte Kursformat angegeben sind. Sie ist kein verbindliches Angebot – Termin, Ablauf und den endgültigen Preis stimmen wir persönlich mit euch ab.</p>

<table class="lines">
    <tr><th>Position</th><th class="r">Personen</th><th class="r">Preis p. P.</th><th class="r">Summe</th></tr>
    <tr>
        <td><b>{{ $course->name }}</b><br><span class="small muted">{{ $course->duration_label }}@if ($course->project) · {{ $course->project }}@endif</span></td>
        <td class="r">{{ $n }}</td>
        <td class="r">{{ $course->price_from ? $fmt($course->price_from) : 'nach Absprache' }}</td>
        <td class="r">{{ $estimate !== null ? $fmt($estimate) : 'nach Absprache' }}</td>
    </tr>
</table>
<table width="100%" class="sum">
    <tr class="total"><td class="r">Richtwert gesamt</td><td class="r" width="30%">{{ $estimate !== null ? $fmt($estimate) : 'nach Absprache' }}</td></tr>
    <tr><td colspan="2" class="r small muted">@if ($mode === 'regular')Alle Preise inkl. 19 % MwSt.@elseif ($mode === 'kleinunternehmer')Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.@endif</td></tr>
</table>

<h2>Eure Angaben</h2>
<p>Wunschzeitraum: {{ $zeitraum ?: 'noch offen' }}<br>
Personen: {{ $n }}@if ($n > (int) config('ulbrich.booking.max_persons')) – größere Gruppen planen wir individuell mit euch.@endif</p>

<h2>So geht es weiter</h2>
<p>{{ $c['owner'] }} meldet sich persönlich bei euch, um Termin und Ablauf abzustimmen. Pro Tag findet nur ein Kurs statt – der Tag gehört eurer Gruppe. Vor den praktischen Arbeiten gibt es eine Sicherheitsunterweisung; es gelten unsere Kursbedingungen (messermanufaktur-ulbrich.de/kursbedingungen/).</p>
<p class="small muted">Fragen? {{ $c['phone']['display'] }} · {{ $c['email'] }}</p>
@endsection

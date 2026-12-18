{{-- Hinweis-Mail (HTML) im Look der Status-Mails. E-Mail-Programme brauchen Tabellen und Inline-Styles; die CSP der Website betrifft E-Mails nicht. --}}
@php
    $gold = '#c8a24a'; $goldDark = '#a8842f'; $ink = '#1b1d21'; $muted = '#5d6370'; $night = '#121316';
    $a = $c['address'];
    $site = 'https://messermanufaktur-ulbrich.de';
@endphp
<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only">
<title>{{ $title }}</title>
</head>
<body style="margin:0;padding:0;background:#efede8;font-family:Georgia,'Times New Roman',serif;color:{{ $ink }};-webkit-text-size-adjust:100%;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">{{ $title }} · {{ $c['name'] }}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efede8;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.06);">
    <tr><td style="background:{{ $night }};padding:26px 32px 22px;color:#ffffff;font-size:21px;line-height:1.2;">{{ $c['name'] }}<br>
        <span style="font-family:Menlo,Consolas,monospace;font-size:11px;letter-spacing:1px;color:{{ $gold }};text-transform:uppercase;">Schmiedehandwerk seit {{ $c['heritage']['since'] }}</span></td></tr>
    <tr><td style="height:4px;line-height:4px;font-size:0;background:linear-gradient(90deg,#d9b45f,#a0612b,#6b4b8a,#2d5f93);background-color:{{ $gold }};">&nbsp;</td></tr>
    <tr><td style="padding:34px 32px 8px;">
        <div style="font-family:Menlo,Consolas,monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:{{ $goldDark }};">{{ $kicker }}</div>
        <h1 style="margin:8px 0 0;font-size:30px;line-height:1.2;font-weight:normal;color:{{ $ink }};">{{ $title }}</h1>
    </td></tr>
    <tr><td style="padding:22px 32px 0;font-size:16px;line-height:1.65;">
        <p style="margin:0 0 16px;">{{ $greeting }}</p>
        @foreach ($paragraphs as $para)<p style="margin:0 0 16px;">{{ $para }}</p>@endforeach
    </td></tr>
    @if ($codeBox)
    <tr><td style="padding:4px 32px 8px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2px dashed {{ $gold }};border-radius:6px;"><tr><td align="center" style="padding:18px;">
            <div style="font-family:Menlo,Consolas,monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:{{ $goldDark }};">{{ $codeBox['label'] }}</div>
            <div style="margin-top:6px;font-family:Menlo,Consolas,monospace;font-size:24px;font-weight:bold;letter-spacing:3px;color:{{ $ink }};">{{ $codeBox['code'] }}</div>
        </td></tr></table>
    </td></tr>
    @endif
    @if ($cta)
    <tr><td align="center" style="padding:20px 32px 8px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:{{ $gold }};border-radius:4px;">
            <a href="{{ $cta[1] }}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:Menlo,Consolas,monospace;font-size:14px;font-weight:bold;letter-spacing:.5px;color:{{ $night }};text-decoration:none;">{{ $cta[0] }} &rarr;</a>
        </td></tr></table>
    </td></tr>
    @endif
    <tr><td style="padding:22px 32px 30px;font-size:16px;line-height:1.65;">
        <p style="margin:0 0 4px;">Fragen? Antworte einfach auf diese E-Mail oder ruf an: {{ $c['phone']['display'] }}.</p>
        <p style="margin:18px 0 0;">Herzliche Grüße aus der Werkstatt<br><b>{{ $c['owner'] }}</b><br><span style="color:{{ $muted }};font-size:14px;">{{ $c['owner_role'] }} · {{ $c['name'] }}</span></p>
    </td></tr>
    <tr><td style="padding:20px 32px;background:{{ $night }};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#9aa0aa;">
        {{ $c['name'] }} · {{ $c['owner'] }} · {{ $a['street'] }} · {{ $a['postal_code'] }} {{ $a['locality'] }}<br>
        Telefon {{ $c['phone']['display'] }} · <a href="mailto:{{ $c['email'] }}" style="color:#9aa0aa;">{{ $c['email'] }}</a> · <a href="{{ $site }}/" style="color:{{ $gold }};text-decoration:none;">messermanufaktur-ulbrich.de</a><br>
        <a href="{{ $site }}/impressum/" style="color:#9aa0aa;">Impressum</a> · <a href="{{ $site }}/datenschutz/" style="color:#9aa0aa;">Datenschutz</a>
        @if ($footnote || $unsubscribeUrl)<br><span style="color:#6f7580;">{{ $footnote }}@if ($unsubscribeUrl) <a href="{{ $unsubscribeUrl }}" style="color:#9aa0aa;">Keine solchen E-Mails mehr</a>@endif</span>@endif
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>

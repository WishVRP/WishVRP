<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Geschützte Seite</title><meta name="robots" content="noindex"><x-icons />@vite(['resources/css/app.css'])</head>
<body class="schmal"><main class="tuer"><a href="/"><x-logo art="kurz" /></a>
@switch($state)
@case('pin')<h1>Diese Seite ist mit einer PIN geschützt</h1><x-meldungen /><form method="post" action="/s/{{ $project->slug }}/pin">@csrf<div class="feld"><label for="pin">PIN</label><input id="pin" name="pin" inputmode="numeric" autocomplete="off" maxlength="8" required autofocus></div><button class="knopf">Öffnen</button></form>@break
@case('expired')<h1>Diese Seite ist nicht mehr erreichbar</h1><p>Die Laufzeit ist abgelaufen. Wer die Seite verwaltet, kann sie im Konto verlängern. Danach funktioniert dieselbe Adresse wieder.</p><p><a class="knopf leise" href="/anmelden">Anmelden</a></p>@break
@default<h1>Diese Seite ist privat</h1><p>Sie ist nur für eingeladene Personen sichtbar. Wenn Sie einen Zugang haben, melden Sie sich bitte an.</p><p><a class="knopf" href="/anmelden">Anmelden</a></p>
@endswitch
</main></body></html>

<x-recht :seo="$seo" titel="Widerruf bestätigen"><p>Bitte prüfen Sie Ihre Erklärung. Erst mit der Bestätigung geht sie bei uns ein.</p>
<div class="kasten"><p>Hiermit widerrufe ich den Vertrag über „{{ $d['bestellung'] }}“.</p><p>Name: {{ $d['name'] }}<br>Bestätigung an: {{ $d['email'] }}</p></div>
<form method="post" action="/widerruf">@csrf @foreach (['name', 'bestellung', 'email'] as $k)<input type="hidden" name="{{ $k }}" value="{{ $d[$k] }}">@endforeach<p class="taten"><button class="knopf">Widerruf bestätigen</button><a href="/widerruf/">Abbrechen</a></p></form></x-recht>

@php($ev = ! $project->isMemorial()) @php($aktiv = $project->activeEntitlements()) @php($P = App\Support\Pricing::class)
<x-app titel="Angebot und Laufzeit" :brand="$project->brand" klasse="seite weit"><ol class="schritte"><li>Gestalten</li><li aria-current="step">Angebot und Laufzeit</li><li>Zahlung</li><li>Veröffentlichen</li></ol>
<h1>Angebot für „{{ $project->title }}“</h1><x-meldungen />
@if ($error)<p class="meldung schlecht" role="alert">{{ $error }}</p>@endif
@if ($aktiv->isNotEmpty())<p>Bereits gebucht: {{ $aktiv->map(fn ($e) => $P::products()->get($e->product)['name'] ?? $e->product)->unique()->join(', ') }}, bis {{ $project->expires_at?->format('d.m.Y') }}.</p>@endif
<form method="get"><h2>Auswahl</h2>
@if ($service)<p><strong>{{ $P::product($service->product)['name'] }}</strong>: {{ $P::product($service->product)['kurz'] }}</p><input type="hidden" name="p[]" value="{{ $service->product }}">
@else
<div class="rollen"><table><tbody>@foreach ($P::products($project->brand, $project->kind === 'game' ? ['spiel', 'extra', 'verlaengerung'] : ['paket', 'extra', 'verlaengerung']) as $k => $p) @continue(! $P::buyable($p) || ($p['typ'] === 'verlaengerung' && $project->entitlements->isEmpty()))
<tr><td><label class="wahl"><input type="{{ in_array($p['typ'], ['paket', 'spiel']) ? 'radio' : 'checkbox' }}" name="p[{{ in_array($p['typ'], ['paket', 'spiel']) ? 'paket' : $k }}]" value="{{ $k }}" @checked(in_array($k, $sel))><span><strong>{{ $p['name'] }}</strong><br><span class="hinweis-klein">{{ $p['kurz'] ?? ($p['typ'] === 'extra' ? 'Ergänzung zum Paket, gleiche Laufzeit' : 'Schließt an die laufende Zeit an') }}@if ($p['typ'] === 'paket' || $p['typ'] === 'spiel') · {{ $P::term($p) }} · {{ $p['limits']['gaeste'] }} Gäste · {{ number_format($p['limits']['speicher_mb'] / 1024, $p['limits']['speicher_mb'] < 1024 ? 1 : 0, ',', '.') }} GB @endif</span></span></label></td><td class="rechts">@eur($p['preis'])</td></tr>@endforeach</tbody></table></div>
<p class="taten"><button class="knopf leise">Preis berechnen</button></p>@endif</form>
@if ($quote)
<h2>Endpreis</h2><table><tbody>@foreach ($quote['items'] as $i)<tr><td>{{ $i['name'] }}@if ($i['credit'])<br><span class="hinweis-klein">Listenpreis @eur($i['list_price']), angerechnet @eur($i['credit'])</span>@endif</td><td class="rechts">@eur($i['price'])</td></tr>@endforeach<tr class="summe"><th>Einmalig zu zahlen</th><td class="rechts">@eur($quote['total'])</td></tr></tbody></table>
@foreach ($quote['hints'] as $h)<p class="meldung neutral">{{ $h }}</p>@endforeach
<p class="hinweis-klein">Endpreis, kein Abo, keine automatische Verlängerung.@if ($service) Erste Fassung innerhalb von {{ $quote['items'][0]['lieferung_werktage'] }} Werktagen nach Zahlung und vollständigen Angaben, {{ $quote['items'][0]['korrekturen'] }} Korrekturrunde enthalten. {{ $P::product($service->product)['hinweis'] ?? '' }}@endif</p>
@if (! $offen)<p class="meldung schlecht">Der Verkauf ist noch nicht freigegeben. Ihr Entwurf bleibt gespeichert.</p>@else
<h2>Rechnungsdaten</h2><form method="post">@csrf @foreach (array_unique([...array_column($quote['items'], 'product')]) as $k)<input type="hidden" name="p[]" value="{{ $k }}">@endforeach<input type="hidden" name="schluessel" value="{{ Str::random(20) }}"><input type="hidden" name="erwartet" value="{{ $quote['total'] }}">
<x-feld name="name" label="Vor- und Nachname" required autocomplete="name" :wert="auth()->user()->name" /><x-feld name="strasse" label="Straße und Hausnummer" required autocomplete="street-address" /><div class="zweispalt"><x-feld name="plz" label="PLZ" required autocomplete="postal-code" /><x-feld name="ort" label="Ort" required autocomplete="address-level2" /></div>
<div class="zweispalt"><x-feld name="gutschein" label="Gutscheincode (falls vorhanden)" /><x-feld name="partner" label="Partnercode (falls vorhanden)" :wert="session('partner')" /></div>
<label class="wahl"><input type="checkbox" name="agb" value="1" required><span>Ich stimme den <a href="/agb/" target="_blank">Vertragsbedingungen</a> zu und habe die <a href="/widerruf/" target="_blank">Widerrufsbelehrung</a> gelesen.</span></label>
<label class="wahl"><input type="checkbox" name="sofort" value="1" required><span>Ich möchte, dass die Leistung sofort beginnt. Mir ist bekannt, dass mein Widerrufsrecht nach den gesetzlichen Regeln erlöschen kann, sobald sie erbracht ist.</span></label>
<p class="taten"><button class="knopf">Zahlungspflichtig bestellen · @eur($quote['total'])</button></p></form>@endif
@endif</x-app>

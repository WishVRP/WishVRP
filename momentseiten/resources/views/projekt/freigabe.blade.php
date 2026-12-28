@php($em = $project->isMemorial()) @php($paket = $project->load('entitlements')->activeEntitlements()->isNotEmpty()) @php($erst = ! $project->published_revision_id)
<x-projekt titel="Freigabe" :project="$project">
<p>{{ $em ? 'Ein QR-Code am Grab ist für alle sichtbar, die vorbeigehen. Bitte prüfen Sie hier genau, was Fremde sehen würden.' : 'So sehen Menschen die Seite, die nur den Link oder QR-Code haben.' }}</p>
<iframe class="fremdblick" title="Ansicht für Fremde" src="{{ route('editor', $project) }}/vorschau"></iframe>
<p>Sichtbar sind: Titel, {{ $medien }} {{ $medien === 1 ? 'Medium' : 'Medien' }} und die Abschnitte {{ collect($sichtbar)->map(fn ($s) => $s['title'] ?: App\Support\Sections::all()[$s['type']]['name'])->join(', ', ' und ') }}. Beiträge anderer erscheinen erst nach Ihrer Freigabe.</p>
@php($grab = collect($sichtbar)->first(fn ($s) => $s['type'] === 'grab' && $s['data']['freigabe'] && $s['data']['karte']))@if ($grab)<p class="meldung neutral">Der Kartenlink zum Grab ist sichtbar.</p>@endif
<h2>{{ $erst ? 'Veröffentlichen' : 'Zugang' }}</h2>
@if ($erst && ! $paket)<p>Zum Veröffentlichen fehlt noch ein Paket.</p><p><a class="knopf" href="{{ route('checkout', $project) }}">Paket wählen</a></p>
@else
<form method="post" action="{{ $erst ? route('editor', $project).'/veroeffentlichen' : '/projekt/'.$project->public_id.'/freigabe' }}">@csrf
<fieldset class="feld"><legend>Wer darf die Seite sehen?</legend>
<label class="wahl"><input type="radio" name="sichtbarkeit" value="private" @checked($project->visibility === 'private')><span><strong>Nur eingeladene Personen</strong><br>Anmeldung mit eigenem Konto nötig. Der QR-Code führt Fremde zu einem Hinweis.</span></label>
<label class="wahl"><input type="radio" name="sichtbarkeit" value="link" @checked($project->visibility === 'link')><span><strong>Alle mit Link oder QR-Code</strong><br>Nicht in Suchmaschinen. Der Link lässt sich widerrufen.</span></label>
<label class="wahl"><input type="radio" name="sichtbarkeit" value="public" @checked($project->visibility === 'public')><span><strong>Öffentlich</strong><br>Jeder darf die Seite sehen und weitergeben.</span></label></fieldset>
@if ($erst)<label class="wahl"><input type="checkbox" name="geprueft" value="1" required><span>Ich habe die Ansicht für Fremde geprüft und darf alle Bilder und Texte verwenden.</span></label><p class="taten"><button class="knopf">Jetzt veröffentlichen</button></p>
@else<div class="zweispalt"><x-feld name="pin" label="PIN (4 bis 8 Ziffern)" inputmode="numeric" autocomplete="off" :hilfe="$project->pin_hash ? 'Eine PIN ist gesetzt. Leer lassen, um sie zu behalten.' : 'Freiwillig'" /></div>
@if ($project->pin_hash)<label class="wahl"><input type="checkbox" name="pin_entfernen" value="1"><span>PIN entfernen</span></label>@endif
<label class="wahl"><input type="checkbox" name="suchmaschinen" value="1" @checked($project->searchable)><span>Suchmaschinen dürfen die Seite aufnehmen (nur bei öffentlicher Ansicht)</span></label>
<label class="wahl"><input type="checkbox" name="branding" value="1" @checked($project->show_branding)><span>Hinweis auf {{ config("marke.bereiche.$project->brand.name") }} im Fuß der Seite zeigen</span></label>
<label class="wahl"><input type="checkbox" name="fremdblick" value="1"><span>Ich habe die Ansicht für Fremde geprüft.</span></label><p class="taten"><button class="knopf">Speichern</button></p>@endif</form>
@unless ($erst)<h2>Neue Fassung veröffentlichen</h2><p>Änderungen im Editor werden erst sichtbar, wenn Sie sie hier veröffentlichen.</p><form method="post" action="{{ route('editor', $project) }}/veroeffentlichen">@csrf<input type="hidden" name="sichtbarkeit" value="{{ $project->visibility }}"><input type="hidden" name="geprueft" value="1"><button class="knopf leise">Aktuellen Entwurf veröffentlichen</button></form>
<h2>Leselink widerrufen</h2><p>Die Seite erhält eine neue Adresse. Der alte Link wird ungültig, gedruckte QR-Codes funktionieren weiter.</p><form method="post" action="/projekt/{{ $project->public_id }}/adresse-erneuern" data-frage="Bisherigen Link ungültig machen?">@csrf<button class="knopf leise">Neue Adresse erzeugen</button></form>@endunless
@endif</x-projekt>

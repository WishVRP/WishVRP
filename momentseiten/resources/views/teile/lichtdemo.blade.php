@php($H = $H ?? 'h2')
<section class="lichtdemo" id="lichtermeer" data-lichtdemo><div class="lichttext"><{{ $H }}>Das Lichtermeer</{{ $H }}><p class="vorspann">Der Saal wird dunkel. Der erste Tanz beginnt. Und um euch herum gehen alle Handys an, in euren Farben, Tisch für Tisch, wie eine Welle.</p></div>
<canvas class="saal" role="img" aria-label="Ein dunkler Saal von oben: An zehn Tischen leuchten die Handys der Gäste"></canvas>
<div class="lichtwahl" data-nurjs><button type="button" class="knopf gross" data-tanz aria-pressed="false"><x-symbol name="musical-note" /><span>Eröffnungstanz beginnen</span></button>
<fieldset><legend>So leuchtet es</legend>@foreach (App\Services\Licht::PROGRAMME as $k => [$n])<label><input type="radio" name="lichtart" value="{{ $k }}" @checked($loop->first)><span>{{ $n }}</span></label>@endforeach</fieldset>
<fieldset><legend>Eure Farben</legend>@foreach (['warm' => 'Abendsonne', 'rose' => 'Rosé', 'meer' => 'Meer', 'gruen' => 'Garten'] as $k => $n)<label><input type="radio" name="lichtfarbe" value="{{ $k }}" @checked($loop->first)><span class="farbe-{{ $k }}">{{ $n }}</span></label>@endforeach</fieldset></div>
<p class="lichtfuss">Der DJ tippt auf einen Knopf, die Gäste brauchen keine App. @unless ($allein ?? false)<a href="/eventvault/lichtermeer/">So funktioniert es</a>@endunless</p></section>

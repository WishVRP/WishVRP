<x-marketing :seo="$seo" :brand="$brand" :festaktion="false"><div class="nicht-drucken"><section class="block"><h1>Hochzeitsbingo selbst machen</h1><p class="vorspann">Mindestens 24 Felder, eins je Zeile. Jede Karte wird anders gemischt, die Mitte ist frei.</p></section></div><section class="hell" data-werkzeug="bingo"><div class="werk"><form class="nicht-drucken"><x-feld name="titel" label="Überschrift" wert="Hochzeitsbingo" maxlength="60" /><x-feld name="mitte" label="Mittelfeld" wert="Ja!" maxlength="30" /><x-feld name="menge" label="Anzahl Karten" type="number" min="1" max="60" wert="4" /><x-feld name="felder" label="Felder" type="textarea" rows="14" :wert="'Jemand weint vor Glück
Der Schleier verrutscht
Ein Glas geht zu Bruch
Oma tanzt
Jemand ruft Küssen
Ein Kind schläft ein
Der Ring klemmt
Zwei tragen dieselbe Farbe
Jemand erzählt die Kennenlerngeschichte
Die Krawatte ist ab
Barfuß auf der Tanzfläche
Ein Gast hält ungeplant eine Rede
Jemand nascht vor dem Anschnitt
Gruppenfoto mit geschlossenen Augen
Ein Lied zum Mitsingen
Jemand sucht sein Glas
Ein Hund läuft durchs Bild
Blumen im Haar
Polonaise
Jemand holt zum dritten Mal Nachtisch
Ein Taschentuch wird gereicht
Der DJ spielt einen Wunsch
Zwei Fremde werden Freunde
Jemand tanzt mit den Schwiegereltern
Ein Trinkspruch mit Lachanfall
Sternenhimmel oder Regen'" /><p class="taten"><button class="knopf leise">Neu mischen</button><button type="button" class="knopf" data-drucken>Drucken oder als PDF</button></p><p id="hinweis" role="status"></p></form><div id="karten"></div></div></section><section class="block nicht-drucken"><div class="zweier"><h2>So wird gespielt</h2><div class="fluss satz"><p>Legt zu jedem Gedeck eine Karte und einen Stift. Wer fünf Felder in einer Reihe, Spalte oder Diagonale erlebt hat, ruft Bingo und bekommt einen kleinen Preis. Lasst alle weiterspielen, sonst ist nach dem ersten Bingo Schluss.</p><p>In EventVault hat jeder Gast eine eigene Karte auf dem Handy, volle Reihen werden automatisch erkannt.</p><p><a href="/hochzeit/spiele/hochzeitsbingo/">Regeln, Preise und weitere Feldideen</a></p></div></div></section>@vite('resources/js/werkzeuge.js')</x-marketing>

@extends('pdf.layout', ['pdfTitle' => 'Standmietvertrag – Kunst- und Handwerkermarkt'])
@section('content')
@php $m = $c['market']; $a = $c['address']; @endphp
<style>
    @page { margin-bottom: 32mm; }
    p.muted { text-align: left; }
    h2 { font-size: 11pt; margin: 5mm 0 1.5mm; }
    p { margin: 0 0 2mm; text-align: justify; }
    .form { width: 100%; border-collapse: collapse; margin-bottom: 2mm; }
    .form td { padding: 7mm 3mm 0.8mm 0; border-bottom: 0.6pt solid #6b7079; font-size: 7.4pt; color: #6b7079; vertical-align: bottom; }
    .form td.pre { color: #1d1f23; font-size: 9pt; padding-top: 4mm; }
    .form td .lbl { display: block; font-size: 7.2pt; color: #6b7079; }
    .checks { width: 100%; margin: 2mm 0 3mm; }
    .checks td { font-size: 8.6pt; padding: 1mm 2mm 1mm 0; }
    .box { font-family: 'DejaVu Sans', sans-serif; font-size: 11pt; }
    .note { font-size: 8.6pt; color: #3d4148; }
    .keep { page-break-inside: avoid; }
</style>
<h1>Standmietvertrag</h1>
<p class="muted">Kunst- und Handwerkermarkt · {{ $a['street'] }} · {{ $a['postal_code'] }} Stein am Kocher · Bestandteil: Marktordnung und bestätigter Standplan</p>

<h2>1 · Vertragsparteien</h2>
<table class="form">
    <tr>
        <td class="pre"><span class="lbl">Veranstalter / Vertragspartner</span>{{ $c['owner'] }} · {{ $c['name'] }}</td>
        <td class="pre"><span class="lbl">Telefon / E-Mail</span>{{ $c['phone']['display'] }} · {{ $c['email'] }}</td>
    </tr>
    <tr><td class="pre" colspan="2"><span class="lbl">Anschrift Veranstalter</span>{{ $a['street'] }}, {{ $a['postal_code'] }} {{ $a['locality'] }}</td></tr>
    <tr><td>Aussteller: Name / Firma</td><td>Ansprechpartner</td></tr>
    <tr><td>Straße, Hausnummer</td><td>PLZ, Ort</td></tr>
    <tr><td>Telefon</td><td>E-Mail</td></tr>
</table>

<h2>2 · Veranstaltung und Standbuchung</h2>
<table class="form">
    <tr><td>Marktdatum: Samstag</td><td>Sonntag</td><td>Standnummer</td><td>Buchungs-Nr.</td></tr>
</table>
<table class="checks"><tr>
    <td><span class="box">☐</span> Innenstand · {{ $m['stands'][0]['size'] }}</td>
    <td><span class="box">☐</span> Außenstand · {{ $m['stands'][1]['size'] }}</td>
    <td><span class="box">☐</span> Sonderfläche</td>
</tr></table>
<table class="form"><tr><td>Verkaufte / ausgestellte selbst gefertigte Waren</td></tr></table>
<table class="checks"><tr>
    <td><span class="box">☐</span> Standfoto liegt der Bewerbung bei</td>
    <td><span class="box">☐</span> Lebensmittel / Getränke</td>
    <td><span class="box">☐</span> Vorführung</td>
</tr></table>
<p class="note">Zugelassen sind nur die bestätigten, selbst hergestellten Kunst- und Handwerkswaren. Änderungen des Sortiments oder die Weitergabe des Standes bedürfen der vorherigen Zustimmung.</p>

<h2>3 · Standgebühr und Zusatzleistungen</h2>
<table class="form">
    <tr><td>Standgebühr für beide Markttage (€)</td><td>Sonstige Zusatzleistung</td><td>Betrag (€)</td></tr>
</table>
<table class="checks"><tr>
    <td><span class="box">☐</span> Beleuchtung nicht gebucht</td>
    <td><span class="box">☐</span> Beleuchtung für beide Tage: {{ number_format($m['fees'][1]['price'], 2, ',', '.') }} €</td>
    <td>Werbepauschale je Stand: {{ number_format($m['fees'][0]['price'], 2, ',', '.') }} €</td>
</tr></table>
<table class="form">
    <tr><td>Gesamtbetrag (€)</td><td>Zahlbar bis</td><td><span class="box">☐</span> Überweisung &nbsp; <span class="box">☐</span> Bar</td></tr>
</table>
<p>Die Standplatzreservierung wird mit beiderseitiger Unterzeichnung verbindlich. Die Gebühr ist zum eingetragenen Termin zu zahlen. Erfolgt die Zahlung trotz Fälligkeit und Mahnung nicht, kann der Veranstalter nach angemessener Nachfrist vom Vertrag zurücktreten und den Platz anderweitig vergeben.</p>
<table class="form">
    <tr><td>Kontoinhaber</td><td>IBAN</td><td>Verwendungszweck</td></tr>
</table>

<h2>4 · Bereitstellung und Ausstattung</h2>
<table class="checks"><tr>
    <td><span class="box">☐</span> 1 Biertisch (innen)</td>
    <td><span class="box">☐</span> 2 Biertische (innen)</td>
    <td><span class="box">☐</span> Kein Tisch / Außenstand</td>
</tr></table>
<table class="form"><tr><td>Besondere bestätigte Ausstattung / Vereinbarung</td></tr></table>
<p>Im Innenbereich richtet sich die Anzahl der bereitgestellten Biertische ausschließlich nach der bestätigten Buchung; eine Änderung vor Ort ist nicht geschuldet. Außenstände, Pavillons, Gewichte, Aufbau-, Verkaufs- und Dekorationsmaterial bringt und sichert der Aussteller selbst.</p>

<h2>5 · Aufbau, Betrieb und Abbau</h2>
<p>Aufbau: Freitag ab 14:00 Uhr oder Samstagmorgen. Der Stand muss am Samstag spätestens um 09:00 Uhr vollständig und sicher aufgebaut sein. Der Stand ist während der bekannt gegebenen Marktzeiten geöffnet und besetzt zu halten. Der Abbau erfolgt nach Marktende am Sonntag oder nach vorheriger Absprache am Montag. Vorzeitiger Abbau ist nur mit Zustimmung des Veranstalters zulässig. Übernachtungshilfe ist rechtzeitig gesondert anzufragen; ohne bestätigte Vereinbarung organisiert der Aussteller sie selbst. Parken auf dem Gelände ist untersagt; Zufahrt ist nur zum Be- und Entladen freigegeben. Rettungs-, Fahr- und Fluchtwege bleiben frei.</p>

<h2>6 · Marktordnung und Weisungen</h2>
<p>Die bei Vertragsschluss bereitgestellte Marktordnung und der bestätigte Standplan sind Bestandteil dieses Vertrags. Der Aussteller bestätigt, Gelegenheit zur Kenntnisnahme erhalten zu haben. Anweisungen des Veranstalters und der zuständigen Einsatz- oder Ordnungsbehörden sind zu befolgen.</p>

<h2>7 · Eigenverantwortung des Ausstellers</h2>
<p>Der Aussteller handelt rechtlich und wirtschaftlich in eigener Verantwortung. Er erfüllt insbesondere alle Anforderungen zu Gewerbe, Handwerk, Steuern, Preisangaben, Produkt- und Lebensmittelkennzeichnung, Hygiene, Allergenen, Jugend-, Urheber- und Markenrecht. Erforderliche Genehmigungen und Nachweise sind mitzuführen. Beschäftigte und Hilfspersonen werden dem Verantwortungsbereich des Ausstellers zugerechnet.</p>

<h2>8 · Sicherheit, Feuer und Strom</h2>
<p>Stände und Gegenstände müssen stand- und verkehrssicher sein. Außenstände sind gegen Wind, Regen und Sturm fachgerecht zu sichern. Offenes Feuer, Kerzen, Fackeln sowie ungeschützte Flammen und Wärmequellen sind verboten. Bei brennbaren oder leicht entzündlichen Stoffen ist ein geeigneter, funktionsfähiger und gültig geprüfter Feuerlöscher bereitzuhalten. Eigene elektrische Geräte und Leitungen benötigen die vorherige Freigabe und müssen technisch einwandfrei sowie für den Einsatzort geeignet sein.</p>

<h2>9 · Schäden und Rückgabe</h2>
<p>Der Aussteller behandelt Fläche, Gebäude, Tische und sonstige Ausstattung sorgfältig. Veränderungen, Bohrungen oder Verklebungen sind nur mit Zustimmung zulässig. Schäden und Verunreinigungen sind unverzüglich zu melden. Der Aussteller ersetzt von ihm, seinen Hilfspersonen, Waren, Geräten oder Aufbauten schuldhaft verursachte Schäden nach den gesetzlichen Vorschriften. Der Standplatz ist vollständig geräumt und besenrein zurückzugeben.</p>

<h2>10 · Rücktritt / Stornierung des Ausstellers</h2>
<p>Der Rücktritt ist in Textform mitzuteilen. Bei Zugang bis 30 Kalendertage vor dem ersten Markttag fällt keine Stornopauschale an; 15 bis 29 Tage vorher 25 %, 8 bis 14 Tage vorher 50 % und ab 7 Tage vorher oder bei Nichterscheinen 100 % der Standgebühr. Dem Aussteller bleibt ausdrücklich der Nachweis gestattet, dass kein oder ein wesentlich geringerer Schaden entstanden ist. Bei erfolgreicher anderweitiger Vergabe wird nur ein tatsächlich entstandener, nachgewiesener Mehraufwand angerechnet. Zwingende gesetzliche Widerrufs- oder Rücktrittsrechte bleiben unberührt.</p>

<h2>11 · Absage, Unwetter und höhere Gewalt</h2>
<p>Der Veranstalter darf den Markt aus Sicherheitsgründen, wegen behördlicher Anordnung, Unwetter oder höherer Gewalt ändern, unterbrechen, räumen oder absagen. Soweit der Veranstalter den Ausfall nicht zu vertreten hat, bestehen keine Ansprüche auf Ersatz eigener Reise-, Personal-, Waren- oder Materialkosten oder entgangenen Gewinns. Bereits gezahlte Standgebühren werden bei vollständiger Absage erstattet, soweit ihnen keine bereits erbrachten, konkret zurechenbaren Leistungen oder nicht vermeidbaren Aufwendungen gegenüberstehen.</p>

<h2>12 · Verwahrung, Diebstahl und Haftung</h2>
<p>Der Veranstalter übernimmt keine Verwahrung oder Bewachung der eingebrachten Waren, Fahrzeuge, Aufbauten und sonstigen Gegenstände. Die nächtliche Verschließung der Halle begründet keine Obhuts- oder Einstandspflicht. Für Diebstahl, Verlust sowie witterungsbedingte Schäden haftet der Veranstalter nur, soweit er diese zu vertreten hat. Der Veranstalter haftet unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei schuldhafter Verletzung von Leben, Körper oder Gesundheit. Bei leicht fahrlässiger Verletzung wesentlicher Vertragspflichten ist die Haftung auf den vertragstypischen, vorhersehbaren Schaden begrenzt. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen. Zwingende gesetzliche Haftung bleibt unberührt.</p>

<h2>13 · Ausschluss vom Markt</h2>
<p>Bei erheblichen oder wiederholten Verstößen gegen Vertrag, Marktordnung, Sicherheitsvorgaben oder behördliche Anweisungen kann der Veranstalter nach erfolgloser Abmahnung den Standbetrieb untersagen und den Vertrag aus wichtigem Grund kündigen. Bei unmittelbarer Gefahr oder einem besonders schweren Verstoß ist ein sofortiges Einschreiten zulässig. Gesetzliche Ansprüche bleiben unberührt.</p>

<h2>14 · Schlussbestimmungen</h2>
<p>Nebenabreden und Änderungen sollen in Textform festgehalten werden. Individuelle Vereinbarungen haben Vorrang. Sollten einzelne Bestimmungen unwirksam sein, bleiben die übrigen Bestimmungen wirksam; anstelle der unwirksamen Regelung gelten die gesetzlichen Vorschriften. Es gilt deutsches Recht. Ein ausschließlicher Gerichtsstand wird nicht vereinbart.</p>

<div class="keep">
<h2>Bestätigung des Ausstellers</h2>
<p>Der Aussteller bestätigt den Erhalt dieses Vertrags, der Marktordnung und des Standplans. Er erklärt, die Regelungen gelesen zu haben und als verbindlich anzuerkennen.</p>
<table class="checks"><tr>
    <td><span class="box">☐</span> Marktordnung erhalten</td>
    <td><span class="box">☐</span> Standplan erhalten</td>
    <td><span class="box">☐</span> Angaben vollständig und richtig</td>
</tr></table>
<table class="form">
    <tr><td>Ort, Datum – Veranstalter</td><td>Unterschrift Veranstalter</td></tr>
    <tr><td>Ort, Datum – Aussteller</td><td>Unterschrift Aussteller</td></tr>
</table>
</div>
@endsection

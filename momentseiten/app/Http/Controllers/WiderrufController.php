<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Report;
use App\Notifications\ServiceMail;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

/** Zweistufige Widerrufsfunktion ohne Anmeldung (§ 356a BGB). Verrät nie, ob es eine Bestellung gibt. */
class WiderrufController extends Controller
{
    private function daten(Request $r): array
    {
        return $r->validate(['name' => 'required|string|max:120', 'bestellung' => 'required|string|max:60', 'email' => 'required|email:rfc|max:190', 'website' => 'nullable|max:0'],
            ['name.required' => 'Bitte geben Sie Ihren Namen an.', 'bestellung.required' => 'Bitte geben Sie die Bestellnummer oder das bestellte Produkt an.', 'email.*' => 'Bitte geben Sie eine gültige E-Mail-Adresse an. Dorthin geht die Bestätigung.']);
    }

    private function seo(): Seo
    {
        return new Seo('Widerruf – Momentseiten', 'Widerruf der Plattform Momentseiten mit den Angeboten EventVault und EverMemory.', '/widerruf/', null, false);
    }

    public function review(Request $r)
    {
        return view('recht.widerruf-pruefen', ['seo' => $this->seo(), 'd' => $this->daten($r)]);
    }

    public function store(Request $r)
    {
        $d = $this->daten($r);
        $o = Order::where('number', trim($d['bestellung']))->first();
        $zeit = now()->format('d.m.Y \u\m H:i:s');
        Report::firstOrCreate(['kind' => 'widerruf', 'email' => $d['email'], 'message' => 'Widerruf zu: '.$d['bestellung']],
            ['name' => $d['name'], 'project_id' => $o && strcasecmp((string) $o->user?->email, $d['email']) === 0 ? $o->project_id : null]);
        Notification::route('mail', $d['email'])->notify(new ServiceMail('Eingang Ihres Widerrufs', ["Ihre Widerrufserklärung ist am $zeit Uhr eingegangen.", 'Inhalt der Erklärung: Hiermit widerrufe ich den Vertrag über „'.$d['bestellung'].'“. Name: '.$d['name'].'. E-Mail: '.$d['email'].'.', 'Wir prüfen sie und melden uns mit dem Ergebnis. Falls Sie nichts widerrufen haben, antworten Sie bitte auf diese Nachricht.']));

        return redirect()->away(url('/widerruf').'/')->with('ok', "Ihr Widerruf ist am $zeit Uhr eingegangen. Die Bestätigung geht an die angegebene E-Mail-Adresse.");
    }
}

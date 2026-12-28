<?php

namespace App\Http\Controllers;

use App\Models\Export;
use App\Models\Inquiry;
use App\Models\Project;
use App\Models\Report;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\ServiceMail;
use App\Services\Invoices;
use App\Support\Audit;
use App\Support\Loeschjournal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AccountController extends Controller
{
    public function index(Request $r)
    {
        $u = $r->user();
        $projects = Project::with(['entitlements', 'memberships'])->where('owner_id', $u->id)->orWhereHas('memberships', fn ($q) => $q->where('user_id', $u->id))->latest()->get();

        return view('konto.index', ['projects' => $projects, 'orders' => $u->orders()->with('items')->latest()->get(),
            'services' => ServiceOrder::whereIn('project_id', $projects->where('owner_id', $u->id)->pluck('id'))->latest()->get(),
            'exports' => Export::whereIn('project_id', $projects->where('owner_id', $u->id)->pluck('id'))->where('status', 'ready')->latest()->get()]);
    }

    public function order(Request $r, string $order)
    {
        return view('konto.bestellung', ['order' => $r->user()->orders()->with(['items', 'refunds', 'project', 'invoices'])->where('public_id', $order)->firstOrFail()]);
    }

    public function invoice(Request $r, string $order, string $number)
    {
        $o = $r->user()->orders()->where('public_id', $order)->firstOrFail();
        $i = $o->invoices()->where('number', $number)->firstOrFail();

        return response(Invoices::pdf($i), 200, ['Content-Type' => 'application/pdf', 'Cache-Control' => 'private, no-store', 'Content-Disposition' => 'attachment; filename="'.$i->number.'.pdf"']);
    }

    /** Elektronische Widerrufserklärung mit Eingangsbestätigung. Geprüft und erstattet wird in der Verwaltung. */
    public function withdraw(Request $r, string $order)
    {
        $o = $r->user()->orders()->where('public_id', $order)->firstOrFail();
        Report::firstOrCreate(['kind' => 'widerruf', 'message' => 'Widerruf zu Bestellung '.$o->number], ['project_id' => $o->project_id, 'name' => $r->user()->name, 'email' => $r->user()->email]);
        $r->user()->notify(new ServiceMail('Eingang Ihres Widerrufs', ['Ihre Widerrufserklärung zur Bestellung '.$o->number.' ist am '.now()->format('d.m.Y \u\m H:i').' Uhr eingegangen.', 'Wir prüfen sie und melden uns mit dem Ergebnis.']));

        return back()->with('ok', 'Ihre Erklärung ist eingegangen. Eine Bestätigung ist per E-Mail unterwegs.');
    }

    /** Auskunft nach Art. 15/20 DSGVO als maschinenlesbare Datei. */
    public function dataExport(Request $r)
    {
        $u = $r->user();
        $data = ['konto' => $u->only('name', 'email', 'created_at'), 'projekte' => Project::where('owner_id', $u->id)->get(['title', 'brand', 'occasion', 'status', 'visibility', 'content', 'created_at', 'expires_at']),
            'mitgliedschaften' => $u->memberships()->get(['role', 'created_at']), 'bestellungen' => $u->orders()->with('items')->get(['id', 'number', 'status', 'total', 'refunded', 'billing', 'consents', 'created_at'])];

        return response()->streamDownload(fn () => print json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), 'momentseiten-auskunft.json', ['Content-Type' => 'application/json']);
    }

    /** Projekte und Medien werden gelöscht. Bestelldaten bleiben wegen Aufbewahrungspflichten, vom Namen getrennt. */
    public function destroy(Request $r)
    {
        $u = $r->user();
        $r->validate(['passwort' => 'required']);
        if (! Hash::check($r->passwort, $u->password)) {
            return back()->withErrors(['passwort' => 'Das Passwort stimmt nicht.']);
        }
        Audit::log('konto.geloescht');
        Auth::logout();
        self::erase($u);
        $r->session()->invalidate();

        return redirect('/')->with('ok', 'Ihr Konto ist gelöscht.');
    }

    public static function erase(User $u): void
    {
        foreach (Project::where('owner_id', $u->id)->get() as $p) {
            ProjectController::erase($p);
        }
        Inquiry::where('email', $u->email)->delete();
        $u->memberships()->delete();
        Loeschjournal::merke('konto', (string) $u->id);
        $u->orders()->exists()
            ? $u->forceFill(['name' => 'Gelöschtes Konto', 'email' => "geloescht-$u->id@invalid.example", 'password' => bin2hex(random_bytes(24)), 'app_authentication_secret' => null])->save()
            : $u->delete();
    }
}

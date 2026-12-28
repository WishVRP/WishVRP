<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\Partner;
use App\Services\Qr;
use App\Support\Pricing;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PartnerController extends Controller
{
    public const TRADES = ['fotograf' => 'Fotografie', 'location' => 'Location', 'planung' => 'Hochzeitsplanung', 'dj' => 'DJ', 'bestatter' => 'Bestattungshaus', 'tierbestatter' => 'Tierbestattung', 'steinmetz' => 'Steinmetzbetrieb'];

    public function apply(Request $r)
    {
        $r->attributes->set('oeffentlich', true);

        return view('seiten.partner-bewerben', ['gewerke' => self::TRADES, 'seo' => new Seo('Partner werden bei Momentseiten', 'Für Fotografie, Locations, DJs, Bestattung und Steinmetzbetriebe: eigener Link, QR-Muster und Provision auf bezahlte Bestellungen. Jetzt unverbindlich bewerben.', '/partner/bewerben/')]);
    }

    public function store(Request $r)
    {
        $d = $r->validate(['firma' => 'required|string|max:150', 'email' => 'required|email|max:190', 'gewerk' => 'required|in:'.implode(',', array_keys(self::TRADES)), 'nachricht' => 'nullable|string|max:2000', 'website' => 'nullable|max:0']);
        $o = Organization::create(['name' => $d['firma'], 'contact_email' => Str::lower($d['email'])]);
        Partner::create(['organization_id' => $o->id, 'trade' => $d['gewerk'], 'message' => $d['nachricht'] ?? null]);

        return back()->with('ok', 'Danke für die Bewerbung. Wir prüfen sie persönlich und melden uns per E-Mail.');
    }

    /** Zuordnung über die eigene Sitzung – transparent und ohne Drittanbieter. */
    public function link(Request $r, string $code)
    {
        $p = Partner::where('code', Str::upper($code))->where('status', 'approved')->firstOrFail();
        $r->session()->put('partner', $p->code);

        return redirect(in_array($p->trade, ['bestatter', 'tierbestatter', 'steinmetz'], true) ? '/evermemory/' : '/eventvault/');
    }

    private function mine(Request $r): Partner
    {
        abort_unless($r->user()->role === 'partner' && $r->user()->organization_id, 404);

        return Partner::where('organization_id', $r->user()->organization_id)->where('status', 'approved')->firstOrFail();
    }

    public function portal(Request $r)
    {
        $p = $this->mine($r);
        // Nur Kennzahlen je Bestellung: weder Namen noch Projekt noch Adresse
        $orders = $p->orders()->with('items')->whereNotNull('paid_at')->latest('paid_at')->get()->map(fn ($o) => ['datum' => $o->paid_at->format('d.m.Y'), 'produkt' => $o->items->pluck('name')->join(', '), 'status' => $o->status, 'provision' => $p->commissions()->where('order_id', $o->id)->sum('amount')]);

        return view('konto.partner', ['partner' => $p, 'bestellungen' => $orders, 'offen' => $p->commissions()->whereNull('payout_id')->sum('amount'), 'auszahlungen' => $p->payouts()->latest()->get()]);
    }

    /** Informationsblatt zum Weitergeben, mit eigenem QR-Code und aktuellen Preisen. */
    public function infoblatt(Request $r)
    {
        $p = $this->mine($r);
        $em = in_array($p->trade, ['bestatter', 'tierbestatter', 'steinmetz'], true);
        $url = url('/p/'.$p->code);
        $pdf = Qr::pdf('druck.infoblatt', ['em' => $em, 'url' => $url, 'bild' => Qr::dataUri($url), 'partner' => $p, 'pakete' => Pricing::products($em ? 'evermemory' : 'eventvault', ['paket', 'service'])]);
        abort_unless(Qr::decode($pdf, 'pdf') === [$url] || Qr::decode($pdf, 'pdf') === null, 500);

        return response($pdf, 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="informationsblatt.pdf"']);
    }

    public function qr(Request $r, string $format)
    {
        $url = url('/p/'.$this->mine($r)->code);

        return response($format === 'svg' ? Qr::svg($url) : Qr::png($url), 200, ['Content-Type' => $format === 'svg' ? 'image/svg+xml' : 'image/png', 'Content-Disposition' => "attachment; filename=\"partner-qr.$format\""]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Services\Access;
use App\Services\Payments;
use App\Support\LaunchGate;
use App\Support\Pricing;
use App\Support\Track;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Stripe\StripeClient;

class CheckoutController extends Controller
{
    public const STATUS = ['pending' => 'Zahlung ausstehend', 'paid' => 'Bezahlt', 'canceled' => 'Abgebrochen', 'failed' => 'Zahlung fehlgeschlagen', 'partially_refunded' => 'Teilweise erstattet', 'refunded' => 'Erstattet'];

    public function show(Request $r, Project $project)
    {
        Access::authorize('billing', $project);
        $service = ServiceOrder::where('project_id', $project->id)->where('status', 'entwurf')->latest('id')->first();
        $sel = array_values(array_filter((array) $r->query('p', $service ? [$service->product] : ($project->kind === 'game' ? ['partyspiel'] : []))));
        $quote = $error = null;
        if ($sel) {
            try {
                $quote = Pricing::quote($project->load('entitlements'), $sel);
            } catch (\DomainException $e) {
                $error = $e->getMessage();
            }
        }
        Track::event('checkout', $project->brand);

        return view('kasse.zeigen', compact('project', 'sel', 'quote', 'error', 'service') + ['offen' => LaunchGate::canSell()]);
    }

    public function place(Request $r, Project $project)
    {
        Access::authorize('billing', $project);
        $d = $r->validate([
            'p' => 'required|array|max:10', 'p.*' => 'string', 'schluessel' => 'required|string|max:60', 'erwartet' => 'required|integer',
            'name' => 'required|string|max:120', 'strasse' => 'required|string|max:120', 'plz' => 'required|string|max:12', 'ort' => 'required|string|max:80',
            'gutschein' => 'nullable|string|max:40', 'partner' => 'nullable|string|max:30', 'agb' => 'accepted', 'sofort' => 'accepted',
        ], ['agb.accepted' => 'Bitte stimmen Sie den Vertragsbedingungen zu.', 'sofort.accepted' => 'Ohne diese Zustimmung können wir erst nach Ablauf der Widerrufsfrist beginnen.']);
        if (Pricing::quote($project->load('entitlements'), $d['p'])['total'] !== (int) $d['erwartet']) {
            return back()->withInput()->withErrors(['hinweis' => 'Der Preis hat sich seit dem Öffnen der Seite geändert. Bitte prüfen Sie die neue Summe.']);
        }
        $o = Payments::order($r->user(), $project, $d['p'], [
            'idempotency_key' => $r->user()->id.'-'.$d['schluessel'], 'voucher' => $d['gutschein'] ?? null, 'partner' => $d['partner'] ?? $r->session()->get('partner'),
            'source' => $r->session()->get('quelle'), 'billing' => $r->only('name', 'strasse', 'plz', 'ort'),
            'consents' => ['agb' => now()->toIso8601String(), 'sofortige_ausfuehrung' => now()->toIso8601String()],
        ]);

        return redirect('/bezahlen/'.$o->public_id);
    }

    private function mine(Request $r, string $id): Order
    {
        return Order::where('public_id', $id)->where('user_id', $r->user()->id)->firstOrFail();
    }

    public function pay(Request $r, string $order)
    {
        $o = $this->mine($r, $order);
        if ($o->status !== 'pending') {
            return redirect('/zahlung/ergebnis/'.$o->public_id);
        }
        if (config('marke.zahlung.gateway') === 'test') {
            return redirect('/testzahlung/'.$o->public_id);
        }
        abort_unless(config('marke.zahlung.gateway') === 'stripe', 503);
        $s = (new StripeClient(config('services.stripe.secret')))->checkout->sessions->create([
            'mode' => 'payment', 'locale' => 'de', 'client_reference_id' => $o->public_id, 'customer_email' => $r->user()->email,
            'line_items' => [['quantity' => 1, 'price_data' => ['currency' => 'eur', 'unit_amount' => $o->total, 'product_data' => ['name' => 'Momentseiten Bestellung '.$o->number]]]],
            'metadata' => ['order' => $o->public_id], 'payment_intent_data' => ['metadata' => ['order' => $o->public_id]],
            'success_url' => url('/zahlung/ergebnis/'.$o->public_id), 'cancel_url' => url('/konto/bestellung/'.$o->public_id),
        ], ['idempotency_key' => 'cs-'.$o->public_id.'-'.now()->format('YmdH')]);
        $o->payments()->firstOrCreate(['reference' => $s->id], ['gateway' => 'stripe', 'amount' => $o->total]);

        return redirect()->away($s->url);
    }

    /** Die Rückkehrseite schaltet nichts frei. Das übernimmt allein das bestätigte Zahlungsereignis. */
    public function result(Request $r, string $order) { return view('kasse.ergebnis', ['order' => $this->mine($r, $order)]); }

    public function testPage(Request $r, string $order)
    {
        abort_unless(config('marke.zahlung.gateway') === 'test' && ! app()->isProduction(), 404);

        return view('kasse.test', ['order' => $this->mine($r, $order)]);
    }

    public function testEvent(Request $r, string $order)
    {
        abort_unless(config('marke.zahlung.gateway') === 'test' && ! app()->isProduction(), 404);
        $o = $this->mine($r, $order);
        $r->validate(['typ' => 'required|in:paid,failed,canceled,pending']);
        if ($r->typ !== 'pending') {
            Payments::handle('test', Str::uuid()->toString(), $r->typ, $o, $o->total, now());
        }

        return redirect('/zahlung/ergebnis/'.$o->public_id);
    }
}

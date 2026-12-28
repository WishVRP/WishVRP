<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\Payments;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Stripe\Webhook;

class StripeWebhookController extends Controller
{
    public function __invoke(Request $r)
    {
        $secret = config('services.stripe.webhook_secret');
        abort_if(blank($secret), 503);
        try {
            $e = Webhook::constructEvent($r->getContent(), (string) $r->header('Stripe-Signature'), $secret);
        } catch (\Throwable) {
            abort(400);
        }
        $x = $e->data->object;
        $order = Order::where('public_id', $x->metadata->order ?? $x->client_reference_id ?? '')->first();
        [$type, $amount] = match ($e->type) {
            'checkout.session.completed' => $x['payment_status'] === 'paid' ? ['paid', $x['amount_total']] : [null, 0],
            'checkout.session.async_payment_succeeded' => ['paid', $x['amount_total']],
            'checkout.session.async_payment_failed' => ['failed', 0],
            'checkout.session.expired' => ['canceled', 0],
            'charge.refunded' => ['refunded', $x['amount_refunded']],
            default => [null, 0],
        };
        // Währung prüfen: Beträge anderer Währungen dürfen nie als Euro zählen.
        if (! $order || ! $type || strtolower($x->currency ?? 'eur') !== 'eur') {
            return response()->json(['result' => 'ignored']);
        }

        return response()->json(['result' => Payments::handle('stripe', $e->id, $type, $order, (int) $amount, Carbon::createFromTimestamp($e->created))]);
    }
}

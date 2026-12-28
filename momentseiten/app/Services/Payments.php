<?php

namespace App\Services;

use App\Models\Commission;
use App\Models\Entitlement;
use App\Models\Order;
use App\Models\Partner;
use App\Models\PaymentEvent;
use App\Models\Project;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Models\Voucher;
use App\Notifications\ServiceMail;
use App\Support\Audit;
use App\Support\LaunchGate;
use App\Support\Money;
use App\Support\Pricing;
use DomainException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Stripe\StripeClient;

class Payments
{
    /** Legt eine Bestellung an. Alle Beträge entstehen hier auf dem Server. */
    public static function order(User $user, Project $project, array $products, array $opt = []): Order
    {
        if (! LaunchGate::canSell()) {
            throw new DomainException('Der Verkauf ist noch nicht freigegeben.');
        }

        return DB::transaction(function () use ($user, $project, $products, $opt) {
            if (! empty($opt['idempotency_key']) && $old = Order::where('idempotency_key', $opt['idempotency_key'])->where('user_id', $user->id)->first()) {
                return $old;
            }
            Project::whereKey($project->id)->lockForUpdate()->first();
            $q = Pricing::quote($project->load('entitlements'), $products);
            $total = $q['total'];
            $partner = filled($opt['partner'] ?? null) ? Partner::where('code', Str::upper($opt['partner']))->where('status', 'approved')->first() : null;
            if ($partner && $partner->organization->users()->whereKey($user->id)->exists()) {
                $partner = null; // keine Provision auf eigene Käufe
            }
            $discount = $partner ? intdiv($total * $partner->customer_discount_bp, 10000) : 0;
            $voucher = null;
            if (filled($opt['voucher'] ?? null)) {
                $voucher = Voucher::where('code', Str::upper(trim($opt['voucher'])))->lockForUpdate()->first();
                $ok = $voucher && $voucher->active && (! $voucher->expires_at || $voucher->expires_at->isFuture())
                    && ($voucher->kind === 'gift' ? $voucher->balance > 0 : (! $voucher->max_uses || $voucher->uses < $voucher->max_uses));
                if (! $ok) {
                    throw new DomainException('Dieser Gutscheincode ist ungültig oder bereits eingelöst.');
                }
                $left = $total - $discount;
                $value = $voucher->kind === 'gift' ? min($voucher->balance, $left) : min($left, $voucher->percent_bp ? intdiv($left * $voucher->percent_bp, 10000) : (int) $voucher->amount);
                $discount += $value;
                $voucher->kind === 'gift' ? $voucher->decrement('balance', $value) : $voucher->increment('uses');
            }
            $order = Order::create([
                'public_id' => Str::lower(Str::random(24)), 'number' => 'MS-'.now()->format('ymd').'-'.Str::upper(Str::random(6)),
                'user_id' => $user->id, 'project_id' => $project->id, 'partner_id' => $partner?->id, 'voucher_id' => $voucher?->id,
                'total' => $total - $discount, 'discount' => $discount, 'price_version' => Pricing::version(),
                'vat_rate' => config('marke.betreiber.steuerstatus') === 'regel' ? Pricing::current()['ust_satz'] : 0,
                'snapshot' => ['items' => $q['items'], 'voucher_value' => $value ?? 0], 'billing' => $opt['billing'] ?? [], 'consents' => $opt['consents'] ?? [],
                'source' => $opt['source'] ?? null, 'idempotency_key' => $opt['idempotency_key'] ?? null, 'is_test' => LaunchGate::isTest(),
            ]);
            foreach ($q['items'] as $i) {
                $order->items()->create(['product' => $i['product'], 'name' => $i['name'], 'list_price' => $i['list_price'], 'price' => $i['price']]);
            }
            if ($order->total === 0) {
                self::handle('intern', 'gratis-'.$order->public_id, 'paid', $order, 0, now());
            }

            return $order->refresh();
        });
    }

    /**
     * Verarbeitet bestätigte Zahlungsereignisse genau einmal, auch bei falscher Reihenfolge.
     * $type: paid | failed | canceled | refunded ($amount = insgesamt erstattet)
     */
    public static function handle(string $gateway, string $eventId, string $type, Order $order, int $amount, Carbon $at): string
    {
        return DB::transaction(function () use ($gateway, $eventId, $type, $order, $amount, $at) {
            $fresh = PaymentEvent::insertOrIgnore(['gateway' => $gateway, 'event_id' => $eventId, 'type' => $type, 'order_id' => $order->id, 'occurred_at' => $at, 'created_at' => now(), 'updated_at' => now()]);
            if (! $fresh) {
                return 'duplicate';
            }
            $o = Order::whereKey($order->id)->lockForUpdate()->first();
            $result = match ($type) {
                'paid' => self::paid($o, $amount),
                'failed', 'canceled' => self::closed($o, $type),
                'refunded' => self::refunded($o, $amount, "$gateway-$eventId"),
                default => 'ignored',
            };
            PaymentEvent::where(['gateway' => $gateway, 'event_id' => $eventId])->update(['result' => $result]);

            return $result;
        });
    }

    /** Erstattung auslösen. Den Stand ändert erst das bestätigte Ereignis (Stripe-Webhook bzw. Testereignis). */
    public static function refund(Order $o, int $amount): string
    {
        if (! $o->paid_at || $amount < 1 || $amount > $o->total - $o->refunded) {
            throw new DomainException('Dieser Betrag lässt sich nicht erstatten.');
        }
        Audit::log('zahlung.erstattung_angefordert', $o->project, ['order' => $o->number, 'betrag' => $amount]);
        if (config('marke.zahlung.gateway') === 'test' && ! app()->isProduction()) {
            self::handle('test', Str::uuid()->toString(), 'refunded', $o, $o->refunded + $amount, now());

            return 'Die simulierte Erstattung ist verbucht.';
        }
        $session = $o->payments()->where('gateway', 'stripe')->latest('id')->value('reference');
        if (config('marke.zahlung.gateway') !== 'stripe' || ! $session) {
            throw new DomainException('Zu dieser Bestellung gibt es keine Zahlung beim Zahlungsdienst.');
        }
        $stripe = new StripeClient(config('services.stripe.secret'));
        $stripe->refunds->create(['payment_intent' => $stripe->checkout->sessions->retrieve($session)->payment_intent, 'amount' => $amount], ['idempotency_key' => "rf-$o->public_id-$o->refunded-$amount"]);

        return 'Die Erstattung ist beim Zahlungsdienst beauftragt. Der Status ändert sich nach dessen Bestätigung.';
    }

    private static function paid(Order $o, int $amount): string
    {
        if ($o->paid_at || $o->status === 'refunded') {
            return 'ignored';
        }
        if ($amount !== $o->total) {
            Audit::log('zahlung.betrag_abweichend', $o->project, ['order' => $o->number]);

            return 'amount_mismatch';
        }
        if (in_array($o->status, ['canceled', 'failed'], true)) {
            self::voucher($o, reserve: true); // verspätete Zahlung nach Abbruch
        }
        $o->update(['status' => $o->refunded > 0 ? 'partially_refunded' : 'paid', 'paid_at' => now()]);
        Invoices::issue($o, 'rechnung', $o->total);
        Invoices::issue($o, 'korrektur', -$o->refunded); // Erstattungsereignis kam vor der Zahlungsbestätigung
        self::grant($o);
        self::commission($o);
        $o->user->notify(new ServiceMail('Vertragsbestätigung '.$o->number, [
            'Vielen Dank. Ihre Zahlung ist bestätigt und die Leistungen sind freigeschaltet.',
            ...collect($o->snapshot['items'])->map(fn ($i) => $i['name'].': '.Money::eur($i['price']))->all(),
            'Gesamt: '.Money::eur($o->total),
        ], 'Bestellung ansehen', url('/konto/bestellung/'.$o->public_id)));

        return 'processed';
    }

    private static function closed(Order $o, string $status): string
    {
        if ($o->status !== 'pending') {
            return 'ignored'; // verspätetes Abbruchereignis nach Zahlung
        }
        $o->update(['status' => $status]);
        self::voucher($o, reserve: false);

        return 'processed';
    }

    private static function voucher(Order $o, bool $reserve): void
    {
        if (! $o->voucher) {
            return;
        }
        $v = (int) ($o->snapshot['voucher_value'] ?? 0);
        if ($o->voucher->kind === 'gift') {
            $reserve ? $o->voucher->update(['balance' => max(0, $o->voucher->balance - $v)]) : $o->voucher->increment('balance', $v);
        } else {
            $o->voucher->update(['uses' => max(0, $o->voucher->uses + ($reserve ? 1 : -1))]);
        }
    }

    private static function refunded(Order $o, int $total, string $ref): string
    {
        if ($total <= $o->refunded) {
            return 'ignored';
        }
        $total = min($total, $o->total);
        $o->refunds()->create(['reference' => $ref, 'amount' => $total - $o->refunded]);
        $o->paid_at && Invoices::issue($o, 'korrektur', $o->refunded - $total);
        $full = $total >= $o->total;
        $o->update(['refunded' => $total, 'status' => $full ? 'refunded' : ($o->paid_at ? 'partially_refunded' : $o->status)]);
        if ($full) {
            Entitlement::where('order_id', $o->id)->update(['revoked_at' => now()]);
            ServiceOrder::where('order_id', $o->id)->whereNotIn('status', ['ausgeliefert'])->update(['status' => 'storniert']);
            if ($o->project) {
                self::syncExpiry($o->project->fresh());
            }
        }
        self::commission($o->fresh());

        return 'processed';
    }

    private static function grant(Order $o): void
    {
        $p = $o->project;
        if (! $p) {
            return;
        }
        $p->load('entitlements');
        $current = $p->activeEntitlements();
        foreach ($o->snapshot['items'] as $i) {
            if ($i['typ'] === 'verlaengerung') {
                // Aktive (oder zuletzt abgelaufene) Leistungen verlängern; Codes und Adresse bleiben gleich.
                $targets = $current->isNotEmpty() ? $current : $p->entitlements->whereNull('revoked_at')->where('expires_at', $p->entitlements->whereNull('revoked_at')->max('expires_at'));
                foreach ($targets as $e) {
                    $from = $e->expires_at->isFuture() ? $e->expires_at : now();
                    Entitlement::create(['project_id' => $p->id, 'order_id' => $o->id, 'product' => $e->product, 'features' => $e->features, 'limits' => $e->limits, 'paid_value' => 0,
                        'starts_at' => now(), 'expires_at' => $from->copy()->addMonthsNoOverflow($i['monate'])]);
                }

                continue;
            }
            $end = $i['monate'] || $i['tage'] ? Pricing::expiry($i) : ($p->expires_at?->isFuture() ? $p->expires_at : now()->addYear());
            if ($i['credit'] > 0 && $current->isNotEmpty() && $i['typ'] !== 'extra') {
                $end = $current->max('expires_at'); // Upgrade zum Differenzpreis: Laufzeit bleibt
            }
            Entitlement::firstOrCreate(['order_id' => $o->id, 'project_id' => $p->id, 'product' => $i['product']], [
                'features' => $i['features'], 'limits' => $i['limits'], 'paid_value' => $i['price'] + $i['credit'], 'starts_at' => now(), 'expires_at' => $end,
            ]);
            if ($i['typ'] === 'service') {
                ServiceOrder::where('project_id', $p->id)->where('status', 'entwurf')->update([
                    'order_id' => $o->id, 'status' => 'eingang', 'due_on' => now()->addWeekdays($i['lieferung_werktage'] ?? 7), 'rounds_included' => $i['korrekturen'] ?? 1,
                ]);
            }
        }
        self::syncExpiry($p->fresh());
    }

    public static function syncExpiry(Project $p): void
    {
        $max = $p->load('entitlements')->activeEntitlements()->max('expires_at');
        $p->update(['expires_at' => $max ?? ($p->entitlements->isNotEmpty() ? now() : null), 'delete_after' => null]
            + ($max && $p->status === 'expired' ? ['status' => $p->published_revision_id ? 'published' : 'draft'] : []));
    }

    /** Provision auf den Nettowarenwert nach Erstattungen, als Journal mit Gegenbuchung. */
    private static function commission(Order $o): void
    {
        if (! $o->partner || ! $o->paid_at) {
            return;
        }
        $kept = $o->total - $o->refunded;
        $net = (int) round($kept * 100 / (100 + $o->vat_rate));
        $due = intdiv($net * $o->partner->commission_bp, 10000);
        $booked = (int) Commission::where('order_id', $o->id)->sum('amount');
        if ($due !== $booked) {
            Commission::create(['partner_id' => $o->partner_id, 'order_id' => $o->id, 'base' => $net, 'amount' => $due - $booked,
                'kind' => $due >= $booked ? 'sale' : 'reversal', 'idempotency_key' => "$o->id-$o->refunded"]);
        }
    }
}

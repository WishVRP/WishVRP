<?php

namespace App\Support;

use App\Models\Order;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use Illuminate\Support\Facades\DB;

/**
 * Restguthaben von Gutscheinen: abbuchen (online bei der Bestellung oder vor Ort in der Verwaltung),
 * zurückbuchen (Storno). Jede Bewegung steht mit Zeitpunkt in voucher_redemptions.
 * Abgebucht wird schon beim Anlegen der Bestellung, damit das Guthaben nicht doppelt ausgegeben werden kann.
 */
final class VoucherLedger
{
    /**
     * Guthaben nacheinander auf die Vorgänge anrechnen (höchstens deren offener Betrag).
     *
     * @param  iterable<Order>  $orders
     * @return float angerechneter Gesamtbetrag
     */
    public static function apply(Voucher $voucher, iterable $orders): float
    {
        return DB::transaction(function () use ($voucher, $orders) {
            $v = Voucher::query()->lockForUpdate()->findOrFail($voucher->id);
            $total = 0.0;
            foreach ($orders as $order) {
                $order->refresh();
                $open = round((float) $order->amount + (float) $order->shipping_amount + (float) $order->customs_amount, 2);
                $use = round(min($v->remaining(), $open), 2);
                if ($use <= 0) {
                    continue;
                }
                $order->forceFill(['voucher_id' => $v->id, 'voucher_amount' => $use])->save();
                self::book($v, $use, $order, null, 'Eingelöst bei '.$order->number);
                $total += $use;
            }
            $voucher->setRawAttributes($v->getAttributes(), true);

            return round($total, 2);
        });
    }

    /** Vor Ort / von Hand einlösen (Verwaltung). */
    public static function redeemManually(Voucher $voucher, float $amount, ?string $note, ?int $userId): VoucherRedemption
    {
        return DB::transaction(function () use ($voucher, $amount, $note, $userId) {
            $v = Voucher::query()->lockForUpdate()->findOrFail($voucher->id);
            $amount = round($amount, 2);
            if ($amount <= 0 || $amount > $v->remaining() + 0.001) {
                throw new \InvalidArgumentException('Betrag höher als das Restguthaben ('.number_format($v->remaining(), 2, ',', '.').' €).');
            }
            $r = self::book($v, $amount, null, $userId, $note ?: 'Vor Ort eingelöst');
            $voucher->setRawAttributes($v->getAttributes(), true);

            return $r;
        });
    }

    /** Storno eines Vorgangs: angerechnetes Guthaben zurück auf den Gutschein (genau einmal). */
    public static function refund(Order $order): float
    {
        if (! $order->voucher_id) {
            return 0.0;
        }

        return DB::transaction(function () use ($order) {
            $v = Voucher::query()->lockForUpdate()->find($order->voucher_id);
            if (! $v) {
                return 0.0;
            }
            $net = round((float) VoucherRedemption::query()->where('voucher_id', $v->id)->where('order_id', $order->id)->sum('amount'), 2);
            if ($net <= 0) {
                return 0.0;
            }
            self::book($v, -$net, $order, null, 'Zurückgebucht (Storno '.$order->number.')');

            return $net;
        });
    }

    private static function book(Voucher $v, float $amount, ?Order $order, ?int $userId, string $note): VoucherRedemption
    {
        $after = round($v->remaining() - $amount, 2);
        $v->forceFill([
            'balance' => $after,
            'status' => $after <= 0 ? 'eingeloest' : ($v->status === 'eingeloest' ? 'bezahlt' : $v->status),
            'redeemed_at' => $amount > 0 ? now() : $v->redeemed_at,
            'redeemed_order_id' => $amount > 0 && $order ? $order->id : $v->redeemed_order_id,
        ])->save();

        return VoucherRedemption::create([
            'voucher_id' => $v->id, 'order_id' => $order?->id, 'user_id' => $userId,
            'amount' => $amount, 'balance_after' => $after, 'note' => mb_substr($note, 0, 255),
        ]);
    }
}

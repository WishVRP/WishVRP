<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $partner_id
 * @property int $order_id
 * @property int|null $payout_id
 * @property int $base
 * @property int $amount
 * @property string $kind
 * @property string $idempotency_key
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Commission extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Partner, $this> */
    public function partner(): BelongsTo { return $this->belongsTo(Partner::class); }
    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
}

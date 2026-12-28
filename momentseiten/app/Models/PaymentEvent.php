<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $gateway
 * @property string $event_id
 * @property string $type
 * @property int|null $order_id
 * @property Carbon $occurred_at
 * @property string $result
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class PaymentEvent extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['occurred_at' => 'datetime'];
    }

    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
}

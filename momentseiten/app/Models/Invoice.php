<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $order_id
 * @property string $number
 * @property string $kind
 * @property int $gross
 * @property int $vat_rate
 * @property Carbon $issued_on
 * @property array<array-key, mixed> $data
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Invoice extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array { return ['data' => 'encrypted:array', 'issued_on' => 'date']; }

    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }

    public function net(): int { return (int) round($this->gross * 100 / (100 + $this->vat_rate)); }
}

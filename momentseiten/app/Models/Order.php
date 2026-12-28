<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property string $number
 * @property int $user_id
 * @property int|null $project_id
 * @property int|null $partner_id
 * @property int|null $voucher_id
 * @property string $status
 * @property string $currency
 * @property int $total
 * @property int $discount
 * @property int $refunded
 * @property int $vat_rate
 * @property string $price_version
 * @property array<array-key, mixed> $snapshot
 * @property array<array-key, mixed>|null $billing
 * @property array<array-key, mixed> $consents
 * @property string|null $source
 * @property string|null $idempotency_key
 * @property bool $is_test
 * @property Carbon|null $paid_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Order extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['snapshot' => 'array', 'billing' => 'encrypted:array', 'consents' => 'array', 'is_test' => 'boolean', 'paid_at' => 'datetime'];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Partner, $this> */
    public function partner(): BelongsTo { return $this->belongsTo(Partner::class); }
    /** @return BelongsTo<Voucher, $this> */
    public function voucher(): BelongsTo { return $this->belongsTo(Voucher::class); }
    /** @return HasMany<OrderItem, $this> */
    public function items(): HasMany { return $this->hasMany(OrderItem::class); }
    /** @return HasMany<Payment, $this> */
    public function payments(): HasMany { return $this->hasMany(Payment::class); }
    /** @return HasMany<Invoice, $this> */
    public function invoices(): HasMany { return $this->hasMany(Invoice::class)->orderBy('id'); }
    /** @return HasMany<Refund, $this> */
    public function refunds(): HasMany { return $this->hasMany(Refund::class); }
}

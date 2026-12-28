<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $organization_id
 * @property string $trade
 * @property string $status
 * @property string|null $code
 * @property int $commission_bp
 * @property int $customer_discount_bp
 * @property string|null $message
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Partner extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Organization, $this> */
    public function organization(): BelongsTo { return $this->belongsTo(Organization::class); }
    /** @return HasMany<Order, $this> */
    public function orders(): HasMany { return $this->hasMany(Order::class); }
    /** @return HasMany<Commission, $this> */
    public function commissions(): HasMany { return $this->hasMany(Commission::class); }
    /** @return HasMany<Payout, $this> */
    public function payouts(): HasMany { return $this->hasMany(Payout::class); }
}

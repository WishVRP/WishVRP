<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Eine Buchung auf einem Gutschein: positiv = eingelöst (online oder vor Ort), negativ = zurückgebucht. */
class VoucherRedemption extends Model
{
    protected $fillable = ['voucher_id', 'order_id', 'user_id', 'amount', 'balance_after', 'note'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'balance_after' => 'decimal:2'];
    }

    public function voucher(): BelongsTo
    {
        return $this->belongsTo(Voucher::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

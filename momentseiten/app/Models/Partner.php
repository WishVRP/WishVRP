<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Partner extends Model
{
    protected $guarded = ['id'];

    public function organization(): BelongsTo { return $this->belongsTo(Organization::class); }
    public function orders(): HasMany { return $this->hasMany(Order::class); }
    public function commissions(): HasMany { return $this->hasMany(Commission::class); }
    public function payouts(): HasMany { return $this->hasMany(Payout::class); }
}

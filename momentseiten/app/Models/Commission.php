<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Commission extends Model
{
    protected $guarded = ['id'];

    public function partner(): BelongsTo { return $this->belongsTo(Partner::class); }
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PointEntry extends Model
{
    protected $guarded = ['id'];

    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
}

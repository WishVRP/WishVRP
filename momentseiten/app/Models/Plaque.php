<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Plaque extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['address' => 'encrypted:array', 'approved_at' => 'datetime'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function qrTarget(): BelongsTo { return $this->belongsTo(QrTarget::class); }
}

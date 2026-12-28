<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BingoCard extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['fields' => 'array', 'marked' => 'array', 'bingo_at' => 'datetime'];
    }

    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
}

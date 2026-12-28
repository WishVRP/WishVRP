<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QrTarget extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['engraved' => 'boolean', 'revoked_at' => 'datetime', 'expires_at' => 'datetime'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function table(): BelongsTo { return $this->belongsTo(Table::class); }
}

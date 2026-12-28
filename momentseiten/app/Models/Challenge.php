<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Challenge extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['accessible' => 'boolean', 'secret' => 'boolean', 'active' => 'boolean', 'unlock_at' => 'datetime'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}

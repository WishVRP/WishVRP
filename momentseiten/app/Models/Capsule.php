<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Capsule extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['opens_at' => 'datetime', 'notified_at' => 'datetime', 'text' => 'encrypted'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

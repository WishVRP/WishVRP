<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventPart extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'asks_meal' => 'boolean', 'meals' => 'array'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function rsvps(): HasMany { return $this->hasMany(Rsvp::class); }
}

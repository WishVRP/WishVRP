<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Attendee extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['dietary' => 'encrypted'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function household(): BelongsTo { return $this->belongsTo(Household::class); }
    public function table(): BelongsTo { return $this->belongsTo(Table::class); }
    public function rsvps(): HasMany { return $this->hasMany(Rsvp::class); }
}

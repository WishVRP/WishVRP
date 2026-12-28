<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Household extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['responded_at' => 'datetime', 'code_enc' => 'encrypted', 'message' => 'encrypted'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function attendees(): HasMany { return $this->hasMany(Attendee::class); }
}

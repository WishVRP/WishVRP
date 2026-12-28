<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Rsvp extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['attending' => 'boolean'];
    }

    public function attendee(): BelongsTo { return $this->belongsTo(Attendee::class); }
    public function eventPart(): BelongsTo { return $this->belongsTo(EventPart::class); }
}

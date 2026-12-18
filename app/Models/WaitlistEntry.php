<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Warteliste: Benachrichtigung, sobald ein belegter Wunschtag für einen Kurs wieder frei wird. */
class WaitlistEntry extends Model
{
    protected $fillable = ['course_id', 'date', 'persons', 'name', 'email', 'email_key', 'notified_at'];

    protected function casts(): array
    {
        return ['date' => 'date', 'notified_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::saving(fn (WaitlistEntry $w) => $w->email_key = XmasEntry::emailKey($w->email));
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}

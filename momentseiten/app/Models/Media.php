<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

class Media extends Model
{
    protected $table = 'media';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['variants' => 'array', 'public_consent' => 'boolean', 'is_stock' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::creating(fn (self $m) => $m->public_id ??= Str::lower(Str::random(26)));
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }

    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }

    /** Kurzlebige signierte Adresse. Vor dem Ausstellen muss der Aufrufer die Berechtigung geprüft haben. */
    public function url(string $variant = 'md', int $minutes = 60): string
    {
        // Auf volle halbe Stunden runden, damit Browser Vorschauen kurz wiederverwenden können.
        $until = now()->addMinutes($minutes)->ceilMinutes(30);

        return URL::temporarySignedRoute('media.show', $until, ['media' => $this->public_id, 'variant' => $variant]);
    }

    public function isVisibleToGuests(): bool
    {
        return $this->status === 'ready' && $this->moderation === 'approved' && ($this->guest_id === null || $this->public_consent);
    }
}

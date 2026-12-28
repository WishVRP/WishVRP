<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $public_id
 * @property int|null $project_id
 * @property int|null $user_id
 * @property int|null $guest_id
 * @property string $purpose
 * @property string|null $kind
 * @property string|null $mime
 * @property string|null $original_name
 * @property string|null $original_path
 * @property array<array-key, mixed> $variants
 * @property int $bytes
 * @property int|null $width
 * @property int|null $height
 * @property int|null $duration
 * @property string|null $sha256
 * @property string $status
 * @property string|null $error
 * @property string $moderation
 * @property bool $public_consent
 * @property string|null $caption
 * @property string|null $alt
 * @property int $focus_x
 * @property int $focus_y
 * @property int $position
 * @property bool $is_stock
 * @property Carbon|null $captured_at
 * @property string|null $tone
 * @property int|null $mosaic_slot
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Media extends Model
{
    protected $table = 'media';

    protected $guarded = ['id'];

    /** Aufnahmezeit aus der Kamera, sonst Zeitpunkt des Hochladens. */
    public function zeit(): Carbon { return $this->captured_at ?? $this->created_at ?? now(); }

    protected function casts(): array
    {
        return ['variants' => 'array', 'public_consent' => 'boolean', 'is_stock' => 'boolean', 'captured_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::creating(fn (self $m) => $m->public_id ??= Str::lower(Str::random(26)));
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }

    /** @return BelongsTo<Guest, $this> */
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

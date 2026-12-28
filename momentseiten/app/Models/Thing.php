<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * Ein Gegenstand, der etwas erzählt: Hobelbank, Rezeptbuch, altes Foto.
 *
 * @property int $id
 * @property string $public_id
 * @property int $project_id
 * @property string $title
 * @property string|null $place
 * @property string|null $story
 * @property int|null $media_id
 * @property int|null $audio_id
 * @property string|null $transcript
 * @property bool $visible
 * @property int $position
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Thing extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array { return ['visible' => 'boolean']; }

    public function getRouteKeyName(): string { return 'public_id'; }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }

    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }

    /** @return BelongsTo<Media, $this> */
    public function audio(): BelongsTo { return $this->belongsTo(Media::class, 'audio_id'); }

    /** @return HasOne<QrTarget, $this> */
    public function qr(): HasOne { return $this->hasOne(QrTarget::class); }
}

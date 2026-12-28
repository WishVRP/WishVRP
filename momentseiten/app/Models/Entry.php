<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int|null $guest_id
 * @property int|null $user_id
 * @property int|null $media_id
 * @property string $kind
 * @property string $name
 * @property string|null $text
 * @property string $moderation
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Entry extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

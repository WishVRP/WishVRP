<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int|null $guest_id
 * @property int|null $media_id
 * @property string $name
 * @property string $text
 * @property Carbon $opens_at
 * @property Carbon|null $notified_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Capsule extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['opens_at' => 'datetime', 'notified_at' => 'datetime', 'text' => 'encrypted'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

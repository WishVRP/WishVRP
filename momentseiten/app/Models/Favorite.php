<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $media_id
 * @property int $guest_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Favorite extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $question_id
 * @property int $guest_id
 * @property int|null $option
 * @property int|null $media_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Vote extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Question, $this> */
    public function question(): BelongsTo { return $this->belongsTo(Question::class); }
    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

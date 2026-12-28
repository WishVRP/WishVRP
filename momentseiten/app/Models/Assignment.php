<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $guest_id
 * @property int $challenge_id
 * @property string $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Assignment extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Guest, $this> */
    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
    /** @return BelongsTo<Challenge, $this> */
    public function challenge(): BelongsTo { return $this->belongsTo(Challenge::class); }
}

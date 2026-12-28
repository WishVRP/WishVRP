<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int $guest_id
 * @property int|null $team_id
 * @property int|null $submission_id
 * @property int $points
 * @property string $reason
 * @property string $idempotency_key
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class PointEntry extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Guest, $this> */
    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
    /** @return BelongsTo<Team, $this> */
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
}

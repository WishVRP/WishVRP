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
 * @property int $challenge_id
 * @property int|null $media_id
 * @property string|null $text
 * @property string $client_key
 * @property string $status
 * @property string|null $reason
 * @property int|null $moderated_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Submission extends Model
{
    protected $guarded = ['id'];

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Guest, $this> */
    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
    /** @return BelongsTo<Team, $this> */
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
    /** @return BelongsTo<Challenge, $this> */
    public function challenge(): BelongsTo { return $this->belongsTo(Challenge::class); }
    /** @return BelongsTo<Media, $this> */
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}

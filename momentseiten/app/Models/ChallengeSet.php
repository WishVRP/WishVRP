<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $project_id
 * @property string $name
 * @property array<array-key, mixed> $challenge_ids
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ChallengeSet extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['challenge_ids' => 'array'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}
